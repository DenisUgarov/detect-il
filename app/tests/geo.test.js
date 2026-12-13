import {test} from 'node:test';
import assert from 'node:assert/strict';
import {demoZones} from '../src/demo.js';
import {evaluatePosition,squaresFor} from '../src/geo.js';
import {booleanIntersects,booleanPointInPolygon,point} from '@turf/turf';
import {prioritize} from '../src/sources.js';
test('Mine warning takes priority over an overlapping archaeological zone',()=>{
 const r=evaluatePosition([34.816,32.117],demoZones,{demo:true});
 assert.equal(r.state,'demo-danger');assert.equal(prioritize(r.matches)[0].properties.category,'mines');assert.equal(r.nearby,false);
 assert.ok(r.matches.some(z=>z.properties.category==='antiquities'));
});
test('GPS uncertainty triggers mine warning even outside its polygon',()=>{
 const r=evaluatePosition([34.81,32.117],demoZones,{demo:true,accuracy:300});
 assert.equal(r.state,'demo-danger');assert.equal(r.nearby,true);
});
test('Synthetic mines cannot become a real GPS danger claim',()=>{
 const r=evaluatePosition([34.816,32.117],demoZones,{demo:false});assert.equal(r.state,'unknown');
});
test('Demo inside and outside have distinct states and never permission',()=>{
 assert.equal(evaluatePosition([34.816,32.11],demoZones,{demo:true}).state,'demo-blocked');
 assert.equal(evaluatePosition([34.796,32.112],demoZones,{demo:true}).state,'demo-unknown');
});
test('Actual location cannot claim permission from demo data',()=>{
 assert.equal(evaluatePosition([34.816,32.11],demoZones).state,'unknown');
 assert.equal(evaluatePosition([34.796,32.112],demoZones).state,'unknown');
});
test('GPS radius detects nearby zone although center is outside',()=>{
 const r=evaluatePosition([34.805,32.11],demoZones,{accuracy:300});
 assert.equal(r.state,'unknown');assert.equal(r.matches[0].properties.id,'a');
});
test('Reject stale, future, invalid coordinates and invalid accuracy',()=>{
 const now=Date.now();
 for(const opts of [{timestamp:now-61000},{timestamp:now+10000},{accuracy:NaN},{accuracy:-1}])assert.equal(evaluatePosition([34.816,32.11],demoZones,{...opts,now}).state,'unknown');
 assert.equal(evaluatePosition([NaN,32],demoZones).state,'unknown');
 assert.equal(evaluatePosition([200,32],demoZones).matches.length,0);
});
test('Every rendered square intersects an original zone; sampled boundary is covered',()=>{
 const grid=squaresFor(demoZones);
 assert.ok(grid.features.length>0);
 for(const cell of grid.features)assert.ok(demoZones.features.some(z=>booleanIntersects(cell,z)));
 for(const z of demoZones.features)for(const c of z.geometry.coordinates[0])assert.ok(grid.features.some(cell=>booleanPointInPolygon(point(c),cell)));
});
