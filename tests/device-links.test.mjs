import test from 'node:test';
import assert from 'node:assert/strict';
import {World} from '../dist/world.js';
import {cycleDeviceLink,linkedDoor,restoreDeviceLinks,availableDoors,MAX_LINKS} from '../dist/device-links.js';
import {pushButton,updatePressurePlates} from '../dist/pressure-plates.js';

function setup(id=35){
  const w=new World('linked-fixture');
  for(const x of [20,22,25]){
    w.set(x,19,20,7);w.set(x,20,20,0);w.set(x,21,20,0);
  }
  w.set(20,20,20,id);
  assert.equal(w.placeDoor(22,20,20),true);
  assert.equal(w.placeDoor(25,20,20),true);
  const hit={x:20,y:20,z:20,id};
  return {w,hit,near:w.doors.get('22,20,20'),far:w.doors.get('25,20,20')};
}
test('WB-009: Shift+R cycles near, far, automatic and survives restart',()=>{
  const {w,hit,near,far}=setup();
  assert.equal(linkedDoor(w,hit),near);
  assert.equal(cycleDeviceLink(w,hit).mode,'linked');
  assert.equal(linkedDoor(w,hit),near);
  assert.deepEqual(cycleDeviceLink(w,hit).target,{x:25,y:20,z:20});
  assert.equal(linkedDoor(w,hit),far);
  assert.equal(pushButton(w,hit).ok,true);
  assert.equal(far.open,true);
  assert.equal(near.open,false);
  const restored=World.restore(w.snapshot());
  assert.equal(linkedDoor(restored,hit).x,25);
  assert.equal(restored.doors.get('25,20,20').open,true);
  assert.equal(cycleDeviceLink(restored,hit).mode,'automatic');
  assert.equal(linkedDoor(restored,hit).x,22);
});
test('WB-009: pressure plates also respect explicit links',()=>{
  const {w,hit,near,far}=setup(34);
  cycleDeviceLink(w,hit);cycleDeviceLink(w,hit);
  const first=updatePressurePlates(w,[{x:20.5,y:21,z:20.5}]);
  assert.equal(first.activated.length,1);
  assert.equal(far.open,true);
  assert.equal(near.open,false);
});
test('WB-009: removal of source or target removes its persisted link',()=>{
  const {w,hit}=setup();
  cycleDeviceLink(w,hit);cycleDeviceLink(w,hit);
  assert.equal(w.deviceLinks.size,1);
  w.set(25,20,20,0);
  assert.equal(w.deviceLinks.size,0);
  cycleDeviceLink(w,hit);
  assert.equal(w.deviceLinks.size,1);
  w.set(20,20,20,0);
  assert.equal(w.deviceLinks.size,0);
});
test('WB-009: rejects invalid link definitions and spoofed source hits',()=>{
  const {w,hit}=setup();
  assert.equal(cycleDeviceLink(w,{...hit,id:20}).ok,false);
  assert.equal(cycleDeviceLink(w,{...hit,x:21}).ok,false);
  assert.equal(w.deviceLinks.size,0);
  const original=w.snapshot();
  assert.throws(()=>World.restore({...original,deviceLinks:[{from:hit,to:{x:63,y:20,z:63}}]}),/Invalid device link/);
  assert.throws(()=>restoreDeviceLinks(w,Array(MAX_LINKS+1).fill({})),/Invalid device links/);
  assert.deepEqual(availableDoors(w,{x:0,y:0,z:0}),[]);
});
test('WB-009: legacy save without link fields uses nearest door',()=>{
  const {w,hit}=setup();
  const save=w.snapshot();delete save.deviceLinks;
  const restored=World.restore(save);
  assert.equal(restored.deviceLinks.size,0);
  assert.equal(linkedDoor(restored,hit).x,22);
});
