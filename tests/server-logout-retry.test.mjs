import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {startServer} from '../server/server.mjs';
import {viewDirection} from '../dist/player-state.js';

test('failed logout disk write leaves session authenticated for checkpoint and logout retry',async()=>{
 const dataDir=await mkdtemp(join(tmpdir(),'wildblocks-atomic-logout-'));
 const blocked=join(dataDir,'server.json.tmp');
 let service;
 let cookie;
 const request=async(path,input)=>{
   const response=await fetch(service.url+'/api/'+path,{
     method:input===undefined?'GET':'POST',
     headers:{...(input===undefined?{}:{'content-type':'application/json'}),...(cookie?{cookie}:{})},
     body:input===undefined?undefined:JSON.stringify(input)
   });
   const setCookie=response.headers.get('set-cookie');
   if(setCookie)cookie=setCookie.split(';')[0];
   return {status:response.status,body:await response.json()};
 };
 try {
   service=await startServer({dataDir,host:'127.0.0.1',port:0,seed:'logout-retry-qa'});
   const account={username:'LogoutRetry',password:'logout-retry-test-password-123'};
   assert.equal((await request('register',account)).status,200);
   const saved=(await request('state')).body.player;
   const position={...saved.position,x:saved.position.x+0.2};
   const direction=viewDirection(0.8,-0.25);
   assert.equal((await request('checkpoint',{position,direction,active:false})).status,200);
   assert.deepEqual(JSON.parse(await readFile(join(dataDir,'server.json'),'utf8')).users[0].position,position);
   // This tests a genuine failed write without changing filesystem permissions
   // or disk capacity: writing a file over this test-only directory fails.
   await mkdir(blocked);
   assert.equal((await request('logout',{})).status,500);
   const afterFailure=await request('state');
   assert.equal(afterFailure.status,200,'the same token must remain authorized');
   assert.deepEqual(afterFailure.body.player.position,position);
   assert.deepEqual(afterFailure.body.player.direction,direction);
   await rm(blocked,{recursive:true});
   assert.equal((await request('checkpoint',{position,direction,active:false})).status,200);
   assert.equal((await request('logout',{})).status,200);
   assert.equal((await request('state')).status,401,'only successful logout revokes the cookie');
   const relogin=await request('login',account);
   assert.equal(relogin.status,200);
   assert.deepEqual(relogin.body.player.position,position);
   assert.deepEqual(relogin.body.player.direction,direction);
 }finally{
   await rm(blocked,{recursive:true,force:true});
   if(service)await service.close();
   await rm(dataDir,{recursive:true,force:true});
 }
});
