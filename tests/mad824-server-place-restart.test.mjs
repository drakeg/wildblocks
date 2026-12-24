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

const PASSWORD_A = 'mad824-player-a-pass';
const PASSWORD_B = 'mad824-player-b-pass';
const PLACED = { x: 32, y: 13, z: 31 }; // cell in front of the aimed block (south face)
const TARGET = { x: 32, y: 13, z: 30 }; // solid block the player aims at
const EARTH = 2; // placeable material id
const SLATE = 3;

// Flatten a small pad around spawn so the aim/reach geometry is deterministic.
function prepareWorld(world) {
  for (let x = 28; x <= 36; x++)
    for (let z = 27; z <= 36; z++)
      for (let y = 12; y <= 19; y++) world.set(x, y, z, y === 12 ? 7 : 0);
  assert(world.set(TARGET.x, TARGET.y, TARGET.z, SLATE));
}

// Player A stands south of the target and looks at its centre.
const POSITION_A = { x: 32.5, y: 13.05, z: 33.5 };
function aimAt(position, target) {
  const dx = target.x + 0.5 - position.x;
  const dy = target.y + 0.5 - (position.y + 1.62);
  const dz = target.z + 0.5 - position.z;
  const n = Math.hypot(dx, dy, dz);
  return { x: dx / n, y: dy / n, z: dz / n };
}
const DIRECTION_A = aimAt(POSITION_A, TARGET);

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

    // Grant PlayerA a survival stack of Earth in the server's own account file.
    // Survival inventory cannot be produced through the API inside a short test.
    const savePath = join(dataDir, 'server.json');
    const saved = JSON.parse(await readFile(savePath, 'utf8'));
    const rowA = saved.users.find((u) => u.name === 'PlayerA');
    assert(rowA, 'PlayerA persisted at registration');
    const inventory = Array(MATERIALS.length).fill(0);
    inventory[EARTH] = 5;
    rowA.inventory = inventory;
    rowA.position = POSITION_A;
    rowA.direction = DIRECTION_A;
    // Flatten the spawn pad in the persisted world before the server loads it.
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

    // 5. Cross-account: PlayerB signs in and submits PlayerA's aim and a forged
    // target. The server derives the target from PlayerB's own session and position.
    const loginB = await request('login', { data: { username: 'PlayerB', password: PASSWORD_B } });
    assert.equal(loginB.status, 200);
    cookieB = loginB.cookie;
    const upward = { x: 0, y: 1, z: 0 };
    const posB = loginB.body.player.position;
    assert.equal((await request('input', { data: { position: posB, direction: upward, active: false }, cookie: cookieB })).status, 200);
    const forgedCell = { x: 30, y: 13, z: 31 };
    const cross = await request('place', {
      data: { id: EARTH, ...forgedCell, position: POSITION_A, direction: DIRECTION_A },
      cookie: cookieB,
    });
    assert.equal(cross.status, 409, 'PlayerB cannot place using PlayerA aim or forged coordinates');
    assert.equal(service.world.get(forgedCell.x, forgedCell.y, forgedCell.z), 0);
    assert.equal(service.world.get(PLACED.x, PLACED.y, PLACED.z), EARTH);
    const stateA = await request('state', { cookie: cookieA });
    assert.equal(stateA.body.player.inventory[EARTH], 4, "PlayerA's inventory untouched by PlayerB");
  } finally {
    if (service) await service.close();
    await rm(dataDir, { recursive: true, force: true });
  }
});
