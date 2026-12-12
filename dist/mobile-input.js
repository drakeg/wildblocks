// Shared desktop-compatible control mapping for touchscreen input.
export const MOBILE_ACTIONS=Object.freeze({
  forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',
  jump:'Space',use:'KeyR',attack:'KeyF',craft:'KeyC',eat:'KeyQ'
});
export function mobileKey(action){return MOBILE_ACTIONS[action]??null;}
export function mobileLook(yaw,pitch,dx,dy,sensitivity=1){
 if(![yaw,pitch,dx,dy,sensitivity].every(Number.isFinite))return {yaw,pitch};
 const speed=.004*Math.max(.25,Math.min(3,sensitivity));
 return {yaw:yaw-dx*speed,pitch:Math.max(-1.5,Math.min(1.5,pitch-dy*speed))};
}
