// WB-009: persistent, bounded explicit door targets for craftable triggers.
// All callers must supply an in-range server raycast hit (or local player aim),
// not arbitrary client coordinates. No executable scripts or client actions.
export const MAX_LINKS=256;
export const LINK_RANGE=8;
export const DEVICE_IDS=new Set([34,35]);
const key=(p)=>`${p.x},${p.y},${p.z}`;
const point=(p)=>({x:p.x,y:p.y,z:p.z});
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z);
function valid(world,p){return p&&[p.x,p.y,p.z].every(Number.isInteger)&&world.inside(p.x,p.y,p.z);}
export function availableDoors(world,device){
  if(!valid(world,device)||!DEVICE_IDS.has(world.get(device.x,device.y,device.z)))return [];
  return [...world.doors.values()].filter(d=>world.get(d.x,d.y,d.z)===20&&distance(device,d)<=LINK_RANGE)
    .sort((a,b)=>distance(device,a)-distance(device,b)||key(a).localeCompare(key(b)));
}
export function linkedDoor(world,device){
  const selected=world.deviceLinks?.get(key(device));
  if(selected){
    const target=world.doors.get(key(selected));
    // Explicit target does not silently redirect to another door if removed.
    return target&&world.get(target.x,target.y,target.z)===20&&distance(device,target)<=LINK_RANGE?target:null;
  }
  return availableDoors(world,device)[0]??null;
}
export function cycleDeviceLink(world,hit){
  if(!valid(world,hit)||!DEVICE_IDS.has(world.get(hit.x,hit.y,hit.z))||world.get(hit.x,hit.y,hit.z)!==hit.id)
    return {ok:false,reason:'invalid-device'};
  const doors=availableDoors(world,hit),k=key(hit);
  if(!doors.length)return {ok:false,reason:'no-nearby-door'};
  if(!world.deviceLinks)world.deviceLinks=new Map();
  const selected=world.deviceLinks.get(k);
  const current=doors.findIndex(d=>selected&&key(d)===key(selected));
  // First configuration chooses nearest; subsequent changes cycle through
  // other doors and back to automatic selection (missing map entry).
  const next=selected?doors[current+1]:doors[0];
  if(next){
    if(!selected && world.deviceLinks.size>=MAX_LINKS)return {ok:false,reason:'too-many-links'};
    world.deviceLinks.set(k,point(next));
  } else world.deviceLinks.delete(k);
  world.revision++;
  return {ok:true,mode:next?'linked':'automatic',target:point(next??doors[0])};
}
export function restoreDeviceLinks(world,records){
  if(records===undefined)return new Map();
  if(!Array.isArray(records)||records.length>MAX_LINKS)throw Error('Invalid device links.');
  const links=new Map();
  for(const record of records){
    const from=record?.from,to=record?.to;
    if(!valid(world,from)||!valid(world,to)||!DEVICE_IDS.has(world.get(from.x,from.y,from.z))
       ||world.get(to.x,to.y,to.z)!==20||distance(from,to)>LINK_RANGE||links.has(key(from)))
       throw Error('Invalid device link.');
    links.set(key(from),point(to));
  }
  return links;
}
export function snapshotDeviceLinks(world){
  return [...(world.deviceLinks??new Map())].map(([k,to])=>({from:Object.fromEntries(k.split(',').map((v,i)=>[['x','y','z'][i],Number(v)])),to:point(to)}));
}
export function cleanupDeviceLinks(world,changed){
  if(!world.deviceLinks?.size)return;
  const targetKey=key(changed);
  for(const [source,target]of world.deviceLinks){
    if(source===targetKey||key(target)===targetKey)world.deviceLinks.delete(source);
  }
}
