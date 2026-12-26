import {SIZE,HEIGHT} from '../dist/world.js';
import {isValidRegionId} from './region-store.mjs';

// WB-011 travel authorization. This module decides whether a server-side
// player position may use a marked travel point. It does not load regions,
// move sessions or write saves; those steps are separate, tested slices.
// Callers must pass the position from the authoritative server session, never
// a client-supplied coordinate.

export const TRAVEL_REACH=3;
const MAX_TRAVEL_POINTS=16;
const MAX_REGIONS=64;

function validCell(cell){
 return cell&&[cell.x,cell.y,cell.z].every(Number.isInteger)
  &&cell.x>=0&&cell.x<SIZE&&cell.z>=0&&cell.z<SIZE&&cell.y>=0&&cell.y<HEIGHT;
}

// definitions: [{id, travelPoints:[{id, at:{x,y,z}, target:regionId, arrival:{x,y,z}}]}]
export function createRegionTravelRegistry(definitions){
 if(!Array.isArray(definitions)||definitions.length===0||definitions.length>MAX_REGIONS)
  throw Error('Region travel definitions are invalid.');
 const regions=new Map();
 for(const region of definitions){
  if(!region||!isValidRegionId(region.id)||regions.has(region.id))throw Error('Invalid region id.');
  if(!Array.isArray(region.travelPoints)||region.travelPoints.length>MAX_TRAVEL_POINTS)
   throw Error('Invalid travel points.');
  const ids=new Set();
  const points=region.travelPoints.map(point=>{
   if(!point||typeof point.id!=='string'||!/^[a-z][a-z0-9-]{0,31}$/.test(point.id)||ids.has(point.id))
    throw Error('Invalid travel point id.');
   ids.add(point.id);
   if(!validCell(point.at)||!validCell(point.arrival))throw Error('Invalid travel point coordinates.');
   return Object.freeze({
    id:point.id,
    target:point.target,
    at:Object.freeze({...point.at}),
    arrival:Object.freeze({...point.arrival}),
   });
  });
  regions.set(region.id,Object.freeze({id:region.id,travelPoints:Object.freeze(points)}));
 }
 // Every travel point must lead to a registered region; no dangling links.
 for(const region of regions.values())
  for(const point of region.travelPoints)
   if(!regions.has(point.target)||point.target===region.id)throw Error('Invalid travel target.');
 // Freezing a Map does not freeze its entries: exposing the raw Map would let
 // consumers inject forged gates or replace authorized destinations. Expose a
 // read-only view instead, while retaining the existing get/has interface.
 const readOnlyRegions=Object.freeze({
  get(id){return regions.get(id);},
  has(id){return regions.has(id);},
  values(){return regions.values();},
 });
 return Object.freeze({regions:readOnlyRegions});
}

// Returns {ok:true, travelPointId, arrival} or {ok:false, reason}.
// position is the server-authoritative player position {x,y,z} in the source region.
export function authorizeRegionTravel(registry,{fromRegionId,targetRegionId,position}={}){
 const source=registry?.regions?.get(fromRegionId);
 if(!source)return {ok:false,reason:'unknown-source-region'};
 if(!registry.regions.has(targetRegionId))return {ok:false,reason:'unknown-target-region'};
 if(!position||![position.x,position.y,position.z].every(Number.isFinite))
  return {ok:false,reason:'invalid-position'};
 const candidates=source.travelPoints.filter(point=>point.target===targetRegionId);
 if(candidates.length===0)return {ok:false,reason:'no-travel-link'};
 let best=null;
 for(const point of candidates){
  const dx=position.x-(point.at.x+0.5),dy=position.y-(point.at.y+0.5),dz=position.z-(point.at.z+0.5);
  const distance=Math.hypot(dx,dy,dz);
  if(distance<=TRAVEL_REACH&&(!best||distance<best.distance))best={point,distance};
 }
 if(!best)return {ok:false,reason:'out-of-reach'};
 return {ok:true,travelPointId:best.point.id,arrival:{...best.point.arrival}};
}
