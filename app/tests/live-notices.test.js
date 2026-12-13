import test from 'node:test';
import assert from 'node:assert/strict';
import {readCityNotices, readReviewedNotices, reviewedFeedStaleSince} from '../src/live-notices.js';

const line = {type:'LineString', coordinates:[[34.8,32.08],[34.81,32.09]]};
const city = (overrides = {}, geometry = line) => ({
  type:'FeatureCollection',
  features:[{geometry,properties:{
    OBJECTID:3,tzimtzum_netivim:'חסימה הרמטית',avodot_ptuhot:'עבודות פתוחות',
    date_start:'28/11/2026',date_end:'29/11/2026',time_start:'22:00',time_end:'05:00',
    date_import:'28/11/2026 19:30:00',...overrides,
  }}],
});
const at = value => Date.parse(value);

test('municipal road segments track Jerusalem time, including overnight and closing boundary', () => {
  const [upcoming] = readCityNotices(city(), at('2026-11-28T21:59:00+02:00'));
  assert.equal(upcoming.status, 'scheduled');
  const [open] = readCityNotices(city(), at('2026-11-29T04:59:00+02:00'));
  assert.equal(open.status, 'window');
  assert.deepEqual(open.geometry, line);
  assert.deepEqual(readCityNotices(city(), at('2026-11-29T05:00:00+02:00')), []);
});

test('stale, ambiguous and unbounded schedules never draw as current closures', () => {
  assert.equal(readCityNotices(city({date_import:'27/11/2026 12:00:00'}), at('2026-11-29T02:00:00+02:00'))[0].geometry, null);
  assert.equal(readCityNotices(city({time_end:'22:00'}), at('2026-11-29T02:00:00+02:00'))[0].status, 'unknown');
  assert.deepEqual(readCityNotices(city({tzimtzum_netivim:'אחר'}), at('2026-11-29T02:00:00+02:00')), []);
  assert.throws(() => readCityNotices({...city(),exceededTransferLimit:true}), /Incomplete/);
});

test('reviewed public boundaries require a period and an official link, and expire or cancel', () => {
  const now = at('2026-11-28T21:00:00Z');
  const base = {
    source:'police',kind:'road',url:'https://t.me/Atanpolice/123',
    publishedAt:'2026-11-28T16:00:00Z',reviewUntil:'2026-11-29T16:00:00Z',
    startsAt:'2026-11-28T20:00:00Z',endsAt:'2026-11-28T22:00:00Z',
    geometryBasis:'official-boundary',geometry:line,
  };
  const read = overrides => readReviewedNotices({schema:1,notices:[{...base,...overrides}]}, now);
  assert.equal(read({})[0].status, 'window');
  assert.deepEqual(read({})[0].geometry, line);
  assert.equal(read({kind:'exercise'})[0].geometry, null);
  assert.equal(read({geometryBasis:'approximate'})[0].geometry, null);
  assert.equal(read({endsAt:null})[0].status, 'unknown');
  assert.equal(read({endsAt:null})[0].geometry, null);
  assert.deepEqual(read({endsAt:'2026-11-28T21:00:00Z'}), []);
  assert.deepEqual(read({cancelled:true}), []);
  assert.deepEqual(read({url:'https://t.me/OtherChannel/123'}), []);
  assert.deepEqual(read({url:'https://www.gov.il.example/closure'}), []);
});

test('A reviewed feed whose entries are all past review is reported as stale',()=>{
 const now=Date.parse('2026-12-13T12:00:00Z');
 const payload={schema:1,notices:[
  {source:'parks',kind:'trail',place:'A',url:'https://www.parks.org.il/a',publishedAt:'2026-11-27T05:49:03Z',reviewUntil:'2026-11-30T05:49:03Z'},
  {source:'parks',kind:'access',place:'B',url:'https://www.parks.org.il/b',publishedAt:'2026-11-23T09:45:27Z',reviewUntil:'2026-11-29T09:45:27Z'}
 ]};
 assert.equal(readReviewedNotices(payload,now).length,0);
 assert.equal(reviewedFeedStaleSince(payload,now),Date.parse('2026-11-30T05:49:03Z'));
 assert.equal(reviewedFeedStaleSince(payload,Date.parse('2026-11-28T00:00:00Z')),null);
 assert.equal(reviewedFeedStaleSince({schema:1,notices:[]},now),null);
});
