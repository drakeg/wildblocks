import test from 'node:test';
import assert from 'node:assert/strict';
import {defineTriggers, evaluateTriggers} from '../dist/automation.js';
import {weatherAt, WEATHER_PHASE_TICKS} from '../dist/weather.js';
const at = (x, y, z) => ({x, y, z});
const triggers = () => defineTriggers([
  {id: 'front-plate', kind: 'pressure-plate', action: 'toggle-door', at: at(3, 2, 4), target: at(4, 2, 4), cooldownTicks: 5},
  {id: 'hall-button', kind: 'push-button', action: 'toggle-lamp', at: at(8, 2, 4), target: at(9, 2, 4), cooldownTicks: 3},
]);

test('WB-009: pressure plate activates once per entry, not every occupied tick', () => {
  const definitions = triggers();
  let result = evaluateTriggers(definitions, [{kind: 'step', at: at(3, 2, 4)}], 1);
  assert.deepEqual(result.commands.map(c => c.action), ['toggle-door']);
  result = evaluateTriggers(definitions, [{kind: 'step', at: at(3, 2, 4)}], 2, result.state);
  assert.equal(result.commands.length, 0);
  result = evaluateTriggers(definitions, [], 3, result.state);
  result = evaluateTriggers(definitions, [{kind: 'step', at: at(3, 2, 4)}], 6, result.state);
  assert.deepEqual(result.commands.map(c => c.action), ['toggle-door']);
});

test('WB-009: button cooldown prevents repeated activations', () => {
  const definitions = triggers();
  const event = [{kind: 'push', at: at(8, 2, 4)}];
  const first = evaluateTriggers(definitions, event, 10);
  assert.deepEqual(first.commands.map(c => c.action), ['toggle-lamp']);
  const second = evaluateTriggers(definitions, event, 11, first.state);
  assert.equal(second.commands.length, 0);
  const third = evaluateTriggers(definitions, event, 13, second.state);
  assert.equal(third.commands.length, 1);
});

test('WB-009: rejects forged action kinds and invalid or overlong links', () => {
  const base = {id: 'plate', kind: 'pressure-plate', action: 'toggle-door', at: at(1, 2, 1), target: at(2, 2, 1), cooldownTicks: 2};
  assert.throws(() => defineTriggers([{...base, action: 'delete-world'}]), /Invalid trigger type/);
  assert.throws(() => defineTriggers([{...base, target: at(100, 2, 1)}]), /too distant/);
  assert.throws(() => defineTriggers([base, base]), /Invalid trigger id/);
  assert.throws(() => evaluateTriggers(triggers(), [{kind: 'execute', at: at(1, 2, 1)}], 0), /Invalid trigger event/);
  assert.throws(() => {triggers()[0].target.x = 999;}, TypeError);
});

test('WB-019: same seed, tick and climate yield the same weather; ticks advance by phase', () => {
  const first = weatherAt({seed: 1234, tick: 40});
  assert.deepEqual(first, weatherAt({seed: 1234, tick: 40}));
  assert.equal(weatherAt({seed: 1234, tick: WEATHER_PHASE_TICKS - 1}).phase, 0);
  assert.equal(weatherAt({seed: 1234, tick: WEATHER_PHASE_TICKS}).phase, 1);
  assert.equal(first.remainingTicks, WEATHER_PHASE_TICKS - 40);
});

test('WB-019: cold regions can snow, arid regions do not; invalid clocks rejected', () => {
  const cold = new Set(), arid = new Set();
  for (let phase = 0; phase < 120; phase++) {
    cold.add(weatherAt({seed: 15, tick: phase * WEATHER_PHASE_TICKS, climate: 'cold'}).kind);
    arid.add(weatherAt({seed: 15, tick: phase * WEATHER_PHASE_TICKS, climate: 'arid'}).kind);
  }
  assert.ok(cold.has('snow'));
  assert.ok(!arid.has('snow') && !arid.has('storm'));
  assert.throws(() => weatherAt({seed: 1, tick: -1}), /Invalid/);
  assert.throws(() => weatherAt({seed: 1, tick: 4, climate: 'unknown'}), /Invalid/);
});
