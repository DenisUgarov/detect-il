import test from 'node:test';
import assert from 'node:assert/strict';
import {temporalStatus,zoneCurrent,temporaryDemo} from '../src/temporary.js';
import {evaluatePosition} from '../src/geo.js';
test('Temporary window has explicit boundaries; invalid or missing end remains unknown',()=>{
 const p={temporary:true,startsAt:'2026-09-15T06:00:00+03:00',endsAt:'2026-09-15T20:00:00+03:00'};
 assert.equal(temporalStatus(p,Date.parse(p.startsAt)-1),'scheduled');assert.equal(temporalStatus(p,Date.parse(p.startsAt)),'active');assert.equal(temporalStatus(p,Date.parse(p.endsAt)),'expired');
 assert.equal(temporalStatus({...p,endsAt:null}),'unknown');assert.equal(temporalStatus({...p,endsAt:p.startsAt}),'unknown');
 assert.equal(zoneCurrent({properties:{...p,endsAt:null}}),true);
});
test('Expiration of a demo closure never grants legal permission',()=>{
 const zone=structuredClone(temporaryDemo);zone.properties.startsAt='2026-09-15T06:00:00+03:00';zone.properties.endsAt='2026-09-15T20:00:00+03:00';const zones={type:'FeatureCollection',features:[zone]},coords=[34.83,32.115];
 assert.equal(evaluatePosition(coords,zones,{demo:true,now:Date.parse(zone.properties.startsAt)}).state,'demo-blocked');
 assert.equal(evaluatePosition(coords,zones,{demo:true,now:Date.parse(zone.properties.endsAt)}).state,'demo-unknown');
 const now=Date.parse(zone.properties.endsAt);assert.equal(evaluatePosition(coords,zones,{demo:false,now,timestamp:now}).state,'unknown');
 assert.equal(temporaryDemo.properties.verified,false);assert.equal(temporaryDemo.properties.orderNumber,null);
});
