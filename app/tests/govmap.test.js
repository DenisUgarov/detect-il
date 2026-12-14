import test from 'node:test';
import assert from 'node:assert/strict';
import {GOVMAP_LAYERS, govMapUrl, loadSavedPosition, savePosition} from '../src/govmap.js';

const defaultLayerIds = '246737,243555';

test('official GovMap URL enables antiquities, firing areas and aerial background', () => {
  const url = new URL(govMapUrl([34.7818, 32.0853], 9));
  assert.equal(url.origin, 'https://www.govmap.gov.il');
  assert.equal(url.searchParams.get('lay'), defaultLayerIds);
  assert.equal(url.searchParams.get('b'), '1');
  assert.equal(url.searchParams.get('c'), '179556,665855');
  assert.equal(url.searchParams.get('z'), '9');
  assert.equal(url.searchParams.get('in'), '1');
  assert.equal(url.searchParams.get('zb'), '1');
  assert.equal(url.searchParams.get('mk'), '1');
});

test('the official viewer opens the same layer and pins locations across Israel', () => {
  for (const [gps, itm] of [
    [[34.9519,29.5577], '194982,385574'],
    [[35.2137,31.7683], '220333,630626'],
    [[34.973,32.813], '197782,746500'],
  ]) {
    const external = new URL(govMapUrl(gps, 8));
    const embedded = new URL(govMapUrl(gps, 8, {embed:true}));
    assert.equal(embedded.pathname, '/map.html');
    assert.equal(embedded.searchParams.get('c'), itm);
    assert.equal(embedded.searchParams.get('c'), external.searchParams.get('c'));
    assert.equal(embedded.searchParams.get('lay'), defaultLayerIds);
    assert.equal(embedded.searchParams.get('AllowDrag'), '1');
  }
});

test('unavailable or invalid coordinates open a statewide view without a substitute pin', () => {
  for (const coords of [undefined, [0, 0], [NaN, 32]]) {
    const url = new URL(govMapUrl(coords));
    assert.equal(url.searchParams.get('lay'), defaultLayerIds);
    assert.equal(url.searchParams.has('c'), false);
    assert.equal(url.searchParams.has('mk'), false);
  }
});

test('layer selection survives building a recentered embed and omits unknown layers', () => {
  const layers = ['nature', 'shelters', 'LANDMINES', 'shelters'];
  const url = new URL(govMapUrl([34.7818, 32.0853], 9, {embed:true,layers}));
  assert.equal(url.searchParams.get('lay'), `${GOVMAP_LAYERS.nature},${GOVMAP_LAYERS.shelters}`);
  assert.equal(url.searchParams.get('c'), '179556,665855');
  assert.equal(new URL(govMapUrl(undefined, 8, {layers:[]})).searchParams.has('lay'), false);
});

test('last GPS position is kept locally only when coordinates are valid', () => {
  const values = new Map();
  const storage = {getItem:key=>values.get(key) ?? null,setItem:(key,value)=>values.set(key,value)};
  assert.equal(savePosition(storage, [34.8, 32.1]), true);
  assert.deepEqual(loadSavedPosition(storage), [34.8, 32.1]);
  assert.equal(savePosition(storage, [0, 0]), false);
});
