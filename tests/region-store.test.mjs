import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {World} from '../dist/world.js';
import {RegionStore} from '../server/region-store.mjs';

const fixture=async fn=>{
 const dir=await mkdtemp(join(tmpdir(),'wb011-regions-'));
 try{await fn(dir,new RegionStore(dir));}finally{await rm(dir,{recursive:true,force:true});}
};

test('WB-011 region store keeps independent edited terrain and seed across restart',()=>fixture(async (dir,store)=>{
 const old=join(dir,'server.json');
 await writeFile(old,'{"legacy":"do-not-touch"}');
 const meadow=new World('wb011-meadow');
 const cavern=new World('wb011-cavern');
 meadow.set(32,14,32,7);
 cavern.set(32,14,32,8);
 assert.equal(await store.load('meadow'),null);
 await store.save('meadow',meadow);
 await store.save('cavern',cavern);
 const reopened=new RegionStore(dir);
 const a=await reopened.load('meadow'),b=await reopened.load('cavern');
 assert.equal(a.seed,'wb011-meadow');
 assert.equal(b.seed,'wb011-cavern');
 assert.equal(a.get(32,14,32),7);
 assert.equal(b.get(32,14,32),8);
 assert.deepEqual(a.snapshot(),meadow.snapshot());
 assert.deepEqual(b.snapshot(),cavern.snapshot());
 assert.equal(await readFile(old,'utf8'),'{"legacy":"do-not-touch"}');
 await meadow.set(32,14,32,6);
 await store.save('meadow',meadow);
 assert.equal((await reopened.load('meadow')).get(32,14,32),6);
 assert.equal((await reopened.load('cavern')).get(32,14,32),8);
}));

test('WB-011 rejects traversal, invalid identity, and corrupt data without overwriting prior region',()=>fixture(async (dir,store)=>{
 for(const id of ['../server','main/../../escape','', 'A','region.json','_test','region?']){
  assert.throws(()=>store.path(id),/Invalid region id/);
 }
 const world=new World('wb011-safe');
 await store.save('safe',world);
 const filename=store.path('safe');
 const good=await readFile(filename,'utf8');
 // NTFS inherits Windows ACLs; Node's POSIX permission bits do not map to NTFS.
 if(process.platform!=='win32')assert.equal((await stat(filename)).mode&0o777,0o600);
 world.snapshot=()=>({format:'wildblocks',version:1,seed:'bad',edits:[[2,4,5,999]]});
 await assert.rejects(()=>store.save('safe',world),/invalid block edit/i);
 assert.equal(await readFile(filename,'utf8'),good);
 await writeFile(store.path('corrupt'),'{not-json');
 await assert.rejects(()=>store.load('corrupt'),/corrupt/);
 const switched=JSON.parse(good);switched.regionId='another';
 await writeFile(store.path('wrong-id'),JSON.stringify(switched));
 await assert.rejects(()=>store.load('wrong-id'),/identity/);
}));
