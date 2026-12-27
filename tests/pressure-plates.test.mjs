import test from 'node:test';
import assert from 'node:assert/strict';
import {World} from '../dist/world.js';
import {Gathering} from '../dist/gathering.js';
import {Progression} from '../dist/progression.js';
import {craft,RECIPES} from '../dist/crafting.js';
import {plateAt,closestDoor,updatePressurePlates} from '../dist/pressure-plates.js';

function fixture() {
  const world=new World('pressure-test');
  const x=20,y=20,z=20;
  for(const px of [x,x+2]){
    world.set(px,y-1,z,7);
    world.set(px,y,z,0);
    world.set(px,y+1,z,0);
  }
  assert.equal(world.set(x,y,z,34),true);
  assert.equal(world.placeDoor(x+2,y,z),true);
  return {world,at:{x:x+.5,y:y+1,z:z+.5},door:world.doors.get(`${x+2},${y},${z}`)};
}

test('WB-009: pressure plate turns nearest door on once per step and can be re-entered',()=>{
  const {world,at,door}=fixture();
  assert.deepEqual(plateAt(world,at),{x:20,y:20,z:20,key:'20,20,20'});
  assert.equal(closestDoor(world,{x:20,y:20,z:20}),door);
  const first=updatePressurePlates(world,[at]);
  assert.equal(first.activated.length,1);
  assert.equal(door.open,true);
  const held=updatePressurePlates(world,[at],first.occupied);
  assert.equal(held.activated.length,0);
  assert.equal(door.open,true);
  const departed=updatePressurePlates(world,[],held.occupied);
  const returned=updatePressurePlates(world,[at],departed.occupied);
  assert.equal(returned.activated.length,1);
  assert.equal(door.open,false);
});

test('WB-009: two players standing together cannot duplicate the trigger action',()=>{
  const {world,at,door}=fixture();
  let prior=updatePressurePlates(world,[at,at]);
  assert.equal(prior.activated.length,1);
  assert.equal(door.open,true);
  prior=updatePressurePlates(world,[at,at],prior.occupied);
  assert.equal(prior.activated.length,0);
});

test('WB-009: no trigger through floors or after plate removal; blocked closing stays open',()=>{
  const {world,at,door}=fixture();
  assert.equal(plateAt(world,{...at,y:at.y+3}),null);
  assert.equal(updatePressurePlates(world,[{...at,y:at.y+3}]).activated.length,0);
  let first=updatePressurePlates(world,[at]);
  assert.equal(door.open,true);
  world.set(20,20,20,0);
  assert.equal(updatePressurePlates(world,[at],first.occupied).activated.length,0);
  world.set(20,20,20,34);
  first=updatePressurePlates(world,[at]);
  assert.equal(first.activated.length,1);
  assert.equal(door.open,false);
  world.toggleDoor(22,20,20);
  assert.equal(door.open,true);
  first=updatePressurePlates(world,[{position:{x:22.5,y:21,z:20.5}},at]);
  assert.equal(first.activated.length,0);
  assert.equal(door.open,true);
});

test('WB-009: survival recipes consume common resources and create two usable plates',()=>{
  const recipe=RECIPES.find(r=>r.key==='pressure-plate');
  assert.ok(recipe);
  const bag=new Gathering(),skills=new Progression(),tools=new Set();
  bag.add(7,3);bag.add(3,1);
  assert.equal(craft('pressure-plate',bag,tools,skills,'survival'),true);
  assert.equal(bag.counts[34],2);
  assert.equal(bag.counts[7],0);
  assert.equal(bag.counts[3],0);
});

test('WB-009: world snapshot persists pressure plates and door state',()=>{
  const {world,at}=fixture();
  updatePressurePlates(world,[at]);
  const saved=world.snapshot();
  const restored=World.restore(saved);
  assert.equal(restored.get(20,20,20),34);
  assert.equal(restored.doors.get('22,20,20').open,true);
  assert.equal(updatePressurePlates(restored,[at]).activated.length,1);
});
