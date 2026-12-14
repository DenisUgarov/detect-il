import {temporalStatus} from './temporary.js';

export const CITY_SOURCE = 'https://www.tel-aviv.gov.il/Residents/Transportation/Pages/ClosedRoads.aspx';
export const CITY_LAYER = 'https://gisn.tel-aviv.gov.il/ArcGIS/rest/services/WM/IView2WM/MapServer/852';
export const REVIEW_FEED = 'https://raw.githubusercontent.com/DenisUgarov/detect-il/main/alerts/current.json';
export const REFRESH_INTERVAL = 120_000;
const day = 86_400_000;
const cityMaxAge = 12 * 3_600_000;
const cityClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
const sources = {
  police: ['www.gov.il', 't.me'],
  oref: ['www.oref.org.il', 'www.gov.il'],
  idf: ['www.idf.il'],
  mines: ['inmaa.mod.gov.il', 'www.mod.gov.il', 'www.gov.il'],
  parks: ['www.parks.org.il'],
  municipality: ['www.tel-aviv.gov.il', 'www.haifa.muni.il', 'www.jerusalem.muni.il'],
};
const kinds = new Set(['road', 'trail', 'exercise', 'mines', 'access']);
const normalizedText = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

function localDay(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value ?? '');
  if (!match) return NaN;
  const [, dd, mm, yyyy] = match.map(Number);
  const date = new Date(Date.UTC(yyyy, mm - 1, dd));
  return date.getUTCMonth() === mm - 1 && date.getUTCDate() === dd ? date.getTime() : NaN;
}

function localMinutes(value) {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value ?? '');
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
}

function localClock(now) {
  const values = Object.fromEntries(cityClock.formatToParts(now).map(part => [part.type, Number(part.value)]));
  const today = Date.UTC(values.year, values.month - 1, values.day);
  const minute = values.hour * 60 + values.minute;
  return {today, minute, time: today + minute * 60_000 + values.second * 1_000};
}

function cityImport(value) {
  const match = /^(\d{2}\/\d{2}\/\d{4})[ T](\d{2}:\d{2}):([0-5]\d)$/.exec(value ?? '');
  return match ? localDay(match[1]) + localMinutes(match[2]) * 60_000 + Number(match[3]) * 1_000 : NaN;
}

function validPosition(position) {
  return Array.isArray(position) && position.length === 2 &&
    position.every(Number.isFinite) && position[0] >= 34 && position[0] <= 36 &&
    position[1] >= 29 && position[1] <= 34;
}

function validLine(line) {
  return Array.isArray(line) && line.length >= 2 && line.every(validPosition);
}

function validPolygon(polygon) {
  return Array.isArray(polygon) && polygon.length > 0 && polygon.every(ring =>
    validLine(ring) && ring.length >= 4 && ring[0].every((coordinate, i) => coordinate === ring.at(-1)[i]));
}

function publicGeometry(geometry) {
  const {type, coordinates} = geometry ?? {};
  if (type === 'LineString' && validLine(coordinates)) return geometry;
  if (type === 'MultiLineString' && Array.isArray(coordinates) && coordinates.length && coordinates.every(validLine)) return geometry;
  if (type === 'Polygon' && validPolygon(coordinates)) return geometry;
  if (type === 'MultiPolygon' && Array.isArray(coordinates) && coordinates.length && coordinates.every(validPolygon)) return geometry;
  return null;
}

function citySchedule(properties, clock) {
  const first = localDay(properties.date_start);
  const last = localDay(properties.date_end);
  const from = localMinutes(properties.time_start);
  const to = localMinutes(properties.time_end);
  if (!Number.isFinite(first + last + from + to) || first > last || from === to) return 'unknown';
  const {today, minute} = clock;
  if (today > last) return 'expired';
  if (to < from && first === last) return 'unknown';
  if (today === last && minute >= to) return 'expired';
  if (first > today + 7 * day) return 'later';
  const windowToday = today >= first && today <= last && minute >= from && (to < from || minute < to);
  const windowOvernight = to < from && today > first && today <= last && minute < to;
  return (windowToday || windowOvernight) && properties.avodot_ptuhot === 'עבודות פתוחות' ? 'window' : 'scheduled';
}

