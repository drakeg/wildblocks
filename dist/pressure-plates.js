// WB-009: pressure plates use player positions from the authoritative world,
// never coordinates sent as activation requests. A plate is a full walkable
// voxel in this first slice; its patterned top is the contact surface.
import {linkedDoor} from "./device-links.js";
export const PRESSURE_PLATE_ID = 34;
export const PUSH_BUTTON_ID = 35;
export const PLATE_RANGE = 8;
const key = (x,y,z) => `${x},${y},${z}`;

// Return the plate directly beneath the player's feet. Requiring close
// vertical contact prevents activation from players walking underneath it.
export function plateAt(world, position) {
  if(!position || ![position.x,position.y,position.z].every(Number.isFinite))return null;
  const x=Math.floor(position.x),z=Math.floor(position.z),y=Math.floor(position.y+0.05)-1;
  if(!world.inside(x,y,z) || Math.abs(position.y-(y+1))>0.22 || world.get(x,y,z)!==PRESSURE_PLATE_ID)return null;
  return {x,y,z,key:key(x,y,z)};
}

export function closestDoor(world,plate) {
  let best=null,distance=Infinity;
  for(const door of world.doors.values()){
    if(world.get(door.x,door.y,door.z)!==20)continue;
    const d=Math.abs(door.x-plate.x)+Math.abs(door.y-plate.y)+Math.abs(door.z-plate.z);
    if(d<=PLATE_RANGE && (d<distance || (d===distance && key(door.x,door.y,door.z)<key(best.x,best.y,best.z)))){
      best=door;distance=d;
    }
  }
  return best;
}

// occupied is maintained by the owning game loop, and must be reset when the
// world changes. A standing player does not repeatedly toggle doors; leaving
// then stepping on again makes one new attempt. With multiple players on one
// plate, the shared occupied set prevents repeated activation.
export function updatePressurePlates(world,players,occupied=new Set()){
  const next=new Set(),activated=[];
  for(const player of players){
    const plate=plateAt(world,player.position??player);
    if(plate)next.add(plate.key);
  }
  for(const plateKey of next){
    if(occupied.has(plateKey))continue;
    const [x,y,z]=plateKey.split(',').map(Number);
    const door=linkedDoor(world,{x,y,z});
    if(door && world.toggleDoor(door.x,door.y,door.z,players))activated.push(Object.freeze({plate:plateKey,door:key(door.x,door.y,door.z)}));
  }
  return {occupied:next,activated};
}

// A push button is activated only by an authenticated, server-raycast player
// interaction (or local player's ray hit). Client-submitted target coordinates
// are never trusted. Reuse the same nearest-door rule as the plate.
export function pushButton(world,hit,players=[]){
  if(!hit||hit.id!==PUSH_BUTTON_ID||!world.inside(hit.x,hit.y,hit.z)
     ||world.get(hit.x,hit.y,hit.z)!==PUSH_BUTTON_ID)return {ok:false,reason:'invalid-button'};
  const door=linkedDoor(world,{x:hit.x,y:hit.y,z:hit.z});
  if(!door)return {ok:false,reason:'no-nearby-door'};
  if(!world.toggleDoor(door.x,door.y,door.z,players))return {ok:false,reason:'doorway-blocked'};
  return {ok:true,door:key(door.x,door.y,door.z)};
}
