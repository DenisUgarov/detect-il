import test from 'node:test';
import assert from 'node:assert/strict';
import {isNewer} from '../src/version.js';
import {checkAndroidUpdate,latestApkUrl,evaluateUpdate} from '../src/update-channel.js';
test('compares release versions',()=>{assert.equal(isNewer('0.3.1','0.3.0-beta'),true);assert.equal(isNewer('0.3.0','0.3.0-beta'),false);assert.equal(isNewer('0.2.9','0.3.0-beta'),false)});

test('a matching public version file confirms the installed version',()=>{
 assert.deepEqual(evaluateUpdate('0.4.7-beta','{"schema":1,"version":"0.4.7-beta"}'),{status:'upToDate',version:'0.4.7-beta'});
});

test('a stale or unavailable primary feed falls back to the public copy',async()=>{
 for(const primary of [new Error('HTTP 403'),{schema:1,version:'0.4.6-beta'}]){
  const read=async url=>{
   if(url==='main'){
    if(primary instanceof Error)throw primary;
    return primary;
   }
   return {schema:1,version:'0.4.10-beta'};
  };
  const result=await checkAndroidUpdate('0.4.7-beta',['main','backup'],read);
  assert.equal(result.status,'available');
  assert.equal(result.version,'0.4.10-beta');
  assert.match(result.url,/\/releases\/download\/v0\.4\.10\/DetectIsrael\.apk$/);
 }
});

test('unreachable or invalid feeds only offer the official download',async()=>{
 const result=await checkAndroidUpdate('0.4.7-beta',['main','backup'],async url=>{
  if(url==='main')throw new Error('offline');
  return {schema:1,version:'0.4.8-beta"><script>'};
 });
 assert.deepEqual(result,{status:'unavailable',url:latestApkUrl});
});

test('a channel that still matches the installed version cannot hide a newer release',async()=>{
 const versions={release:'0.4.10-beta',raw:'0.4.11-beta'};
 const result=await checkAndroidUpdate('0.4.10-beta',['release','raw'],async channel=>({
  schema:1,version:versions[channel],asset:`DetectIsrael-${versions[channel]}.apk`
 }));
 assert.equal(result.status,'available');
 assert.equal(result.version,'0.4.11-beta');
 assert.match(result.url,/\/v0\.4\.11\/DetectIsrael-0\.4\.11-beta\.apk$/);
});

test('the newest version wins when both feeds advertise different updates',async()=>{
 const result=await checkAndroidUpdate('0.4.9-beta',['0.4.10-beta','0.4.11-beta'],async version=>({schema:1,version}));
 assert.equal(result.version,'0.4.11-beta');
});

test('an invalid asset name cannot redirect the download outside the release',()=>{
 const result=evaluateUpdate('0.4.10-beta',{schema:1,version:'0.4.11-beta',asset:'../../other.apk'});
 assert.match(result.url,/\/v0\.4\.11\/DetectIsrael\.apk$/);
});
