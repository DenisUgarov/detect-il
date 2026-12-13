import test from 'node:test';
import assert from 'node:assert/strict';
import {routeDistance,routeDuration,routeGeoJSON} from '../src/route-tracker.js';

test('Route statistics and GeoJSON preserve the local track',()=>{
 const route={name:'Test',startedAt:1000,endedAt:61000,points:[{coords:[34.8,32.1],timestamp:1000},{coords:[34.801,32.101],timestamp:61000}]};
 const distance=routeDistance(route.points);
 assert.ok(distance>100&&distance<200);
 assert.equal(routeDuration(route),60000);
 const geo=routeGeoJSON(route);
 assert.deepEqual(geo.features[0].geometry.coordinates,[[34.8,32.1],[34.801,32.101]]);
 assert.equal(geo.properties.privacy,'Contains precise location data');
});
