import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {World} from '../dist/world.js';
import {startServer} from '../server/server.mjs';

const SEED='device-link-http';
const BUTTON={x:32,y:13,z:30}, FIRST={x:34,y:13,z:30}, SECOND={x:36,y:13,z:30};
const POSITION={x:32.5,y:13.05,z:33.5};
const aim=(pos,target)=>{
  const dx=target.x+.5-pos.x,dy=target.y+.5-(pos.y+1.62),dz=target.z+.5-pos.z;
  const length=Math.hypot(dx,dy,dz);return {x:dx/length,y:dy/length,z:dz/length};
};
function setupWorld(){
  const world=new World(SEED,1);
  for(let x=28;x<=40;x++)for(let z=27;z<=36;z++)for(let y=12;y<=20;y++)world.set(x,y,z,y===12?7:0);
  assert(world.set(BUTTON.x,BUTTON.y,BUTTON.z,35));
  assert(world.placeDoor(FIRST.x,FIRST.y,FIRST.z));
  assert(world.placeDoor(SECOND.x,SECOND.y,SECOND.z));
  return world;
}

test('WB-009 HTTP: server authorizes Shift+R link, persists it and rejects forged targets',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'wildblocks-device-links-'));
  let server=null,cookie=null;
  const request=async(path,data,auth=true)=>{
    const response=await fetch(server.url+'/api/'+path,{
      method:data===undefined?'GET':'POST',
      headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(auth&&cookie?{Cookie:cookie}:{})},
      body:data===undefined?undefined:JSON.stringify(data),
    });
    return {status:response.status,body:await response.json(),cookie:response.headers.get('set-cookie')?.split(';')[0]};
  };
  try{
    server=await startServer({dataDir:dir,host:'127.0.0.1',port:0,seed:SEED});
    const registration=await request('register',{username:'LinkPlayer',password:'link-player-secret'});
    assert.equal(registration.status,200,JSON.stringify(registration.body));
    await server.close();server=null;
    const file=join(dir,'server.json'),saved=JSON.parse(await readFile(file,'utf8'));
    saved.world=setupWorld().snapshot();
    const user=saved.users.find(row=>row.name==='LinkPlayer');
    user.position=POSITION;user.direction=aim(POSITION,BUTTON);
    await writeFile(file,JSON.stringify(saved));

    server=await startServer({dataDir:dir,host:'127.0.0.1',port:0,seed:SEED});
    const login=await request('login',{username:'LinkPlayer',password:'link-player-secret'});
    assert.equal(login.status,200,JSON.stringify(login.body));
    cookie=login.cookie;
    assert.equal((await request('link',{},false)).status,401);
    assert.equal((await request('link',{})).status,409,'inactive sessions cannot change devices');
    assert.equal((await request('input',{position:POSITION,direction:aim(POSITION,BUTTON),active:true})).status,200);
    const first=await request('link',{x:999,y:999,z:999,target:SECOND});
    assert.equal(first.status,200,JSON.stringify(first.body));
    assert.deepEqual(first.body.linkSelection.target,FIRST,'untrusted request coordinates have no effect');
    const second=await request('link',{});
    assert.equal(second.status,200,JSON.stringify(second.body));
    assert.deepEqual(second.body.linkSelection.target,SECOND);
    assert.equal(second.body.world.deviceLinks.length,1);
    assert.deepEqual(second.body.world.deviceLinks[0].to,SECOND);
    const press=await request('interact',{x:999,y:999,z:999});
    assert.equal(press.status,200,JSON.stringify(press.body));
    assert.equal(server.world.doors.get('34,13,30').open,false,'unselected door stays closed');
    assert.equal(server.world.doors.get('36,13,30').open,true,'linked target receives button action');

    await server.close();server=null;
    server=await startServer({dataDir:dir,host:'127.0.0.1',port:0,seed:SEED});
    assert.deepEqual(server.world.deviceLinks.get('32,13,30'),SECOND);
    const resumed=await request('login',{username:'LinkPlayer',password:'link-player-secret'});
    cookie=resumed.cookie;
    assert.equal(resumed.status,200);
    assert.deepEqual(resumed.body.world.deviceLinks[0].to,SECOND);
  }finally{
    if(server)await server.close();
    await rm(dir,{recursive:true,force:true});
  }
});
