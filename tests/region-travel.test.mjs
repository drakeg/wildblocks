import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegionTravelRegistry,authorizeRegionTravel,TRAVEL_REACH} from '../server/region-travel.mjs';

const definitions=()=>[
 {id:'meadow',travelPoints:[{id:'east-gate',at:{x:60,y:14,z:32},target:'cavern',arrival:{x:4,y:14,z:32}}]},
 {id:'cavern',travelPoints:[{id:'west-gate',at:{x:4,y:14,z:32},target:'meadow',arrival:{x:60,y:14,z:32}}]},
];

test('WB-011 travel authorizes a player standing within reach of a marked gate',()=>{
 const registry=createRegionTravelRegistry(definitions());
 const result=authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'cavern',position:{x:60.5,y:14,z:32.5}});
 assert.deepEqual(result,{ok:true,travelPointId:'east-gate',arrival:{x:4,y:14,z:32}});
});

test('WB-011 travel rejects positions beyond reach, unknown regions and missing links',()=>{
 const registry=createRegionTravelRegistry(definitions());
 const far={x:60.5+TRAVEL_REACH+1,y:14,z:32.5};
 assert.equal(authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'cavern',position:far}).reason,'out-of-reach');
 assert.equal(authorizeRegionTravel(registry,{fromRegionId:'nowhere',targetRegionId:'cavern',position:{x:1,y:1,z:1}}).reason,'unknown-source-region');
 assert.equal(authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'ghost',position:{x:60,y:14,z:32}}).reason,'unknown-target-region');
 assert.equal(authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'meadow',position:{x:60,y:14,z:32}}).reason,'no-travel-link');
 assert.equal(authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'cavern',position:{x:NaN,y:14,z:32}}).reason,'invalid-position');
 assert.equal(authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'cavern'}).reason,'invalid-position');
});

test('WB-011 travel returns a frozen arrival that callers cannot mutate in the registry',()=>{
 const registry=createRegionTravelRegistry(definitions());
 const result=authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'cavern',position:{x:60,y:14,z:32}});
 result.arrival.x=99;
 const again=authorizeRegionTravel(registry,{fromRegionId:'meadow',targetRegionId:'cavern',position:{x:60,y:14,z:32}});
 assert.equal(again.arrival.x,4);
 assert.equal(Object.isFrozen(registry),true);
});

test('WB-011 registry rejects malicious ids, dangling targets, self-links and out-of-world coordinates',()=>{
 assert.throws(()=>createRegionTravelRegistry([{id:'../etc',travelPoints:[]}]),/Invalid region id/);
 assert.throws(()=>createRegionTravelRegistry([{id:'a',travelPoints:[{id:'g',at:{x:1,y:1,z:1},target:'missing',arrival:{x:1,y:1,z:1}}]}]),/Invalid travel target/);
 assert.throws(()=>createRegionTravelRegistry([{id:'a',travelPoints:[{id:'g',at:{x:1,y:1,z:1},target:'a',arrival:{x:1,y:1,z:1}}]}]),/Invalid travel target/);
 assert.throws(()=>createRegionTravelRegistry([
  {id:'a',travelPoints:[{id:'g',at:{x:64,y:1,z:1},target:'b',arrival:{x:1,y:1,z:1}}]},
  {id:'b',travelPoints:[]},
 ]),/Invalid travel point coordinates/);
 assert.throws(()=>createRegionTravelRegistry([
  {id:'a',travelPoints:[{id:'g',at:{x:1.5,y:1,z:1},target:'b',arrival:{x:1,y:1,z:1}}]},
  {id:'b',travelPoints:[]},
 ]),/Invalid travel point coordinates/);
 assert.throws(()=>createRegionTravelRegistry([]),/invalid/);
});

test('WB-011 registry cannot be modified through its exposed regions view',()=>{
 const registry=createRegionTravelRegistry(definitions());
 assert.equal(typeof registry.regions.set,'undefined');
 assert.equal(typeof registry.regions.delete,'undefined');
 assert.equal(typeof registry.regions.clear,'undefined');
 assert.throws(()=>{registry.regions.set=()=>{};},TypeError);
 assert.throws(()=>{registry.regions.get('meadow').travelPoints[0].target='meadow';},TypeError);
 const source=registry.regions.get('meadow');
 assert.throws(()=>{source.travelPoints.push({id:'forged',target:'cavern'});},TypeError);
 assert.throws(()=>{source.travelPoints[0].at.x=0;},TypeError);
 assert.deepEqual(authorizeRegionTravel(registry,{
  fromRegionId:'meadow',targetRegionId:'cavern',position:{x:60.5,y:14,z:32.5},
 }),{ok:true,travelPointId:'east-gate',arrival:{x:4,y:14,z:32}});
});
