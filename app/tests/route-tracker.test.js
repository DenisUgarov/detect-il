import test from 'node:test';
import assert from 'node:assert/strict';
import {routeDistance,routeDuration,routeGeoJSON,writeRoutes,saveDraft,readDraft,clearDraft} from '../src/route-tracker.js';

test('Route statistics and GeoJSON preserve the local track',()=>{
 const route={name:'Test',startedAt:1000,endedAt:61000,points:[{coords:[34.8,32.1],timestamp:1000},{coords:[34.801,32.101],timestamp:61000}]};
 const distance=routeDistance(route.points);
 assert.ok(distance>100&&distance<200);
 assert.equal(routeDuration(route),60000);
 const geo=routeGeoJSON(route);
 assert.deepEqual(geo.features[0].geometry.coordinates,[[34.8,32.1],[34.801,32.101]]);
 assert.equal(geo.properties.privacy,'Contains precise location data');
});

function memoryStorage(limit=Infinity){
 const data=new Map();
 return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>{if(String(v).length>limit)throw new Error('QuotaExceededError');data.set(k,String(v))},removeItem:k=>data.delete(k)};
}

test('A full storage does not throw when saving routes',()=>{
 const storage=memoryStorage(10);
 assert.equal(writeRoutes([{name:'Long route',points:[]}],storage),false);
 assert.equal(writeRoutes([],memoryStorage()),true);
});

test('An unfinished recording is kept as a draft and validated on read',()=>{
 const storage=memoryStorage();
 assert.equal(readDraft(storage),null);
 const draft={startedAt:1000,points:[{coords:[34.8,32.1],timestamp:1000},{coords:[34.801,32.101],timestamp:4000}]};
 assert.equal(saveDraft(draft,storage),true);
 assert.deepEqual(readDraft(storage),draft);
 saveDraft({startedAt:1000,points:[{coords:[34.8,32.1]}]},storage);
 assert.equal(readDraft(storage),null,'one point is not a route');
 saveDraft({startedAt:1000,points:[{coords:['x',1]},{coords:[1,2]}]},storage);
 assert.equal(readDraft(storage),null,'invalid coordinates are rejected');
 clearDraft(storage);
 assert.equal(readDraft(storage),null);
});
