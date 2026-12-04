#!/usr/bin/env node
// WB-002 optional native acceptance: uses only a fresh, disposable Electron
// profile. Run after npm ci in a real desktop session; no existing saves touched.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {access,mkdir,mkdtemp,rm,writeFile} from 'node:fs/promises';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {constants as fsConstants} from 'node:fs';
import {isAbsolute,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const output=resolve(process.env.WILDBLOCKS_QA_OUTPUT||join(root,'build','qa-native-wb002'));
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const packagedExecutable=process.env.WILDBLOCKS_QA_PACKAGED_EXECUTABLE;
const electron=packagedExecutable||createRequire(import.meta.url)('electron');
if(typeof electron!=='string')throw Error('Install Electron using npm ci before native QA.');
if(packagedExecutable){
 if(!isAbsolute(packagedExecutable))throw Error('Packaged client executable must use an absolute path.');
 await access(packagedExecutable,fsConstants.X_OK);
 console.log('WB-002 testing a packaged client executable using disposable profile:',packagedExecutable);
}
if(!globalThis.WebSocket)throw Error('Node 24 or newer is required.');
const profile=await mkdtemp(join(tmpdir(),'wildblocks-wb002-native-'));
await mkdir(output,{recursive:true});
const port=await new Promise((ok,fail)=>{
 const server=createServer();
 server.on('error',fail);
 server.listen(0,'127.0.0.1',()=>{
  const p=server.address().port;
  server.close(()=>ok(p));
 });
});
let child;
function launch(){
 const runnerFlags=process.env.WILDBLOCKS_QA_NO_SANDBOX==='1'?['--no-sandbox']:[];
 if(process.env.WILDBLOCKS_QA_SOFTWARE_GL==='1')runnerFlags.push(
  '--enable-unsafe-swiftshader','--use-angle=swiftshader','--ignore-gpu-blocklist');
 child=spawn(electron,[...runnerFlags,'--user-data-dir='+profile,'--remote-debugging-port='+port,
  ...(packagedExecutable?[]:[root])],{
  cwd:root,stdio:['ignore','ignore','pipe']
 });
 child.stderr.on('data',chunk=>process.stderr.write(String(chunk).slice(0,500)));
}
async function page(){
 for(let attempt=0;attempt<120;attempt++){
  try{
   const response=await fetch('http://127.0.0.1:'+port+'/json/list');
   const pages=await response.json();
   const p=pages.find(p=>p.type==='page'&&p.url?.startsWith('wildblocks://game/'));
   if(p)return p;
  }catch{}
  if(child&&child.exitCode!==null)throw Error('Electron exited before the game opened.');
  await delay(100);
 }
 throw Error('Electron game did not open a debug page.');
}
async function rpc(method,params={}){
 const p=await page(),ws=new WebSocket(p.webSocketDebuggerUrl);
 await new Promise((ok,fail)=>{
  ws.addEventListener('open',ok,{once:true});
  ws.addEventListener('error',()=>fail(Error('WebSocket failed')),{once:true});
 });
 try{
  return await new Promise((ok,fail)=>{
   const timer=setTimeout(()=>fail(Error('Timed out: '+method)),15000);
   ws.addEventListener('message',message=>{
    const m=JSON.parse(message.data);
    if(m.id!==1)return;
    clearTimeout(timer);
    if(m.error)fail(Error(m.error.message));
    else ok(m.result);
   });
   ws.send(JSON.stringify({id:1,method,params}));
  });
 }finally{ws.close();}
}
async function evaluate(js){
 const result=await rpc('Runtime.evaluate',{
  expression:'(async()=>{'+js+'})()',returnByValue:true,awaitPromise:true
 });
 if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description||result.exceptionDetails.text);
 return result.result.value;
}
const call=fn=>evaluate('return ('+fn.toString()+')()');
async function snap(name){
 const result=await rpc('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
 await writeFile(join(output,name+'.png'),Buffer.from(result.data,'base64'));
}
async function ready(){
 for(let attempt=0;attempt<70;attempt++){
  try{if(await evaluate('return Boolean(window.wildblocksState?.seed&&document.querySelector("#solo-enter"));'))return;}
  catch{}
  await delay(100);
 }
 throw Error('Game UI did not become ready.');
}
async function quit(){
 if(!child)return;
 try{await evaluate('await window.wildblocksDesktop.quit();return true;');}catch{}
 for(let i=0;i<60&&child.exitCode===null;i++)await delay(100);
 if(child.exitCode===null){child.kill('SIGTERM');await delay(300);}
 if(child.exitCode===null)child.kill('SIGKILL');
 child=null;
}
function fixture(){
 return (async()=>{
  const {World}=await import('./world.js');
  const {WorldLibrary}=await import('./world-library.js');
  const library=new WorldLibrary(localStorage);
  if(library.list().length)throw Error('Disposable profile was not empty');
  const world=new World('wb002-native-play',1);
  for(let x=28;x<=38;x++)for(let z=27;z<=38;z++)
   for(let y=12;y<=20;y++)world.set(x,y,z,y===12?7:0);
  world.set(30,12,29,27);world.set(30,13,29,28);
  world.crops.set('30,13,29',{x:30,y:13,z:29,growth:145});
  const inventory=Array.from({length:34},()=>0);inventory[30]=1;
  const saved={...world.snapshot(),mode:'survival',inventory,
   bag:{capacity:9,order:[30]},tools:[],skills:[0,0,0,0,0],
   player:{position:{x:32.5,y:13.05,z:32.5},yaw:-.4,pitch:-.2},
   vitals:{health:19,hunger:14},survival:{elapsed:70},drops:[]};
  const id=library.create('QA Farm',saved);
  const other=library.create('QA Unchanged',{...new World('wb002-other',1).snapshot(),mode:'creative'});
  library.select(id);
  return {id,other};
 })();
}
async function enter(){
 await ready();
 await call(function(){
  document.querySelector('[data-screen=solo]').click();
  document.querySelector('#solo-enter').click();
  return true;
 });
 await delay(300);
 return evaluate('return window.wildblocksState;');
}
function near(actual,expected,message){assert(Math.abs(actual-expected)<0.005,message+': '+actual+' vs '+expected);}
try {
 launch();await ready();
 const created=await call(fixture);
 await evaluate('location.reload();return true;');
 await delay(350);
 const initial=await enter();
 const zoneHud=await evaluate('return document.querySelector("#survival-hud")?.textContent;');
 assert.match(zoneHud,/Reach|Highlands|Wilds|Meadows|Outskirts|Alderwick|Stonehaven|Briar Crossing|Copper Hollow/,
  'Native HUD must show a named town or wilderness zone');
 assert.equal(initial.seed,'wb002-native-play',
  'Client did not load the disposable WB-002 fixture; a published older package may predate this QA contract.');
 assert.equal(initial.inventory[30],1);
 near(initial.hunger,14,'initial hunger');
 assert.equal(initial.crops.length,1);
 assert(initial.crops[0].growth>=145,'crop growth persists in initial world');
 near(initial.facing.yaw,-.4,'original yaw');
 await snap('01-original-world');

 // Exercise real keyboard fallback handling; no test-only mutation of player.
 // Renderer focus and the first animation frame can race on shared CI runners.
 // Retry the real input sequence (not a synthetic position write) only if it
 // did not move, and still fail if actual gameplay cannot move.
 let walked;
 for(let attempt=0;attempt<3;attempt++){
  await rpc('Page.bringToFront');
  await call(async function(){
   if(document.pointerLockElement)document.exitPointerLock();
   await new Promise(r=>setTimeout(r,50));
   dispatchEvent(new Event('pointerlockerror'));
   dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight',bubbles:true}));
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW',key:'w',bubbles:true}));
   return true;
  });
  await delay(650);
  await call(function(){
   dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW',key:'w',bubbles:true}));
   dispatchEvent(new KeyboardEvent('keyup',{code:'ArrowRight',key:'ArrowRight',bubbles:true}));
   return true;
  });
  walked=await evaluate('return window.wildblocksState;');
  if(Math.hypot(walked.position.x-initial.position.x,walked.position.z-initial.position.z)>0.05)break;
  console.warn('WB-002 native input produced no movement on attempt',attempt+1,
   JSON.stringify({active:walked.active,position:walked.position,facing:walked.facing}));
  await delay(250);
 }
 assert(walked.active,'keyboard gameplay must be active');
 assert(Math.hypot(walked.position.x-initial.position.x,walked.position.z-initial.position.z)>0.05,
  'WASD gameplay movement must change player location');
 assert.notEqual(walked.facing.yaw,initial.facing.yaw,'ArrowRight must change yaw');
 await snap('02-after-walking');
 await quit();

 // Real Electron process restart using the same isolated profile.
 launch();
 const reopened=await enter();
 near(reopened.position.x,walked.position.x,'saved X');
 near(reopened.position.z,walked.position.z,'saved Z');
 near(reopened.facing.yaw,walked.facing.yaw,'saved yaw');
 assert.equal(reopened.inventory[30],1);
 assert(Math.abs(reopened.hunger-walked.hunger)<0.05,'saved hunger survived restart');
 assert.equal(reopened.crops.length,1);
 await snap('03-after-full-restart');

 // Eat a food item through the actual Q handler, then restore/undo with UI.
 await call(async function(){
  if(document.pointerLockElement)document.exitPointerLock();
  await new Promise(r=>setTimeout(r,50));
  dispatchEvent(new Event('pointerlockerror'));
  dispatchEvent(new KeyboardEvent('keydown',{code:'KeyQ',key:'q',bubbles:true}));
  return true;
 });
 await delay(100);
 const eaten=await evaluate('return window.wildblocksState;');
 assert.equal(eaten.inventory[30],0,'Q consumed the selected bread');
 assert(eaten.hunger>reopened.hunger,'Q increased hunger');
 await call(function(){
  document.querySelector('#back-to-welcome').click();
  document.querySelector('[data-screen=solo]').click();
  window.confirm=()=>true;
  document.querySelector('#world-restore').click();
  return true;
 });
 const restored=await evaluate('return window.wildblocksState;');
 assert.equal(restored.inventory[30],1);
 assert(Math.abs(restored.hunger-walked.hunger)<0.05,'backup hunger restored');
 await snap('04-after-backup-restore');
 await call(function(){document.querySelector('#world-restore').click();return true;});
 const undone=await evaluate('return window.wildblocksState;');
 assert.equal(undone.inventory[30],0);
 assert(undone.hunger>walked.hunger,'undo restored eaten food state');
 await snap('05-after-undo');
 const other=await evaluate('const {WorldLibrary}=await import("./world-library.js");return new WorldLibrary(localStorage).list().find(w=>w.name==="QA Unchanged")?.seed;');
 assert.equal(other,'wb002-other','second world must remain unchanged');
 console.log(JSON.stringify({ok:true,scenario:'WB-002 native save/restart/undo',
  screenshots:output,secondWorld:other,walked:walked.position}));
}catch(error){
 process.exitCode=1;
 console.error('Native WB-002 acceptance failed:',error.stack||error);
}finally{
 await quit();
 await rm(profile,{recursive:true,force:true});
}
