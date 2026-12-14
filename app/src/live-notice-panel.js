import maplibregl from 'maplibre-gl';
import {bbox, pointOnFeature} from '@turf/turf';
import {CITY_SOURCE, REVIEW_FEED, REFRESH_INTERVAL, cityQuery, readCityNotices, readReviewedNotices, reviewedFeedStaleSince} from './live-notices.js';
import {noticeCopy} from './live-notice-copy.js';
import {translator} from './i18n.js';
import {officialCopy} from './official-copy.js';
import {zonePalette} from './zone-palette.js';

const channels = {
  oref: 'https://www.oref.org.il/',
  police: 'https://t.me/s/Atanpolice',
  idf: 'https://www.idf.il/הודעות-דובר-צה-ל/',
  mines: 'https://inmaa.mod.gov.il/Pages/default.aspx',
  parks: 'https://www.parks.org.il/category/newsflash/',
  telAviv: CITY_SOURCE,
};
const dataSource = 'temporary-notices';
const lineId = 'temporary-notice-dashes';
const color = zonePalette.temporary;

function addText(parent, tag, text, className = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function addSource(parent, name, url) {
  const link = addText(parent, 'a', name + ' ↗');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

export function openLiveNoticePanel({language, panel, overlay, inspectOnGovMap}) {
  const copy = noticeCopy(language);
  const t = translator(language);
  const time = new Intl.DateTimeFormat(language, {timeZone:'Asia/Jerusalem', dateStyle:'short', timeStyle:'short'});
  panel(copy.title, `
    <section class="notice-panel">
      <p>${copy.intro}</p>
      <div class="notice-map" hidden></div>
      <p class="notice-legend">${copy.legend}</p>
      <p class="demo-disclosure">${t('unknownText')}</p>
      <p>${copy.coverage}</p>
      <p class="notice-refresh" role="status"></p>
      <div class="notice-results"></div>
      <h4>${copy.sources}</h4><ul class="govmap-guidance"></ul>
    </section>
  `);
  const root = overlay.querySelector('.notice-panel');
  const mapHost = root.querySelector('.notice-map');
  const results = root.querySelector('.notice-results');
  const refresh = root.querySelector('.notice-refresh');
  for (const [key, url] of Object.entries(channels)) {
    addSource(addText(root.querySelector('ul'), 'li', ''), copy.names[key], url);
  }

  let map;
  let mapUnavailable = false;
  let initialBoundsSet = false;
  let request;
  let checkedAt;
  let cityPayload;
  let reviewPayload;
  let mapLoadTimer;
  let selectedId;
  let cards = new Map();
  let data = {type:'FeatureCollection', features:[]};

  function showRecord(id) {
    const card = cards.get(id);
    if (!card) return;
    cards.get(selectedId)?.classList.remove('selected');
    selectedId = id;
    card.classList.add('selected');
    card.scrollIntoView({block:'nearest'});
    card.focus({preventScroll:true});
  }

  function fit(geoJson, maxZoom = 16) {
    if (geoJson.type === 'FeatureCollection' && geoJson.features.length === 0) return;
    const [west, south, east, north] = bbox(geoJson);
    map.fitBounds([[west,south],[east,north]], {padding:30,maxZoom,duration:0});
  }

  function paintMap() {
    if (!map?.getSource(dataSource)) return;
    map.getSource(dataSource).setData(data);
    if (!initialBoundsSet && data.features.length) {
      fit(data, 14);
      initialBoundsSet = true;
    }
  }

  function showMapError() {
    clearTimeout(mapLoadTimer);
    map?.remove();
    map = null;
    mapUnavailable = true;
    mapHost.hidden = true;
    for (const button of results.querySelectorAll('.notice-zoom')) button.hidden = true;
    const message = addText(root, 'p', copy.mapError, 'notice-map-error');
    mapHost.after(message);
  }

  function ensureMap() {
    if (map || mapUnavailable || !data.features.length) return;
    mapHost.hidden = false;
    try {
      if (maplibregl.getRTLTextPluginStatus() === 'unavailable') {
        maplibregl.setRTLTextPlugin(new URL('mapbox-gl-rtl-text.js', document.baseURI).href, true).catch(() => {});
      }
      map = new maplibregl.Map({
        container: mapHost, style:'https://tiles.openfreemap.org/styles/liberty',
        center:[34.79,32.08], zoom:11, dragRotate:false, pitchWithRotate:false, cooperativeGestures:true,
        attributionControl:false,
      });
      map.addControl(new maplibregl.AttributionControl({compact:true}));
      map.addControl(new maplibregl.NavigationControl({showCompass:false}), 'top-right');
      map.once('load', () => {
        clearTimeout(mapLoadTimer);
        map.addSource(dataSource, {type:'geojson', data, attribution:copy.names.telAviv});
        map.addLayer({id:'notice-area',type:'fill',source:dataSource,paint:{'fill-color':color,'fill-opacity':0.13}});
        map.addLayer({id:'notice-underlay',type:'line',source:dataSource,paint:{'line-color':'#fff','line-width':7,'line-opacity':0.92}});
        map.addLayer({id:lineId,type:'line',source:dataSource,paint:{
          'line-color':color,'line-width':4,'line-dasharray':[2,1.4],
          'line-opacity':['case',['==',['get','status'],'scheduled'],0.65,1],
        }});
        map.on('click', ['notice-underlay','notice-area'], event => showRecord(event.features?.[0]?.properties.id));
        map.on('mouseenter', lineId, () => {map.getCanvas().style.cursor='pointer';});
        map.on('mouseleave', lineId, () => {map.getCanvas().style.cursor='';});
        paintMap();
      });
      mapLoadTimer = setTimeout(showMapError, 18_000);
    } catch {
      showMapError();
    }
  }

  function displayRecord(record) {
    const card = addText(results, 'article', '', 'notice-card');
    card.tabIndex = -1;
    card.classList.toggle('selected', selectedId === record.id);
    cards.set(record.id, card);
    addText(card, 'strong', copy.kinds[record.kind]);
    if (record.place) addText(card, 'p', record.place, 'notice-place').dir = 'auto';
    if (record.reason) addText(card, 'p', record.reason).dir = 'auto';
    addText(card, 'p', copy.statuses[record.status] ?? copy.statuses.unknown, 'notice-state');
    if (record.schedule) addText(card, 'p', `${record.schedule} · Asia/Jerusalem`).dir = 'ltr';
    if (record.published) addText(card, 'p', time.format(record.published));
    if (record.startsAt < record.endsAt && record.startsAt) {
      addText(card, 'p', `${time.format(record.startsAt)} – ${time.format(record.endsAt)}`);
    }
    const actions = addText(card, 'div', '', 'notice-actions');
    addSource(actions, copy.names[record.source], record.url);
    if (!record.geometry) return;
    const zoomToRecord = () => {
      if (!map?.getSource(dataSource)) return;
      fit({type:'Feature', geometry:record.geometry, properties:{}});
      mapHost.scrollIntoView({block:'nearest'});
    };
    if (!mapUnavailable) {
      const button = addText(actions, 'button', copy.show, 'notice-zoom');
      button.type = 'button';
      button.onclick = zoomToRecord;
    }
    const official = addText(actions, 'button', officialCopy(language).open.replace(/\s*↗$/, ''), 'notice-official');
    official.type = 'button';
    official.onclick = () => {
      zoomToRecord();
      inspectOnGovMap(pointOnFeature(record.geometry).geometry.coordinates);
    };
  }

  function render() {
    if (!current()) return;
    const notices = [];
    const status = [];
    const now = Date.now();
    if (checkedAt) status.push(`${copy.updated} ${time.format(checkedAt)}`);
    try { if (cityPayload) notices.push(...readCityNotices(cityPayload, now)); else if (checkedAt) status.push(copy.cityError); }
    catch { status.push(copy.cityError); }
    try { if (reviewPayload) notices.push(...readReviewedNotices(reviewPayload, now)); else if (checkedAt) status.push(copy.reviewedError); }
    catch { status.push(copy.reviewedError); }
    const staleSince = reviewPayload ? reviewedFeedStaleSince(reviewPayload, now) : null;
    if (staleSince) status.push(copy.reviewedStale.replace('{date}', time.format(staleSince)));
    refresh.textContent = status.join(' · ') || copy.loading;
    notices.sort((first, second) => Number(second.status === 'window') - Number(first.status === 'window'));
    data = {type:'FeatureCollection', features:notices.filter(record => record.geometry).map(record => ({
      type:'Feature', geometry:record.geometry, properties:{id:record.id,status:record.status},
    }))};
    ensureMap();
    paintMap();
    results.replaceChildren();
    cards = new Map();
    if (!notices.length && checkedAt && status.length < 3) addText(results, 'p', copy.empty);
    for (const record of notices) displayRecord(record);
  }

  const current = () => root.isConnected && !overlay.hidden;
  async function load() {
    if (request || !current() || document.hidden) return;
    request = new AbortController();
    const {signal} = request;
    const timeout = setTimeout(() => request?.abort(), 12_000);
    const read = async url => {
      const response = await fetch(url, {signal,cache:'no-store',credentials:'omit'});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    };
    try {
      const [city, reviewed] = await Promise.allSettled([read(cityQuery), read(REVIEW_FEED)]);
      if (!current()) return;
      cityPayload = city.status === 'fulfilled' ? city.value : null;
      reviewPayload = reviewed.status === 'fulfilled' ? reviewed.value : null;
      checkedAt = Date.now();
      render();
    } finally {
      clearTimeout(timeout);
      request = null;
    }
  }

  const timer = setInterval(load, REFRESH_INTERVAL);
  const statusTimer = setInterval(render, 30_000);
  const observer = new MutationObserver(() => {
    if (current()) return;
    observer.disconnect();
    document.removeEventListener('visibilitychange', load);
    clearInterval(timer);
    clearInterval(statusTimer);
    clearTimeout(mapLoadTimer);
    request?.abort();
    map?.remove();
  });
  observer.observe(overlay, {attributes:true,attributeFilter:['hidden']});
  observer.observe(root.parentElement, {childList:true});
  document.addEventListener('visibilitychange', load);
  render();
  void load();
}
