import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';

const root=new URL('../',import.meta.url);
const contents=name=>readFileSync(new URL(name,root),'utf8');

test('WB-016 Android wrapper is rooted in the tracked web game and disables mixed content',()=>{
 const pkg=JSON.parse(contents('package.json'));
 const config=JSON.parse(contents('capacitor.config.json'));
 assert.equal(config.appId,'com.madmallardsolutions.wildblocks');
 assert.equal(config.webDir,'dist');
 assert.equal(config.android.allowMixedContent,false);
 assert.equal(pkg.dependencies['@capacitor/android'],pkg.dependencies['@capacitor/core']);
 assert.equal(pkg.devDependencies['@capacitor/cli'],pkg.dependencies['@capacitor/core']);
 assert.match(pkg.overrides.plist,/^5\.\d+\.\d+$/);
 assert.equal(pkg.scripts['mobile:sync'],'cap sync android');
 assert.equal(pkg.scripts.postinstall,'node scripts/patch-plist-imports.mjs');
 assert.match(contents('scripts/patch-plist-imports.mjs'),/import \* as plist from/);
 assert(existsSync(new URL('android/gradlew',root)));
 const manifest=contents('android/app/src/main/AndroidManifest.xml');
 assert.match(manifest,/android:allowBackup="false"/);
 assert.doesNotMatch(manifest,/usesCleartextTraffic="true"/);
 const project=contents('android/app/build.gradle');
 assert.match(project,/versionName "0\.14\.0"/);
});

test('WB-016 native debug APK checks are mandatory before auto-merging',()=>{
 const workflow=contents('.github/workflows/build-and-release.yml');
 const gates=contents('scripts/ci-automerge.mjs');
 assert.match(workflow,/name: Android debug APK \(unsigned test package\)/);
 assert.match(workflow,/assembleDebug/);
 assert.match(workflow,/wildblocks-android-debug-apk/);
 assert.match(gates,/'Android debug APK \(unsigned test package\)'/);
});
