import {randomUUID} from 'node:crypto';
import {mkdir,open,readFile,rename,rm} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {World} from '../dist/world.js';

// New independent region snapshots. Legacy server.json and user data are never
// read, rewritten or migrated here. Actual zone travel remains a separate task.
const REGION_ID=/^[a-z][a-z0-9-]{0,31}$/;
const MAX_REGION_BYTES=8*1024*1024;
export function isValidRegionId(id){return typeof id==='string'&&REGION_ID.test(id);}
function validId(id){
 if(!isValidRegionId(id))throw Error('Invalid region id.');
 return id;
}

export class RegionStore {
 constructor(dataDir){
  if(typeof dataDir!=='string'||!dataDir.trim())throw Error('A region data directory is required.');
  this.directory=join(resolve(dataDir),'regions');
 }
 path(id){return join(this.directory,validId(id)+'.json');}
 async load(id){
  const path=this.path(id);
  let bytes;
  try {bytes=await readFile(path);}catch(error){
   if(error?.code==='ENOENT')return null;
   throw error;
  }
  if(bytes.length>MAX_REGION_BYTES)throw Error('Region snapshot exceeds the size limit.');
  let record;
  try {record=JSON.parse(bytes.toString('utf8'));}catch{throw Error('Region snapshot is corrupt.');}
  if(record?.format!=='wildblocks-region'||record.version!==1||record.regionId!==id)
   throw Error('Region snapshot identity is invalid.');
  return World.restore(record.world);
 }
 async save(id,world){
  const path=this.path(id);
  if(!(world instanceof World))throw Error('A Wildblocks World is required.');
  const snapshot=world.snapshot();
  // Do not replace a healthy region with an invalid or partial snapshot.
  World.restore(snapshot);
  const payload=JSON.stringify({format:'wildblocks-region',version:1,regionId:id,world:snapshot})+'\n';
  if(Buffer.byteLength(payload)>MAX_REGION_BYTES)throw Error('Region snapshot exceeds the size limit.');
  await mkdir(this.directory,{recursive:true,mode:0o700});
  const temporary=path+'.'+randomUUID()+'.tmp';
  let handle;
  try{
   handle=await open(temporary,'wx',0o600);
   await handle.writeFile(payload,'utf8');
   await handle.sync();
   await handle.close();handle=null;
   await rename(temporary,path);
  }finally{
   if(handle)await handle.close();
   await rm(temporary,{force:true});
  }
 }
}
