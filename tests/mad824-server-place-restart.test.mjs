import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { World, MATERIALS } from '../dist/world.js';
import { startServer } from '../server/server.mjs';

// MAD-824: scripted dedicated-server session test. Localhost only, temporary data
// directory, real HTTP requests through the production handler. It covers
// register -> /api/place -> restart -> persisted edit, plus server-side rejection
// of unauthenticated and cross-account place attempts.
//
// The server reads position, aim and bag from the signed-in session only; body
// coordinates are ignored. The cross-account cases therefore prove refusal or
// session-derived placement by checking the exact cells and inventories.

const PASSWORD_A = 'mad824-player-a-pass';
const PASSWORD_B = 'mad824-player-b-pass';
const REFUSED = 'Cannot place that block here.';
const PLACED = { x: 32, y: 13, z: 31 }; // PlayerA's placement (south face of TARGET)
const WEST = { x: 31, y: 13, z: 30 }; // PlayerB's session-derived placement (west face of TARGET)
const FORGED = { x: 30, y: 13, z: 31 }; // coordinates submitted in the body by PlayerB
const TARGET = { x: 32, y: 13, z: 30 }; // solid block the players aim at
const EARTH = 2; // placeable material id
const SLATE = 3;
const UP = { x: 0, y: 1, z: 0 };

// Flatten a small pad around spawn so the aim/reach geometry is deterministic.
function prepareWorld(world) {
  for (let x = 28; x <= 36; x++)
    for (let z = 27; z <= 36; z++)
      for (let y = 12; y <= 19; y++) world.set(x, y, z, y === 12 ? 7 : 0);
  assert(world.set(TARGET.x, TARGET.y, TARGET.z, SLATE));
}

function aimAt(position, target) {
  const dx = target.x + 0.5 - position.x;
  const dy = target.y + 0.5 - (position.y + 1.62);
  const dz = target.z + 0.5 - position.z;
  const n = Math.hypot(dx, dy, dz);
  return { x: dx / n, y: dy / n, z: dz / n };
}
// PlayerA stands south of the target and looks at its centre.
const POSITION_A = { x: 32.5, y: 13.05, z: 33.5 };
const DIRECTION_A = aimAt(POSITION_A, TARGET);
// PlayerB stands west of the target, 3.5 blocks away (within PLACE_REACH = 5).
const POSITION_B = { x: 28.5, y: 13.05, z: 30.5 };
const DIRECTION_B = aimAt(POSITION_B, TARGET);

