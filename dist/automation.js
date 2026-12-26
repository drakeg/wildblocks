// WB-009 foundation: pure, side-effect-free trigger evaluation.
// The caller must authorize events using its authoritative player/world state
// and must validate/apply any returned command on the server. This module does
// not mutate blocks or inventory and is not yet wired into live gameplay.
const MAX_TRIGGERS = 256;
const MAX_DISTANCE = 8;
const TRIGGER_KINDS = new Set(['pressure-plate', 'push-button']);
const ACTION_KINDS = new Set(['toggle-door', 'toggle-lamp']);
const validCell = cell => cell && ['x', 'y', 'z'].every(key => Number.isInteger(cell[key]) && cell[key] >= 0);
const cellKey = cell => `${cell.x}:${cell.y}:${cell.z}`;

export function defineTriggers(entries) {
  if (!Array.isArray(entries) || entries.length > MAX_TRIGGERS) throw Error('Invalid trigger definitions.');
  const ids = new Set();
  const cells = new Set();
  const definitions = entries.map(entry => {
    if (!entry || typeof entry.id !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(entry.id) || ids.has(entry.id)) throw Error('Invalid trigger id.');
    if (!TRIGGER_KINDS.has(entry.kind) || !ACTION_KINDS.has(entry.action)) throw Error('Invalid trigger type or action.');
    if (!validCell(entry.at) || !validCell(entry.target)) throw Error('Invalid trigger coordinates.');
    const distance = Math.abs(entry.at.x - entry.target.x) + Math.abs(entry.at.y - entry.target.y) + Math.abs(entry.at.z - entry.target.z);
    if (distance > MAX_DISTANCE) throw Error('Trigger target is too distant.');
    if (!Number.isInteger(entry.cooldownTicks) || entry.cooldownTicks < 1 || entry.cooldownTicks > 1200) throw Error('Invalid trigger cooldown.');
    const key = cellKey(entry.at);
    if (cells.has(key)) throw Error('Only one trigger can occupy a cell.');
    ids.add(entry.id);
    cells.add(key);
    return Object.freeze({id: entry.id, kind: entry.kind, action: entry.action, at: Object.freeze({...entry.at}), target: Object.freeze({...entry.target}), cooldownTicks: entry.cooldownTicks});
  });
  return Object.freeze(definitions);
}

// Returns commands and updated cooldown data. Never take actor coordinates
// directly from an untrusted client; the authoritative caller supplies events.
// 'previouslyPressed' is needed so standing on a plate fires only on entry.
export function evaluateTriggers(definitions, events, tick, previous = {}) {
  if (!Array.isArray(definitions) || !Array.isArray(events) || events.length > 256 || !Number.isSafeInteger(tick) || tick < 0) throw Error('Invalid trigger evaluation.');
  const cooldowns = Object.create(null);
  const previouslyPressed = Object.create(null);
  const commands = [];
  const occupied = new Set();
  const pressed = new Set();
  for (const event of events) {
    if (!event || !validCell(event.at) || !['step', 'push'].includes(event.kind)) throw Error('Invalid trigger event.');
    (event.kind === 'step' ? occupied : pressed).add(cellKey(event.at));
  }
  for (const trigger of definitions) {
    const priorTick = previous.cooldowns?.[trigger.id];
    const priorPress = previous.previouslyPressed?.[trigger.id] === true;
    const occupiedNow = occupied.has(cellKey(trigger.at));
    const activated = trigger.kind === 'pressure-plate'
      ? occupiedNow && !priorPress
      : pressed.has(cellKey(trigger.at));
    previouslyPressed[trigger.id] = trigger.kind === 'pressure-plate' && occupiedNow;
    if (Number.isSafeInteger(priorTick) && priorTick >= 0 && priorTick <= tick) cooldowns[trigger.id] = priorTick;
    const ready = cooldowns[trigger.id] === undefined || tick - cooldowns[trigger.id] >= trigger.cooldownTicks;
    if (activated && ready) {
      cooldowns[trigger.id] = tick;
      commands.push(Object.freeze({action: trigger.action, target: trigger.target, triggerId: trigger.id}));
    }
  }
  return {commands: Object.freeze(commands), state: {cooldowns, previouslyPressed}};
}
