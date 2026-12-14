import test from 'node:test';
import assert from 'node:assert/strict';
import {polygon} from '@turf/turf';
import {inspectSquare,legalReferences} from '../src/zone-card.js';
import {demoZones} from '../src/demo.js';
test('Square card reports overlapping reasons with mines first, without a confirmed prohibition',()=>{
 const cell=polygon([[[34.815,32.116],[34.817,32.116],[34.817,32.118],[34.815,32.118],[34.815,32.116]]]);
 const model=inspectSquare(cell,[34.816,32.117],demoZones);
 assert.deepEqual(model.matches.map(z=>z.properties.category),['mines','antiquities']);
 assert.equal(model.inside.length,2);assert.equal(model.confirmed,false);
});
test('Conservative square overhang does not become an exact-point restriction',()=>{
 const cell=polygon([[[34.861,32.081],[34.863,32.081],[34.863,32.083],[34.861,32.083],[34.861,32.081]]]);
 const model=inspectSquare(cell,[34.8625,32.082],demoZones);
 assert.equal(model.matches.length,1);assert.equal(model.inside.length,0);assert.equal(model.confirmed,false);
});
test('Instructions and historical law copies are distinguished from confirmed legal orders',()=>{
 assert.equal(legalReferences.military.kind,'instructions');assert.equal(legalReferences.antiquities.kind,'archive');assert.equal(legalReferences.nature.kind,'archive');
 for(const r of Object.values(legalReferences)){assert.match(r.url,/^https:\/\//);assert.ok(r.note&&r.en);}
 assert.match(legalReferences.mines.url,/knesset\.gov\.il/);
});
