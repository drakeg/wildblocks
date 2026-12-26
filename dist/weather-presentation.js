// WB-019 display settings. Pure mapping from world-authoritative weather
// into bounded sky/light parameters shared by local and multiplayer clients.
const PRESETS = Object.freeze({
  clear:  {label:'Clear',  tint:0xb7d2cf, light:1,    fogNear:35, fogFar:90},
  cloudy: {label:'Cloudy', tint:0x9faeb5, light:0.78, fogNear:30, fogFar:80},
  rain:   {label:'Rain',   tint:0x8396a3, light:0.67, fogNear:24, fogFar:72},
  storm:  {label:'Storm',  tint:0x596d80, light:0.43, fogNear:17, fogFar:56},
  snow:   {label:'Snow',   tint:0xc5d3dc, light:0.82, fogNear:22, fogFar:65},
});
export function weatherPresentation(kind) {
  if (!Object.hasOwn(PRESETS,kind)) throw Error('Unknown weather.');
  return PRESETS[kind];
}
