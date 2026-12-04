import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {mergeEligibility} from '../scripts/ci-automerge.mjs';

const policy=JSON.parse(readFileSync(new URL('../renovate.json',import.meta.url),'utf8'));

test('WB-005 Renovate enables lockfile maintenance and labels major upgrades for review',()=>{
 assert(policy.extends.includes('config:recommended'));
 assert.equal(policy.lockFileMaintenance.enabled,true);
 assert(policy.labels.includes('dependencies'));
 const major=policy.packageRules.filter(rule=>rule.matchUpdateTypes?.includes('major'));
 assert(major.length>0);
 assert(major.every(rule=>rule.addLabels?.includes('requires-manual-review')));
 const relevant=major.some(rule=>rule.matchPackageNames?.includes('electron') &&
   rule.matchPackageNames?.includes('@electron/packager'));
 assert(relevant,'Electron native package major updates require review');
});

test('WB-005 CI auto-merge rejects review-required Renovate major updates even when CI is green',()=>{
 const head='0123456789012345678901234567890123456789';
 const event={repository:{full_name:'drakeg/wildblocks'},workflow_run:{
  name:'Build and release',event:'pull_request',status:'completed',conclusion:'success',
  head_sha:head,head_branch:'renovate/electron-46.x',head_repository:{full_name:'drakeg/wildblocks'}}};
 const pr={number:51,state:'open',draft:false,user:{login:'renovate[bot]'},
  head:{sha:head,ref:'renovate/electron-46.x',repo:{full_name:'drakeg/wildblocks',id:12}},
  base:{ref:'main',sha:'abcdef'},labels:[{name:'requires-manual-review'}]};
 const candidate={number:51,head:{sha:head,repo:{id:12}},base:{sha:'abcdef'}};
 assert.match(mergeEligibility(event,pr,candidate),/Opted out/);
 pr.labels=[{name:'dependencies'}];
 assert.equal(mergeEligibility(event,pr,candidate),null,
  'Ordinary dependency update remains eligible after complete CI');
});
