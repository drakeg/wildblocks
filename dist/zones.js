// Read-only, deterministic location identity for the current legacy-sized world.
// Travel between independent maps is a separate server-authoritative milestone.
import { SIZE } from './world.js';

const REACHES = [
  [{id:'northwest',name:'Northwest Reach'}, {id:'northeast',name:'Eastern Highlands'}],
  [{id:'southwest',name:'Southwest Wilds'}, {id:'southeast',name:'Sunward Meadows'}]
];

export function zoneAt(world,position){
  const x=position?.x,z=position?.z;
  if(!Number.isFinite(x)||!Number.isFinite(z)||x<0||z<0||x>=SIZE||z>=SIZE)
    return null;
  const towns=Array.isArray(world?.towns)?world.towns:[];
  // In overlap areas choose the nearest settlement; ties use stable coordinates.
  const nearest=towns.filter(t=>Number.isFinite(t.x)&&Number.isFinite(t.z)&&typeof t.name==='string')
    .map(t=>({town:t,distance:Math.hypot(x-t.x,z-t.z)}))
    .sort((a,b)=>a.distance-b.distance||a.town.x-b.town.x||a.town.z-b.town.z)[0];
  if(nearest?.distance<=19){
    const center=nearest.distance<=11.5;
    return {id:`town:${nearest.town.x}:${nearest.town.z}:${center?'center':'outskirts'}`,
      kind:center?'town':'outskirts',name:center?nearest.town.name:nearest.town.name+' Outskirts'};
  }
  const reach=REACHES[z<SIZE/2?0:1][x<SIZE/2?0:1];
  return {id:'reach:'+reach.id,kind:'wilderness',name:reach.name};
}
