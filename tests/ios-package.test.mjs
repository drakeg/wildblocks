import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');

test('WB-016 iOS native project preserves identity and web source without transport exceptions',()=>{
 const pkg=JSON.parse(read('package.json'));
 assert.equal(pkg.dependencies['@capacitor/ios'],pkg.dependencies['@capacitor/core']);
 assert.equal(pkg.scripts['mobile:sync:ios'],'cap sync ios');
 assert(existsSync(new URL('ios/App/App.xcodeproj/project.pbxproj',root)));
 assert(existsSync(new URL('ios/App/CapApp-SPM/Package.swift',root)));
 const project=read('ios/App/App.xcodeproj/project.pbxproj');
 assert.match(project,/PRODUCT_BUNDLE_IDENTIFIER = com\.madmallardsolutions\.wildblocks/);
 assert.match(project,/MARKETING_VERSION = 0\.14\.0/);
 const info=read('ios/App/App/Info.plist');
 assert.doesNotMatch(info,/NSAllowsArbitraryLoads/);
 assert.match(info,/Wildblocks/);
});

test('WB-016 iOS simulator artifact is a required merge gate, without app-store signing',()=>{
 const yaml=read('.github/workflows/build-and-release.yml');
 assert.match(yaml,/name: iOS Simulator unsigned test build/);
 assert.match(yaml,/CODE_SIGNING_ALLOWED=NO/);
 assert.match(yaml,/wildblocks-ios-simulator-app/);
 assert.match(read('scripts/ci-automerge.mjs'),/'iOS Simulator unsigned test build'/);
});
