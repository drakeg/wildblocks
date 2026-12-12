import test from 'node:test';
import assert from 'node:assert/strict';
import {MOBILE_ACTIONS,mobileKey,mobileLook} from '../dist/mobile-input.js';
test('WB-016 controls map to existing server and desktop gameplay input',()=>{
 assert.deepEqual(Object.keys(MOBILE_ACTIONS).sort(),
  ['attack','back','craft','eat','forward','jump','left','right','use'].sort());
 assert.equal(mobileKey('forward'),'KeyW');
 assert.equal(mobileKey('use'),'KeyR');
 assert.equal(mobileKey('unknown'),null);
});
test('WB-016 swipe-to-look scales movement and clamps pitch',()=>{
 assert.deepEqual(mobileLook(0,0,25,-25),{yaw:-.1,pitch:.1});
 assert.equal(mobileLook(0,1.4,0,-1000).pitch,1.5);
 assert.equal(mobileLook(0,-1.4,0,1000).pitch,-1.5);
});