export function readCityNotices(payload, now = Date.now()) {
  if (payload?.type !== 'FeatureCollection' || payload.exceededTransferLimit || payload.properties?.exceededTransferLimit ||
    !Array.isArray(payload.features) || payload.features.length >= 500) throw new Error('Incomplete municipal response');
  const clock = localClock(now);
  const records = [];
  for (const feature of payload.features) {
    const properties = feature?.properties;
    if (properties?.tzimtzum_netivim !== 'חסימה הרמטית' ||
      !['עבודות פתוחות', 'עבודות עתידיות'].includes(properties.avodot_ptuhot) ||
      !Number.isSafeInteger(properties.OBJECTID)) continue;
    const schedule = citySchedule(properties, clock);
    if (schedule === 'expired' || schedule === 'later') continue;
    const importedAt = cityImport(properties.date_import);
    const age = clock.time - importedAt;
    const status = Number.isFinite(age) && age >= -10 * 60_000 && age <= cityMaxAge ? schedule : 'stale';
    const geometry = ['LineString', 'MultiLineString'].includes(feature.geometry?.type) ? publicGeometry(feature.geometry) : null;
    records.push({
      id: `tel-aviv:${properties.OBJECTID}`,
      source: 'telAviv',
      kind: 'road',
      url: CITY_SOURCE,
      place: normalizedText(properties.t_ktovet, 120),
      reason: normalizedText(properties.mahut_avoda, 200),
      schedule: [properties.date_start, properties.date_end, properties.time_start, properties.time_end].every(value => typeof value === 'string')
        ? `${properties.date_start} – ${properties.date_end} · ${properties.time_start}–${properties.time_end}`
        : '',
      status,
      geometry: status === 'window' || status === 'scheduled' ? geometry : null,
    });
  }
  return records;
}

function officialLink(source, value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.port || url.username || url.password || !sources[source]?.includes(url.hostname)) return '';
    if (url.hostname === 't.me' && !/^\/(?:s\/)?(?:atanpolice|israelpoliceforce)\/\d+$/i.test(url.pathname)) return '';
    return url.href;
  } catch {
    return '';
  }
}

function instant(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(value) ? Date.parse(value) : NaN;
}

export function readReviewedNotices(payload, now = Date.now()) {
  if (payload?.schema !== 1 || !Array.isArray(payload.notices) || payload.notices.length > 200) {
    throw new Error('Invalid notices response');
  }
  const records = new Map();
  for (const notice of payload.notices) {
    if (!notice || !Object.hasOwn(sources, notice.source) || !kinds.has(notice.kind) || notice.cancelled === true) continue;
    const url = officialLink(notice.source, notice.url);
    const published = instant(notice.publishedAt);
    const reviewUntil = instant(notice.reviewUntil);
    if (!url || !Number.isFinite(published) || published > now ||
      !(reviewUntil > now && reviewUntil <= published + 7 * day)) continue;
    const endsAt = instant(notice.endsAt);
    if (endsAt <= now) continue;
    const startsAt = instant(notice.startsAt);
    const status = Number.isFinite(startsAt + endsAt) ? temporalStatus(notice, now) : 'unknown';
    const place = normalizedText(notice.place, 120);
    records.set(url, {
      id: url,
      source: notice.source,
      kind: notice.kind,
      url,
      place,
      published,
      status: status === 'active' ? 'window' : status,
      // Only explicit civilian access closures with a timed official geometry appear on the map.
      geometry: ['road', 'trail', 'access'].includes(notice.kind) &&
        notice.geometryBasis === 'official-boundary' && ['active', 'scheduled'].includes(status)
        ? publicGeometry(notice.geometry) : null,
      startsAt: Number.isFinite(startsAt) ? startsAt : null,
      endsAt: Number.isFinite(endsAt) ? endsAt : null,
    });
  }
  return [...records.values()];
}

export const cityQuery = (() => {
  const params = new URLSearchParams({
    where: "tzimtzum_netivim = 'חסימה הרמטית' AND avodot_ptuhot IN ('עבודות פתוחות','עבודות עתידיות')",
    outFields: 'OBJECTID,t_ktovet,mahut_avoda,tzimtzum_netivim,time_start,time_end,date_start,date_end,avodot_ptuhot,date_import',
    outSR: '4326',
    resultRecordCount: '500',
    f: 'geojson',
  });
  return `${CITY_LAYER}/query?${params}`;
})();

// The reviewed feed is curated by hand. When every entry is past its review date the
// app must say the feed is stale instead of showing an empty list that looks like "no closures".
export function reviewedFeedStaleSince(payload, now = Date.now()) {
  if (payload?.schema !== 1 || !Array.isArray(payload.notices)) return null;
  const reviews = payload.notices.map(notice => instant(notice?.reviewUntil)).filter(Number.isFinite);
  if (!reviews.length) return null;
  const latest = Math.max(...reviews);
  return latest <= now ? latest : null;
}
