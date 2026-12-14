import test from 'node:test';
import assert from 'node:assert/strict';
import {booleanIntersects,point,booleanPointInPolygon} from '@turf/turf';
import {adaptiveGrid,cellSizeForZoom} from '../src/grid.js';
import {demoZones} from '../src/demo.js';
import {evaluatePosition} from '../src/geo.js';
import {dictionaries,languageNames,directionFor,pendingReview} from '../src/i18n.js';
import {addHybridImagery,hybridLayer,imageryOpacity,readBasemapSettings,saveBasemapSettings} from '../src/basemaps.js';
import {hybridCopy} from '../src/hybrid-copy.js';
test('Grid refines with zoom and stays stable during pan',()=>{
 const a=adaptiveGrid(demoZones,16,[34.814,32.115,34.818,32.118]);
 const b=adaptiveGrid(demoZones,16,[34.815,32.115,34.819,32.118]);
 assert.ok(a.features.length>0);const lookup=new Map(b.features.map(f=>[f.properties.id,f]));
 const common=a.features.filter(f=>lookup.has(f.properties.id));assert.ok(common.length>0);
 for(const f of common)assert.deepEqual(f.geometry,lookup.get(f.properties.id).geometry);
 assert.ok(cellSizeForZoom(18)<cellSizeForZoom(16));
 for(const f of a.features)assert.ok(demoZones.features.some(z=>booleanIntersects(f,z)));
 assert.ok(a.features.some(f=>booleanPointInPolygon(point([34.816,32.117]),f)));
 assert.equal(new Set(a.features.map(f=>f.properties.id)).size,a.features.length);
});
test('Refining or hiding the grid cannot change the legality result',()=>{
 const coords=[34.816,32.117],before=evaluatePosition(coords,demoZones,{demo:true});
 adaptiveGrid({type:'FeatureCollection',features:[]},18,[34.815,32.116,34.817,32.118]);
 assert.deepEqual(evaluatePosition(coords,demoZones,{demo:true}),before);
 assert.equal(evaluatePosition(coords,demoZones,{demo:false}).state,'unknown');
});
test('All 17 languages have complete labels and critical messages',()=>{
 assert.equal(Object.keys(languageNames).length,17);assert.deepEqual(pendingReview,[]);
 for(const code of Object.keys(languageNames))for(const [key,value] of Object.entries(dictionaries.en))assert.ok(typeof dictionaries[code][key]==='string'&&dictionaries[code][key].length,`${code}:${key}`);
 assert.equal(directionFor('he'),'rtl');assert.equal(directionFor('ar'),'rtl');assert.equal(directionFor('yi'),'rtl');assert.equal(directionFor('ru'),'ltr');
});
test('Hybrid imagery draws beneath roads, labels and restrictions and fades near street scale',()=>{
 const layers=[{id:'land',type:'fill'},{id:'road_motorway',type:'line','source-layer':'transportation'},{id:'cities',type:'symbol'},{id:'haifa-line',type:'line'}];
 const paintChanges=[];
 const map={
  getStyle:()=>({layers}),
  addSource(id,source){assert.equal(id,hybridLayer);assert.equal(source.maxzoom,13);},
  addLayer(layer,before){layers.splice(layers.findIndex(item=>item.id===before),0,layer);},
  setPaintProperty(...args){paintChanges.push(args);}
 };
 addHybridImagery(map,65);
 assert.deepEqual(layers.map(layer=>layer.id),['land',hybridLayer,'road_motorway','cities','haifa-line']);
 assert.deepEqual(paintChanges,[['road_motorway','line-color','#f0efeb']]);
 assert.deepEqual(layers[1].paint['raster-opacity'],['interpolate',['linear'],['zoom'],0,.65,13,.65,16,0]);
 assert.equal(layers[1].maxzoom,16);
 assert.equal(imageryOpacity(0)[4],0);
});
test('Basemap preferences keep the detailed default and remember a hybrid with imagery off',()=>{
 const values=new Map();
 const storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 assert.deepEqual(readBasemapSettings(storage),{base:'topo',imagery:65});
 saveBasemapSettings(storage,{base:'hybrid',imagery:0});
 assert.deepEqual(readBasemapSettings(storage),{base:'hybrid',imagery:0});
 saveBasemapSettings(storage,{base:'constructor',imagery:200});
 assert.deepEqual(readBasemapSettings(storage),{base:'topo',imagery:65});
 for(const code of Object.keys(languageNames)){
  assert.ok(hybridCopy(code).name.length);
  assert.ok(hybridCopy(code).opacity.length);
 }
});
