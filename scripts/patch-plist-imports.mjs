// Work around legacy Electron packaging imports while the upstream plist 5
// security fix migrates the module to ESM named exports. Only installed,
// explicitly scoped tool files are touched; no source or release output changes.
import {readFileSync, writeFileSync, readdirSync, statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const installed=JSON.parse(readFileSync(join(root,'node_modules/plist/package.json'),'utf8'));
const wanted=JSON.parse(readFileSync(join(root,'package.json'),'utf8')).overrides?.plist;
if(!/^5\.\d+\.\d+$/.test(installed.version) || installed.version!==wanted)
 throw Error('Unexpected plist major or installed/override mismatch; review packaging compatibility before updating.');
const folders=['@electron/packager/dist','@electron/osx-sign/dist','@electron/universal/dist'];
let patches=0;
for(const folder of folders){
 const path=join(root,'node_modules',folder);
 function visit(dir){
  for(const entry of readdirSync(dir)){
   const filename=join(dir,entry),stat=statSync(filename);
   if(stat.isDirectory()){visit(filename);continue;}
   if(!/\.(?:js|mjs)$/.test(entry))continue;
   const original=readFileSync(filename,'utf8');
   const replacement=original.replaceAll("import plist from 'plist';","import * as plist from 'plist';");
   if(replacement!==original){writeFileSync(filename,replacement);patches++;}
  }
 }
 visit(path);
}
console.log(`Secure plist ESM build compatibility checked (${patches} Electron tool files adjusted).`);
