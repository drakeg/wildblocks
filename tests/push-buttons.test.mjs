import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../dist/world.js';
import { Gathering } from '../dist/gathering.js';
import { Progression } from '../dist/progression.js';
import { craft, RECIPES } from '../dist/crafting.js';
import { pushButton } from '../dist/pressure-plates.js';

function setup(){
  const world=new World('button-test');
  for(const x of [20,22]){
    world.set(x,19,20,7);
    world.set(x,20,20,0);
    world.set(x,21,20,0);
  }
  assert.equal(world.set(20,20,20,35),true);
  assert.equal(world.placeDoor(22,20,20),true);
  return {world,hit:{id:35,x:20,y:20,z:20},door:world.doors.get('22,20,20')};
}
test('WB-009: crafting 3 buttons consumes plentiful material exactly once',()=>{
  const bag=new Gathering(),tools=new Set(),progression=new Progression();
  assert.ok(RECIPES.find(recipe=>recipe.key==='push-button'));
  assert.equal(bag.add(7,2),true);
  assert.equal(bag.add(3,1),true);
  assert.equal(craft('push-button',bag,tools,progression),true);
  assert.equal(bag.counts[35],3);
  assert.equal(bag.counts[7],0);
  assert.equal(bag.counts[3],0);
});
test('WB-009: button toggles the closest door each time it is pushed',()=>{
  const {world,hit,door}=setup();
  assert.deepEqual(pushButton(world,hit),{ok:true,door:'22,20,20'});
  assert.equal(door.open,true);
  assert.equal(pushButton(world,hit).ok,true);
  assert.equal(door.open,false);
});
test('WB-009: rejects forged target or removed button without changing the door',()=>{
  const {world,hit,door}=setup();
  assert.equal(pushButton(world,{...hit,id:20}).ok,false);
  assert.equal(pushButton(world,{...hit,x:21}).ok,false);
  assert.equal(door.open,false);
  assert.equal(world.set(hit.x,hit.y,hit.z,0),true);
  assert.equal(pushButton(world,hit).ok,false);
});
test('WB-009: unavailable door and blocked doorway cannot be toggled',()=>{
  const {world,hit,door}=setup();
  assert.equal(pushButton(world,hit).ok,true);
  assert.equal(door.open,true);
  const result=pushButton(world,hit,[{position:{x:22.5,y:21,z:20.5}}]);
  assert.deepEqual(result,{ok:false,reason:'doorway-blocked'});
  assert.equal(door.open,true);
  world.set(22,20,20,0);
  assert.deepEqual(pushButton(world,hit),{ok:false,reason:'no-nearby-door'});
});
test('WB-009: saved buttons and door state survive world restoration',()=>{
  const {world,hit}=setup();
  pushButton(world,hit);
  const restored=World.restore(world.snapshot());
  assert.equal(restored.get(20,20,20),35);
  assert.equal(restored.doors.get('22,20,20').open,true);
  assert.equal(pushButton(restored,hit).ok,true);
  assert.equal(restored.doors.get('22,20,20').open,false);
});
