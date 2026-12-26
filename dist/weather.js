// WB-019 foundation: deterministic weather timelines for saved worlds.
// No wall-clock use: hosts will pass authoritative world ticks. This is not
// yet connected to rendering, farming, movement, or dedicated server saves.
export const WEATHER_PHASE_TICKS = 3600;
export const WEATHER_KINDS = Object.freeze(['clear', 'cloudy', 'rain', 'storm', 'snow']);

function hash32(seed, phase) {
  let value = (seed ^ Math.imul(phase + 1, 0x9e3779b1)) >>> 0;
  value ^= value >>> 16;
  value = Math.imul(value, 0x7feb352d) >>> 0;
  value ^= value >>> 15;
  value = Math.imul(value, 0x846ca68b) >>> 0;
  return (value ^ (value >>> 16)) >>> 0;
}

// Snow is available only in cold climates; the climate itself is a stable,
// server-provided region setting, not a client-controlled weather choice.
export function weatherAt({seed, tick, climate = 'temperate'} = {}) {
  if (!Number.isSafeInteger(seed) || seed < 0 || seed > 0xffffffff || !Number.isSafeInteger(tick) || tick < 0) throw Error('Invalid weather seed or tick.');
  if (!['temperate', 'cold', 'arid'].includes(climate)) throw Error('Invalid climate.');
  const phase = Math.floor(tick / WEATHER_PHASE_TICKS);
  const roll = hash32(seed, phase) % 100;
  const kind = climate === 'arid'
    ? (roll < 76 ? 'clear' : roll < 95 ? 'cloudy' : 'rain')
    : climate === 'cold'
      ? (roll < 35 ? 'clear' : roll < 54 ? 'cloudy' : roll < 90 ? 'snow' : 'storm')
      : (roll < 45 ? 'clear' : roll < 65 ? 'cloudy' : roll < 90 ? 'rain' : 'storm');
  return Object.freeze({kind, phase, remainingTicks: WEATHER_PHASE_TICKS - (tick % WEATHER_PHASE_TICKS), precipitation: kind === 'rain' || kind === 'snow' || kind === 'storm'});
}
