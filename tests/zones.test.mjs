import test from 'node:test';
import assert from 'node:assert/strict';
import {World} from '../dist/world.js';
import {zoneAt} from '../dist/zones.js';

test('WB-010 town center and outskirts have deterministic stable identity',()=>{
 const world=new World('zones-acceptance');
 assert.equal(world.towns.length,2);
 const town=world.towns[0];
 const center=zoneAt(world,{x:town.x+.5,z:town.z+.5});
 assert.equal(center.kind,'town');
 assert.equal(center.name,town.name);
 assert.equal(center.id,`town:${town.x}:${town.z}:center`);
 const outskirts=zoneAt(world,{x:town.x+15,z:town.z});
 assert.equal(outskirts.kind,'outskirts');
 assert.equal(outskirts.name,town.name+' Outskirts');
 assert.equal(outskirts.id,`town:${town.x}:${town.z}:outskirts`);
 const restored=World.restore(JSON.parse(JSON.stringify(world.snapshot())));
 assert.deepEqual(zoneAt(restored,{x:town.x+.5,z:town.z+.5}),center);
 assert.deepEqual(zoneAt(restored,{x:town.x+15,z:town.z}),outskirts);
});

test('WB-010 wilderness is named across all quadrants without requiring towns',()=>{
 const world=new World('legacy',1);
 assert.equal(world.towns.length,0);
 const inputs=[[1,1,'Northwest Reach'],[62,1,'Eastern Highlands'],
   [1,62,'Southwest Wilds'],[62,62,'Sunward Meadows']];
 for(const [x,z,name] of inputs){
  const zone=zoneAt(world,{x,z});
  assert.equal(zone.kind,'wilderness');
  assert.equal(zone.name,name);
  assert(zone.id.startsWith('reach:'));
 }
 assert.equal(zoneAt(world,{x:-1,z:30}),null);
 assert.equal(zoneAt(world,{x:64,z:30}),null);
 assert.equal(zoneAt(world,{x:32,z:Infinity}),null);
});

test('WB-010 zone lookup is read-only and never changes old save structure',()=>{
 const world=new World('preserve-built-world');
 world.set(32,14,32,8);
 const before=JSON.stringify(world.snapshot());
 for(let x=0;x<64;x+=4)for(let z=0;z<64;z+=4)zoneAt(world,{x,z});
 assert.equal(JSON.stringify(world.snapshot()),before);
 const other=new World('preserve-built-world');
 assert.deepEqual(zoneAt(world,{x:32,z:32}),zoneAt(other,{x:32,z:32}));
});
