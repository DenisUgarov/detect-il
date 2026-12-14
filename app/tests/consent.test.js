import test from 'node:test';
import assert from 'node:assert/strict';
import {readConsent,recordConsent,TERMS_VERSION,CONSENT_KEY} from '../src/consent.js';
function mockStorage(){const data=new Map();return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};}
test('First launch, malformed and outdated acceptance require terms',()=>{
 const storage=mockStorage();assert.equal(readConsent(storage),null);
 storage.setItem(CONSENT_KEY,'broken');assert.equal(readConsent(storage),null);
 storage.setItem(CONSENT_KEY,JSON.stringify({version:'old',accepted:true,acceptedAt:'2026-09-15T10:00:00Z'}));assert.equal(readConsent(storage),null);
 storage.setItem(CONSENT_KEY,JSON.stringify({version:TERMS_VERSION,accepted:false,acceptedAt:'2026-09-15T10:00:00Z'}));assert.equal(readConsent(storage),null);
});
test('Acceptance records only version, time and language locally',()=>{
 const storage=mockStorage();assert.equal(recordConsent(storage,'ru',new Date('2026-09-15T10:00:00Z')),true);
 const consent=readConsent(storage);assert.equal(consent.version,TERMS_VERSION);assert.equal(consent.acceptedAt,'2026-09-15T10:00:00.000Z');assert.equal(consent.language,'ru');
 assert.deepEqual(Object.keys(consent).sort(),['accepted','acceptedAt','language','version']);
});
test('Unavailable storage does not silently record consent',()=>{
 const storage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
 assert.equal(readConsent(storage),null);assert.equal(recordConsent(storage,'en'),false);assert.equal(readConsent(null),null);
});
