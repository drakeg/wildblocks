#!/usr/bin/env node
// WB-006 opt-in graphical acceptance: two isolated Electron clients and one
// disposable dedicated server. Never opens an existing player profile/world.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {scryptSync} from 'node:crypto';
import {access,mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {constants as fsConstants} from 'node:fs';
import {isAbsolute,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {World,MATERIALS} from '../dist/world.js';
import {bedLanding} from '../dist/bed-spawn.js';
import {startServer} from '../server/server.mjs';

const root=fileURLToPath(new URL('..',import.meta.url));
const output=resolve(process.env.WILDBLOCKS_QA_OUTPUT||join(root,'build','qa-native-wb006'));
const packagedExecutable=process.env.WILDBLOCKS_QA_PACKAGED_EXECUTABLE;
const electron=packagedExecutable||createRequire(import.meta.url)('electron');
const delay=ms=>new Promise(r=>setTimeout(r,ms));
if(typeof electron!=='string'||!globalThis.WebSocket)
 throw Error('Native QA requires npm ci and Node 24+.');
if(packagedExecutable){
 if(!isAbsolute(packagedExecutable))throw Error('Packaged client executable must use an absolute path.');
 await access(packagedExecutable,fsConstants.X_OK);
 console.log('WB-006 testing packaged clients in disposable profiles:',packagedExecutable);
}
const dataDir=await mkdtemp(join(tmpdir(),'wb006-server-'));
const profileRoot=await mkdtemp(join(tmpdir(),'wb006-clients-'));
await mkdir(output,{recursive:true});
const freePort=()=>new Promise((ok,fail)=>{
 const server=createServer();
 server.once('error',fail);
 server.listen(0,'127.0.0.1',()=>{
  const port=server.address().port;
  server.close(()=>ok(port));
 });
});
const clients=[
 {name:'NativeBedOne',password:'native-bed-qa-password-111',bedX:31,
  profile:join(profileRoot,'player-one'),port:await freePort(),offlinePort:await freePort()},
 {name:'NativeBedTwo',password:'native-bed-qa-password-222',bedX:35,
  profile:join(profileRoot,'player-two'),port:await freePort(),offlinePort:await freePort()}
];
let service;
const flags=()=>{
 const options=[];
 if(process.env.WILDBLOCKS_QA_NO_SANDBOX==='1')options.push('--no-sandbox');
 if(process.env.WILDBLOCKS_QA_SOFTWARE_GL==='1')
  options.push('--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist');
 return options;
};
function launch(client){
 client.process=spawn(electron,[...flags(),'--user-data-dir='+client.profile,
  '--remote-debugging-port='+client.port,...(packagedExecutable?[]:[root])],{
  cwd:root,stdio:['ignore','ignore','pipe']});
 client.log='';
 client.process.stderr.on('data',chunk=>client.log=(client.log+String(chunk)).slice(-4000));
}
async function page(client){
 for(let i=0;i<100;i++){
  try{
   const response=await fetch('http://127.0.0.1:'+client.port+'/json/list');
   if(response.ok){
    const pages=await response.json();
    const page=pages.find(p=>p.type==='page'&&
     (p.url?.startsWith('wildblocks://game/')||p.url?.startsWith('http://127.0.0.1:')));
    if(page)return page;
   }
  }catch{}
  if(client.process?.exitCode!==null)throw Error(client.name+' Electron exited unexpectedly: '+client.log);
  await delay(100);
 }
 throw Error(client.name+' native page unavailable: '+client.log);
}
async function rpc(client,method,params={}){
 const p=await page(client),ws=new WebSocket(p.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{
  const timer=setTimeout(()=>fail(Error('WebSocket connection timeout')),8000);
  ws.addEventListener('open',()=>{clearTimeout(timer);ok();},{once:true});
  ws.addEventListener('error',()=>{clearTimeout(timer);fail(Error('WebSocket error'));},{once:true});
 });
 try{
  return await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error(method+' response timed out')),14000);
   ws.addEventListener('message',event=>{
    const message=JSON.parse(event.data);
    if(message.id!==1)return;
    clearTimeout(timer);
    if(message.error)fail(Error(message.error.message));
    else ok(message.result);
   });
   ws.send(JSON.stringify({id:1,method,params}));
  });
 }finally{ws.close();}
}
async function evaluate(client,expression){
 const response=await rpc(client,'Runtime.evaluate',{
  expression:'(async()=>{'+expression+'})()',returnByValue:true,awaitPromise:true
 });
 if(response.exceptionDetails)
  throw Error(client.name+': '+(response.exceptionDetails.exception?.description||response.exceptionDetails.text));
 return response.result.value;
}
function call(client,fn,...args){
 return evaluate(client,'return ('+fn.toString()+')('+args.map(JSON.stringify).join(',')+')');
}
async function waitFor(client,predicate,timeout=15000,...args){
 const deadline=Date.now()+timeout;
 while(Date.now()<deadline){
  try{if(await call(client,predicate,...args))return;}
  catch{}
  await delay(150);
 }
 let details;
 try{
  details=await evaluate(client,'return {url:location.href,address:document.querySelector("#server-address")?.value,connection:document.querySelector("#connection-message")?.textContent,message:document.querySelector("#network-message")?.textContent,who:document.querySelector("#server-who")?.textContent,active:window.wildblocksState?.active};');
 }catch(error){details={reason:String(error)};}
 throw Error(client.name+' timed out waiting for game UI: '+JSON.stringify(details)+'; Electron: '+client.log);
}
async function screenshot(client,name){
 const image=await rpc(client,'Page.captureScreenshot',{format:'png'});
 await writeFile(join(output,name+'.png'),Buffer.from(image.data,'base64'));
}
async function quit(client){
 if(!client.process)return;
 try{await evaluate(client,'await window.wildblocksDesktop.quit();return true;');}catch{}
 for(let i=0;i<50&&client.process.exitCode===null;i++)await delay(100);
 if(client.process.exitCode===null){client.process.kill('SIGTERM');await delay(250);}
 if(client.process.exitCode===null)client.process.kill('SIGKILL');
 client.process=null;
}
async function joinClient(client){
 await waitFor(client,function(){
  return typeof Object.getOwnPropertyDescriptor(window,'wildblocksState')?.get==='function' &&
   Boolean(document.querySelector('[data-screen=join]')) &&
   document.querySelector('#connect-button')?.disabled===false;
 });
 // WB-007: use the actual saved-server UI, not an injected URL.
 // This exercises credential-free storage, named list rendering, desktop
 // status probing, selecting the stored address, and actual navigation.
 await call(client,function(url,name){
  document.querySelector('[data-screen=join]').click();
  document.querySelector('#server-address').value=url;
  document.querySelector('#saved-server-name').value=name;
  document.querySelector('#save-server-button').click();
  return true;
 },service.url,client.name+' QA server');
 await waitFor(client,function(url,name){
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-address]')?.dataset.address===url);
  const stored=localStorage.getItem('wildblocks.saved-servers.v1')||'';
  return row?.querySelector('[data-check-address]') &&
   row.querySelector('[data-join-address]')?.getAttribute('aria-label')==='Join saved server '+name &&
   row.textContent.includes(name) && stored.includes(url) &&
   !/password|session|token/i.test(stored);
 },5000,service.url,client.name+' QA server');
 // Rename through visible controls, without losing or duplicating the address.
 await call(client,function(url,name){
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-address]')?.dataset.address===url);
  const edit=row.querySelector('[data-edit-address]');
  if(edit?.getAttribute('aria-label')!=='Rename saved server '+name ||
     edit.tabIndex!==0)throw Error('Accessible saved server Rename control missing');
  edit.click();
  if(document.activeElement!==document.querySelector('#saved-server-name') ||
     document.querySelector('#saved-server-name').value!==name)
    throw Error('Rename did not focus existing saved server name');
  document.querySelector('#saved-server-name').value=name+' renamed';
  document.querySelector('#save-server-button').click();
  return true;
 },service.url,client.name+' QA server');
 await waitFor(client,function(url,name){
  const rows=[...document.querySelectorAll('.saved-server-entry')];
  const stored=JSON.parse(localStorage.getItem('wildblocks.saved-servers.v1'));
  const matching=rows.filter(row=>
   row.querySelector('[data-address]')?.dataset.address===url);
  const entries=stored.filter(entry=>entry.address===url);
  return matching.length===1 && entries.length===1 &&
   entries[0].name===name+' renamed' &&
   matching[0].querySelector('[data-join-address]')?.getAttribute('aria-label')==='Join saved server '+name+' renamed';
 },5000,service.url,client.name+' QA server');
 // Remove a second disposable entry without touching the selected game server.
 const offline='http://127.0.0.1:'+client.offlinePort;
 await call(client,function(extra){
  document.querySelector('#server-address').value=extra;
  document.querySelector('#saved-server-name').value='Offline QA server';
  document.querySelector('#save-server-button').click();
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-check-address]')?.dataset.checkAddress===extra);
  if(!row)throw Error('Disposable offline saved server missing');
  row.querySelector('[data-check-address]').click();
  return true;
 },offline);
 // Actual Electron IPC status must report an unreachable localhost endpoint.
 await waitFor(client,function(extra){
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-check-address]')?.dataset.checkAddress===extra);
  return row?.querySelector('.saved-server-status')?.dataset.state==='unreachable' &&
   /cannot reach|unavailable/i.test(row.querySelector('.saved-server-status').textContent) &&
   row.querySelector('[data-check-address]')?.disabled===false;
 },9000,offline);
 await screenshot(client,'00-'+client.name+'-offline-server');
 await call(client,function(extra){
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-remove-address]')?.dataset.removeAddress===extra);
  if(!row)throw Error('Disposable offline saved server missing');
  row.querySelector('[data-remove-address]').click();
  return true;
 },offline);
 await waitFor(client,function(url,extra){
  const stored=JSON.parse(localStorage.getItem('wildblocks.saved-servers.v1'));
  const rows=[...document.querySelectorAll('.saved-server-entry')];
  return stored.filter(entry=>entry.address===url).length===1 &&
   !stored.some(entry=>entry.address===extra) &&
   rows.filter(row=>row.querySelector('[data-address]')?.dataset.address===url).length===1 &&
   !rows.some(row=>row.querySelector('[data-remove-address]')?.dataset.removeAddress===extra);
 },5000,service.url,offline);
 await screenshot(client,'00-'+client.name+'-saved-server');
 await call(client,function(url){
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-address]')?.dataset.address===url);
  row.querySelector('[data-check-address]').click();
  return true;
 },service.url);
 await waitFor(client,function(url){
  const row=[...document.querySelectorAll('.saved-server-entry')].find(
   entry=>entry.querySelector('[data-address]')?.dataset.address===url);
  return row?.querySelector('.saved-server-status')?.dataset.state==='online' &&
   row.querySelector('.saved-server-status').textContent.includes('Survival');
 },9000,service.url);
 try{
  await call(client,function(url,directJoin){
   const row=[...document.querySelectorAll('.saved-server-entry')].find(
    entry=>entry.querySelector('[data-address]')?.dataset.address===url);
   if(directJoin){
    row.querySelector('[data-join-address]').click();
   }else{
    row.querySelector('[data-address]').click();
    if(document.querySelector('#server-address').value!==url)
     throw Error('Saved server selection failed');
    document.querySelector('#connect-button').click();
   }
   return true;
  },service.url,client.name==='NativeBedTwo');
 }catch(error){
  // Navigation can close the original CDP execution context after Join.
  if(!String(error).includes('context')&&!String(error).includes('WebSocket'))throw error;
 }
 await waitFor(client,function(url){
  return location.origin===new URL(url).origin &&
   typeof Object.getOwnPropertyDescriptor(window,'wildblocksState')?.get==='function' &&
   document.querySelector('#login-button')?.disabled===false &&
   document.querySelector('#server-account')?.hidden===false;
 },18000,service.url);
 await call(client,function(username,password){
  document.querySelector('#account-name').value=username;
  document.querySelector('#account-password').value=password;
  document.querySelector('#login-button').click();
  return true;
 },client.name,client.password);
 await waitFor(client,function(username){
  return Boolean(document.querySelector('#server-who')?.textContent.includes(username));
 },15000,client.name);
 // Authentication can complete while the native window is backgrounded.
 // Enter the world explicitly: a synthetic pointer-lock fallback alone may
 // report active without dismissing the welcome overlay or starting gameplay.
 await rpc(client,'Page.bringToFront');
 await call(client,function(){
  const welcome=document.querySelector('#welcome');
  if(welcome&&!welcome.hidden){
   const enter=document.querySelector('#welcome-enter');
   if(!enter||enter.disabled)throw Error('Signed-in Enter World control unavailable');
   enter.click();
  }
  if(!window.wildblocksState?.active)
   document.dispatchEvent(new Event('pointerlockerror'));
  return true;
 });
 await waitFor(client,function(){
  return window.wildblocksState?.active===true &&
   document.querySelector('#welcome')?.hidden===true;
 },7000);
}
async function state(client){
 return call(client,async function(){
  const response=await fetch('/api/state',{credentials:'same-origin'});
  return {status:response.status,state:await response.json(),
   active:window.wildblocksState?.active,position:window.wildblocksState?.position};
 });
}
function fixture(){
 const world=new World('wb006-native-beds',1);
 // Keep the established native bed-binding fixture for the first phase.
 for(let x=25;x<=41;x++)for(let z=25;z<=39;z++)
  for(let y=12;y<=20;y++)world.set(x,y,z,y===12?7:0);
 for(const x of [31,35])assert(world.set(x,13,30,33));
 const users=clients.map((client,i)=>{
  const salt=i?'ffeeddccbbaa00998877665544332211':'11223344556677889900aabbccddeeff';
  const dz=30.5-33.5,dy=13.5-(13.05+1.62),norm=Math.hypot(dy,dz);
  return {name:client.name,salt,hash:scryptSync(client.password,salt,64).toString('hex'),
   inventory:Array(MATERIALS.length).fill(0),bag:{capacity:9,order:[]},
   skills:[0,0,0,0,0],tools:[],
   position:{x:client.bedX+.5,y:13.05,z:33.5},
   direction:{x:0,y:dy/norm,z:dz/norm},
   vitals:{health:20,hunger:20}};
 });
 return {world:world.snapshot(),mode:'survival',survival:{elapsed:60},drops:[],users};
}
try{
 await writeFile(join(dataDir,'server.json'),JSON.stringify(fixture()));
 service=await startServer({dataDir,host:'127.0.0.1',port:0});
 const response=await fetch(service.url+'/api/status');
 assert.equal(response.status,200,'disposable dedicated server must be reachable before client launch');
 console.log('WB-006 QA server ready:',service.url);
 for(const client of clients)launch(client);
 for(const client of clients)await joinClient(client);
 await delay(700);
 for(const client of clients){
  const before=await state(client);
  assert.equal(before.status,200);
  assert.equal(before.state.player.name,client.name);
  assert.equal(before.state.players.length,1,'client must see exactly one peer');
  assert(before.state.players[0].name!==client.name);
  assert.equal(before.state.mode,'survival');
  await rpc(client,'Page.bringToFront');
  // Switching native windows intentionally pauses gameplay on blur. Resume
  // through the existing play action and use the supported keyboard fallback.
  await call(client,function(){
   if(!window.wildblocksState?.active){
    const enter=document.querySelector('#welcome-enter');
    const welcome=document.querySelector('#welcome');
    if(enter&&welcome&&!welcome.hidden)enter.click();
    else document.querySelector('#play').click();
    document.dispatchEvent(new Event('pointerlockerror'));
   }
   return true;
  });
  await waitFor(client,function(){
   return window.wildblocksState?.active===true &&
    document.querySelector('#welcome')?.hidden===true &&
    document.querySelector('#target')?.textContent?.includes('Woven bed');
  },16000);
  await call(client,function(){
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',key:'r',bubbles:true}));
   return true;
  });
  await delay(600);
  const after=await state(client);
  const feedback=await evaluate(client,'return {target:document.querySelector("#target")?.textContent,toast:document.querySelector("#toast")?.textContent,active:window.wildblocksState?.active,facing:window.wildblocksState?.facing};');
  console.log('WB-006 bed interaction:',JSON.stringify({
   account:client.name,bedX:client.bedX,
   beforePosition:before.state.player.position,beforeDirection:before.state.player.direction,
   afterPosition:after.state.player.position,afterDirection:after.state.player.direction,
   checkpoint:after.state.player.vitals.respawnBed,feedback
  }));
  await screenshot(client,'01-'+client.name+'-attempted-bed');
  assert.equal(after.status,200);
  assert.deepEqual(after.state.player.vitals.respawnBed,{x:client.bedX,y:13,z:30});
  assert(after.active,'native gameplay stays active after binding bed');
  await screenshot(client,'01-'+client.name+'-bound-bed');
 }
 // Check actual durable server data across full dedicated server shutdown.
 await Promise.all(clients.map(quit));
 await service.close();service=null;
 let saved=JSON.parse(await readFile(join(dataDir,'server.json'),'utf8'));
 for(const client of clients){
  const account=saved.users.find(u=>u.name===client.name);
  assert.deepEqual(account.vitals.respawnBed,{x:client.bedX,y:13,z:30});
 }
 // Stage the isolated restart at night; real server creatures cause defeat.
 const world=World.restore(saved.world);
 // Expand the arena only after the independent bed checkpoints are saved.
 for(let x=12;x<=53;x++)for(let z=12;z<=53;z++)
  for(let y=12;y<40;y++){
   if(y===13&&z===30&&clients.some(client=>client.bedX===x))continue;
   world.set(x,y,z,y===12?7:0);
  }
 saved.world=world.snapshot();
 const expected=new Map();
 for(const client of clients){
  const account=saved.users.find(u=>u.name===client.name);
  account.position={x:client.bedX+.5,y:13.05,z:38.5};
  account.vitals.health=1;account.vitals.hunger=10;
  expected.set(client.name,{landing:bedLanding(world,account.vitals.respawnBed),
   respawns:account.vitals.respawns??0,inventory:account.inventory});
  assert(expected.get(client.name).landing,'fixture requires safe bed landing');
 }
 saved.survival.elapsed=400;
 await writeFile(join(dataDir,'server.json'),JSON.stringify(saved));
 service=await startServer({dataDir,host:'127.0.0.1',port:0});
 for(const client of clients)launch(client);
 for(const client of clients)await joinClient(client);
 await delay(450);
 for(const client of clients){
  const after=await state(client);
  assert.equal(after.status,200);
  assert.deepEqual(after.state.player.vitals.respawnBed,{x:client.bedX,y:13,z:30});
  assert.equal(after.state.players.length,1);
  await screenshot(client,'02-'+client.name+'-after-server-restart');
 }
 // Electron pauses input on window blur, and only one native window can hold
 // keyboard focus at once. Real server creatures attack active players only.
 // Keep both clients connected but foreground each in turn to verify its
 // own real defeat and graphical respawn; simultaneous attacks are covered by
 // the independent server integration test.
 for(const client of clients){
  const want=expected.get(client.name);
  await rpc(client,'Page.bringToFront');
  await call(client,function(){
   const welcome=document.querySelector('#welcome');
   if(welcome&&!welcome.hidden)document.querySelector('#welcome-enter')?.click();
   if(!window.wildblocksState?.active)
    document.dispatchEvent(new Event('pointerlockerror'));
   return true;
  });
  await waitFor(client,function(){
   return window.wildblocksState?.active===true &&
    document.querySelector('#welcome')?.hidden===true;
  },7000);
  await waitFor(client,async function(want){
   const response=await fetch('/api/state',{credentials:'same-origin'});
   if(!response.ok)return false;
   const {player}=await response.json();
   const local=window.wildblocksState;
   const near=p=>p&&['x','y','z'].every(k=>Math.abs(p[k]-want.landing[k])<.2);
   return player.vitals.respawns>want.respawns && player.vitals.health===20 &&
    near(player.position)&&near(local?.position)&&local.health===20&&local.active;
  },70000,want);
  const after=await state(client);
  assert(after.state.player.vitals.respawns>want.respawns);
  assert.deepEqual(after.state.player.inventory,want.inventory);
  assert.deepEqual(after.state.player.vitals.respawnBed,{x:client.bedX,y:13,z:30});
  await screenshot(client,'03-'+client.name+'-after-defeat');
 }
 console.log(JSON.stringify({ok:true,scenario:'WB-006 two independent native bed checkpoints and graphical respawn',
  clients:clients.map(c=>c.name),screenshots:output,server:'disposable and deleted'}));
}catch(error){
 process.exitCode=1;
 console.error('WB-006 native QA failed:',error.stack||error);
 for(const client of clients)console.error(client.name+' Electron log:',client.log||'(none)');
}finally{
 await Promise.all(clients.map(quit));
 if(service)await service.close();
 await rm(profileRoot,{recursive:true,force:true});
 await rm(dataDir,{recursive:true,force:true});
}