test('registered player places via /api/place, edit survives restart, forged and cross-account placement is refused', async () => {
  const dataDir = await mkdtemp(join(tmpdir(), 'wildblocks-mad824-'));
  let service = null;
  let cookieA = null;
  let cookieB = null;
  const request = async (path, { data, cookie } = {}) => {
    const response = await fetch(service.url + '/api/' + path, {
      method: data ? 'POST' : 'GET',
      headers: {
        ...(data ? { 'Content-Type': 'application/json' } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    const setCookie = response.headers.get('set-cookie');
    return {
      status: response.status,
      body: await response.json(),
      cookie: setCookie ? setCookie.split(';')[0] : undefined,
    };
  };
  try {
    // 1. Register PlayerA and PlayerB through the real API on a fresh server.
    service = await startServer({ dataDir, host: '127.0.0.1', port: 0, seed: 'mad824-session' });
    const regA = await request('register', { data: { username: 'PlayerA', password: PASSWORD_A } });
    assert.equal(regA.status, 200);
    cookieA = regA.cookie;
    assert(cookieA?.startsWith('wildblocks_session='));
    const regB = await request('register', { data: { username: 'PlayerB', password: PASSWORD_B } });
    assert.equal(regB.status, 200);
    cookieB = regB.cookie;
    assert(cookieB?.startsWith('wildblocks_session='));
    await service.close();
    service = null;

    // Seed survival stacks, positions and a flattened pad in the server's own
    // account file. Survival inventory cannot be produced through the API inside
    // a short test.
    const savePath = join(dataDir, 'server.json');
    const saved = JSON.parse(await readFile(savePath, 'utf8'));
    const rowA = saved.users.find((u) => u.name === 'PlayerA');
    const rowB = saved.users.find((u) => u.name === 'PlayerB');
    assert(rowA, 'PlayerA persisted at registration');
    assert(rowB, 'PlayerB persisted at registration');
    for (const row of [rowA, rowB]) {
      const inventory = Array(MATERIALS.length).fill(0);
      inventory[EARTH] = 5;
      row.inventory = inventory;
    }
    rowA.position = POSITION_A;
    rowA.direction = DIRECTION_A;
    rowB.position = POSITION_B;
    rowB.direction = UP;
    const world = new World('mad824-session', 1);
    prepareWorld(world);
    saved.world = world.snapshot();
    await writeFile(savePath, JSON.stringify(saved));

    service = await startServer({ dataDir, host: '127.0.0.1', port: 0, seed: 'mad824-session' });
    assert.equal(service.world.get(TARGET.x, TARGET.y, TARGET.z), SLATE);

    // Sign in PlayerA again and aim at the target from the pad.
    const loginA = await request('login', { data: { username: 'PlayerA', password: PASSWORD_A } });
    assert.equal(loginA.status, 200);
    cookieA = loginA.cookie;
    assert.equal((await request('input', { data: { position: POSITION_A, direction: DIRECTION_A, active: false }, cookie: cookieA })).status, 200);

    // 2. Unauthenticated and malformed-session place attempts are refused.
    const anon = await request('place', { data: { id: EARTH } });
    assert.equal(anon.status, 401);
    const forgedSession = await request('place', { data: { id: EARTH }, cookie: 'wildblocks_session=' + 'ab'.repeat(32) });
    assert.equal(forgedSession.status, 401);
    assert.equal(service.world.get(PLACED.x, PLACED.y, PLACED.z), 0, 'refused requests do not edit the world');

    // 3. Authenticated place succeeds and consumes one item.
    const placed = await request('place', { data: { id: EARTH }, cookie: cookieA });
    assert.equal(placed.status, 200, JSON.stringify(placed.body));
    assert.equal(placed.body.player.inventory[EARTH], 4);
    assert.equal(service.world.get(PLACED.x, PLACED.y, PLACED.z), EARTH);

    // 4. Restart and verify the edit and inventory persisted.
    await service.close();
    service = await startServer({ dataDir, host: '127.0.0.1', port: 0, seed: 'mad824-session' });
    assert.equal(service.world.get(PLACED.x, PLACED.y, PLACED.z), EARTH, 'placed block persisted across restart');
    const afterRestart = await request('login', { data: { username: 'PlayerA', password: PASSWORD_A } });
    assert.equal(afterRestart.status, 200);
    assert.equal(afterRestart.body.player.inventory[EARTH], 4, 'inventory decrement persisted across restart');
    cookieA = afterRestart.cookie;

    // 5. Cross-account. PlayerB signs in with its own seeded stock (5 Earth).
    const loginB = await request('login', { data: { username: 'PlayerB', password: PASSWORD_B } });
    assert.equal(loginB.status, 200);
    cookieB = loginB.cookie;
    assert.equal(loginB.body.player.inventory[EARTH], 5, 'PlayerB has its own stock');

    // 5a. Aim at air with stock: refused on aim, not on stock. Inventory unchanged.
    assert.equal((await request('input', { data: { position: POSITION_B, direction: UP, active: false }, cookie: cookieB })).status, 200);
    const airB = await request('place', { data: { id: EARTH }, cookie: cookieB });
    assert.equal(airB.status, 409, JSON.stringify(airB.body));
    assert.equal(airB.body.error, REFUSED, 'air aim is refused with the placement error');
    assert.equal(service.world.get(WEST.x, WEST.y, WEST.z), 0, 'air aim does not edit the world');
    const afterAir = await request('state', { cookie: cookieB });
    assert.equal(afterAir.body.player.inventory[EARTH], 5, 'refused air aim leaves PlayerB stock unchanged');

    // 5b. PlayerB aims at the target from its own position and session. The body
    // carries PlayerA's position, PlayerA's aim and a forged cell. The server must
    // place only at the cell derived from PlayerB's session (WEST), never at FORGED.
    assert.equal((await request('input', { data: { position: POSITION_B, direction: DIRECTION_B, active: false }, cookie: cookieB })).status, 200);
    const cross = await request('place', {
      data: { id: EARTH, ...FORGED, position: POSITION_A, direction: DIRECTION_A },
      cookie: cookieB,
    });
    assert.equal(cross.status, 200, JSON.stringify(cross.body));
    assert.equal(cross.body.player.inventory[EARTH], 4, 'session-derived placement consumes PlayerB stock');
    assert.equal(service.world.get(WEST.x, WEST.y, WEST.z), EARTH, 'block lands at the cell derived from PlayerB session');
    assert.equal(service.world.get(FORGED.x, FORGED.y, FORGED.z), 0, 'forged body coordinates are ignored');
    assert.equal(service.world.get(PLACED.x, PLACED.y, PLACED.z), EARTH, "PlayerA's placement is untouched");
    const stateA = await request('state', { cookie: cookieA });
    assert.equal(stateA.body.player.inventory[EARTH], 4, "PlayerA's inventory untouched by PlayerB");
  } finally {
    if (service) await service.close();
    await rm(dataDir, { recursive: true, force: true });
  }
});
