import maplibregl from 'maplibre-gl';
import {createIcons, Radar, Map, LocateFixed, ShieldCheck, Signal, Wifi, BatteryFull, Layers2, Plus, Minus, SquareDashed, Files, Shield, X, CircleHelp, TriangleAlert, ChevronRight, Route, Play, Square, Share2, Trash2, FolderClock} from 'lucide';
import {Capacitor} from '@capacitor/core';
import {Geolocation} from '@capacitor/geolocation';
import {circle} from '@turf/turf';
import {demoZones} from './demo.js';
import {evaluatePosition} from './geo.js';
import {sources,categories,prioritize} from './sources.js';
import {installMapOptions} from './options.js';
import {installRouteTracker} from './route-tracker.js';
import {installUpdateManager} from './update-manager.js';
import {DEFAULT_GOVMAP_LAYERS, govMapUrl, loadSavedPosition, savePosition} from './govmap.js';
import {govMapSafetyPanel} from './govmap-safety.js';
import {openLiveNoticePanel} from './live-notice-panel.js';
import {noticeCopy} from './live-notice-copy.js';
import {legendSwatch} from './map-legend.js';
import {haifaAntiquities,haifaCenter,haifaCopy} from './haifa-antiquities.js';
import {assessNature,natureCopy} from './osm-nature.js';
import {officialCopy,govMapViewerCopy,backupMapNote} from './official-copy.js';
import {translator} from './i18n.js';
import './style.css';
import './native.css';
import './polish.css';
import './vivid.css';
import './responsive.css';
import './govmap.css';
import './live-notices.css';

const isNative=Capacitor.isNativePlatform();
const params=new URLSearchParams(location.search);
const developmentMap=!isNative&&['127.0.0.1','localhost'].includes(location.hostname)&&params.get('dev-map')==='1';

// Bundle the RTL shaper with the app so Hebrew and Arabic labels never depend
// on a remote script and keep their logical letter order in mixed labels.
try{
 if(developmentMap&&maplibregl.getRTLTextPluginStatus()!=='loaded'){
  await maplibregl.setRTLTextPlugin(new URL('mapbox-gl-rtl-text.js',document.baseURI).href,false);
 }
}catch(error){console.warn('RTL label shaper could not be loaded',error)}

const icons={Radar,Map,LocateFixed,ShieldCheck,Signal,Wifi,BatteryFull,Layers2,Plus,Minus,SquareDashed,Files,Shield,X,CircleHelp,TriangleAlert,ChevronRight,Route,Play,Square,Share2,Trash2,FolderClock};
const icon = name=>`<i data-lucide="${name}" aria-hidden="true"></i>`;
document.body.classList.toggle('development-map',developmentMap);
document.querySelector('#app').innerHTML = `
<main class="workspace">
 <header class="top"><div class="brand"><span class="logo">${icon('radar')}</span><div>Detect Israel<div class="small">Карта для осознанного поиска</div></div></div><div class="edition" aria-label="Дизайн платформы"><button class="active" id="ios" aria-pressed="true">iOS</button><button id="android" aria-pressed="false">Android</button></div></header>
 <div class="layout"><section class="intro"><div class="eyebrow">EXPLORE WITH CARE</div><h1>Любимое хобби.<br>Понятные границы.</h1><p>Откройте карту, проверьте место и узнайте, какие ограничения требуют внимания перед поиском.</p><div class="features"><span>${icon('map')} Цветные зоны</span><span>${icon('locate-fixed')} Проверка GPS</span><span>${icon('shield-check')} Без аккаунта</span></div><div class="scenarios"><p>Проверьте сценарии в прототипе</p><div class="scenario-buttons"><button id="sample-inside">Внутри квадрата</button><button id="sample-outside">Вне квадратов</button><button id="sample-gps">Погрешность GPS</button></div></div><p class="note">Настоящая карта, учебные ограничения. Цветные квадраты показывают учебные сценарии.</p></section>
 <section class="phone" aria-label="Экран приложения"><div class="statusbar"><span>9:41</span><div class="status-icons">${icon('signal')}${icon('wifi')}${icon('battery-full')}</div></div><header class="app-head"><div><h2>Карта поиска</h2><p>Израиль · проверка места</p></div><button class="iconbutton" id="layers" aria-label="Слои карты">${icon('layers-2')}</button></header>
 <div class="map-wrap"><div id="map" aria-label="Интерактивная карта Израиля"></div><div class="map-mode-switch" role="group" aria-label="Режим карты"><button id="mode-official" class="active" aria-pressed="true">Древности</button><button id="mode-route" aria-pressed="false">Маршрут</button></div><a class="govmap-launch" id="open-govmap" href="https://www.govmap.gov.il/?lay=246737" target="_blank" rel="noopener">Открыть официальные границы в GovMap ↗</a><div class="map-badge">Хайфа · местный слой</div><div class="map-buttons"><button class="iconbutton" id="zoom-in" aria-label="Приблизить">${icon('plus')}</button><button class="iconbutton" id="zoom-out" aria-label="Отдалить">${icon('minus')}</button><button class="iconbutton" id="locate" aria-label="Моё местоположение">${icon('locate-fixed')}</button></div><div class="legend"><b></b> Коричневый контур · древности</div><div class="map-error" hidden>Карта недоступна. Проверьте подключение. Результат не подтверждает разрешение.</div></div>
 <section class="sheet"><div class="handle"></div><div class="location-title"><span id="location-label">Выбранная точка</span><span id="coordinates">32.1100, 34.8160</span></div><div class="result blocked" aria-live="polite"><span class="result-icon" id="result-icon">${icon('square-dashed')}</span><div><h3 id="result-title">Учебная зона</h3><p id="result-text">Внутри демонстрационной территории. В рабочей версии здесь будет причина ограничения и официальный источник.</p></div></div><button class="gps" id="gps">${icon('locate-fixed')} Проверить моё место</button><div class="privacy-line">Геолокация только по нажатию · без истории перемещений</div><div class="toast" id="toast" role="status" hidden></div></section>
 <nav class="bottom-nav" aria-label="Навигация"><button class="active" id="nav-map">${icon('map')}Карта</button><button id="nav-sources">${icon('files')}Источники</button><button id="nav-privacy">${icon('shield')}Приватность</button></nav>
 <section class="overlay" id="overlay" hidden aria-label="Подробности"><header><h3 id="overlay-title"></h3><button class="iconbutton" id="close-overlay" aria-label="Закрыть">${icon('x')}</button></header><div id="overlay-body"></div></section></section></div>
 <footer class="footer"><span>Тестовая версия 0.4 · iOS и Android</span><span>Официальный слой древностей · <a href="https://www.govmap.gov.il/?lay=246737" target="_blank" rel="noopener">Открыть GovMap ↗</a></span></footer>
</main>`;
createIcons({icons});
if(isNative||params.get('app')==='1') document.body.classList.add('native-app');
const $ = s=>document.querySelector(s);
const govMapViewer=document.createElement('section');
govMapViewer.className='govmap-viewer';
govMapViewer.hidden=true;
govMapViewer.setAttribute('aria-label','GovMap');
govMapViewer.innerHTML=`
 <header>
  <div><a id="govmap-external" target="_blank" rel="noopener noreferrer">GovMap ↗</a><span id="govmap-display-note"></span></div>
  <button type="button" class="iconbutton" id="govmap-layers" aria-controls="overlay">${icon('layers-2')}</button>
  ${developmentMap?'<button type="button" class="govmap-switch-back" id="close-govmap">Detect Israel</button>':''}
 </header>
 <div class="govmap-map">
  <div id="govmap-frame-host"></div>
  <div class="govmap-position-control">
   <button type="button" class="iconbutton" id="govmap-locate">${icon('locate-fixed')}</button>
   <span class="govmap-position-message" dir="auto" role="status" hidden></span>
  </div>
 </div>`;
$('.map-wrap').append(govMapViewer);
createIcons({icons});
let localeRender=()=>{};
const savedPosition=loadSavedPosition(localStorage);
const map=developmentMap?new maplibregl.Map({container:'map',style:'https://tiles.openfreemap.org/styles/liberty',center:savedPosition??haifaCenter,zoom:12,pitch:0,bearing:0,attributionControl:false,cooperativeGestures:true}):null;
if(map){
 map.addControl(new maplibregl.AttributionControl({compact:true}),'bottom-right');
 map.addControl(new maplibregl.ScaleControl({maxWidth:70}),'bottom-left');
 map.dragRotate.disable();map.touchZoomRotate.disableRotation();
 new ResizeObserver(()=>map.resize()).observe($('.map-wrap'));
}
const markerEl = document.createElement('div'); markerEl.className='marker';
const marker=map?new maplibregl.Marker({element:markerEl}).setLngLat(savedPosition??haifaCenter).addTo(map):null;
const empty={type:'FeatureCollection',features:[]};
let chosen=savedPosition??haifaCenter,demo=false,accuracy=0,hasPosition=false;
let mapMode='official';
let govMapLayers=DEFAULT_GOVMAP_LAYERS;
let govMapView;
const visible={antiquities:true,military:true,nature:true,mines:true};
let lastResult=evaluatePosition(chosen,empty,{demo:false});
if(!isNative&&params.get('app')==='1'){
 const toolbar=document.createElement('aside');toolbar.className='preview-toolbar';toolbar.setAttribute('aria-label','Внешний предпросмотр');
 toolbar.innerHTML=`<span>Предпросмотр</span><div><button id="preview-ios" aria-pressed="true">iOS</button><button id="preview-android" aria-pressed="false">Android</button></div><label for="preview-scene"><span class="sr-only">Режим данных</span><select id="preview-scene"><option value="live">Обычный режим</option><option value="regular">Древности · демо</option><option value="mines">Мины · демо</option><option value="near">Рядом с зоной · демо</option><option value="outside">Вне зон · демо</option></select></label>`;
 if(!developmentMap)toolbar.querySelector('label').remove();
 document.body.prepend(toolbar);
}
const detailsButton=document.createElement('button');detailsButton.className='details-button';detailsButton.id='details';detailsButton.innerHTML=`Причины и источники ${icon('chevron-right')}`;
$('.result').after(detailsButton);
const risk=document.createElement('button');risk.className='risk-note';risk.id='safety';risk.innerHTML=`${icon('triangle-alert')}<span>Мины и боеприпасы<br><small>Безопасность территории не подтверждена</small></span>${icon('chevron-right')}`;
$('#gps').before(risk);createIcons({icons});
const noticeButton=document.createElement('button');
noticeButton.type='button';
noticeButton.className='notice-button';
noticeButton.innerHTML=`<span><strong></strong><small></small></span>${icon('chevron-right')}`;
noticeButton.setAttribute('aria-controls','overlay');
$('.sheet .handle').after(noticeButton);
noticeButton.onclick=()=>openLiveNoticePanel({
 language:$('.phone').lang||'ru',
 panel,
 overlay:$('#overlay'),
 inspectOnGovMap:coords=>{
  showGovMap({coords,zoom:9});
  const sideBySide=document.body.classList.contains('native-app')&&matchMedia('(min-width:700px)').matches;
  if(!sideBySide)$('#overlay').hidden=true;
  $('#govmap-external').focus({preventScroll:true});
  govMapViewer.scrollIntoView({block:'nearest'});
 }
});
function drawAccuracy(){map?.getSource('accuracy')?.setData(accuracy>0?circle(chosen,accuracy/1000,{steps:64,units:'kilometers'}):empty);}

function refreshOfficialMap(coords=hasPosition?chosen:undefined,zoom=(map?.getZoom()??12)-6){
 $('#open-govmap').href=govMapUrl(coords,zoom,{layers:govMapLayers});
}

function showGovMap({coords,zoom=(map?.getZoom()??12)-6,focus=false}={}){
 govMapView={coords,zoom};
 const frame=document.createElement('iframe');
 frame.title='GovMap';
 frame.referrerPolicy='no-referrer';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin');
 frame.setAttribute('allow',"geolocation 'none'; camera 'none'; microphone 'none'");
 frame.src=govMapUrl(coords,zoom,{embed:true,layers:govMapLayers});
 $('#govmap-external').href=govMapUrl(coords,zoom,{layers:govMapLayers});
 $('#govmap-frame-host').replaceChildren(frame);
 govMapViewer.hidden=false;
 for(const item of govMapViewer.parentElement.children)if(item!==govMapViewer)item.inert=true;
 applyOfficialUi();
 if(focus)$('#close-govmap')?.focus();
}
function closeGovMap({restoreFocus=false}={}){
 if(govMapViewer.hidden)return;
 govMapViewer.hidden=true;
 $('#govmap-frame-host').replaceChildren();
 for(const item of govMapViewer.parentElement.children)if(item!==govMapViewer)item.inert=false;
 applyOfficialUi();
 if(restoreFocus)$('#open-govmap').focus();
}
$('#open-govmap').addEventListener('click',event=>{
 event.preventDefault();
 showGovMap({coords:demo?undefined:chosen,focus:true});
});
if(developmentMap){
 $('#close-govmap').onclick=()=>closeGovMap({restoreFocus:true});
 govMapViewer.addEventListener('keydown',event=>{if(event.key==='Escape')closeGovMap({restoreFocus:true});});
 map.on('zoomend',()=>refreshOfficialMap());
}

$('#govmap-layers').onclick=()=>{
 const language=$('.phone').lang||'ru';
 const t=translator(language);
 panel(t('layers'),govMapSafetyPanel(language,t,govMapLayers));
 $('#govmap-layer-form').onsubmit=event=>{
  event.preventDefault();
  const nextLayers=new FormData(event.currentTarget).getAll('layers');
  if(nextLayers.join(',')!==govMapLayers.join(',')){
   govMapLayers=nextLayers;
   showGovMap(govMapView);
   refreshOfficialMap();
  }
  $('#overlay').hidden=true;
  $('#govmap-layers').focus();
 };
};

function applyOfficialUi(){
 const language=$('.phone').lang||'ru';
 const copy=officialCopy(language);
 const t=translator(language);
 const local=haifaCopy(language);
 const nature=natureCopy(language);
 const notices=noticeCopy(language);
 noticeButton.querySelector('strong').textContent=notices.title;
 noticeButton.querySelector('small').textContent=notices.legend;
 $('#mode-official').textContent=copy.official;
 $('#mode-route').textContent=copy.route;
 const footer=$('.footer span:last-child');
 if(footer)footer.childNodes[0].textContent=nature.badge+' · ';
 $('#open-govmap').textContent=backupMapNote(language);
 $('#close-govmap')?.setAttribute('aria-label',`${t('map')} Detect Israel`);
 $('#govmap-display-note').textContent=govMapViewerCopy(language);
 $('#govmap-external').setAttribute('aria-label',copy.open);
 $('#govmap-layers').setAttribute('aria-label',t('layers'));
 $('#govmap-layers').title=t('layers');
 $('#govmap-locate').setAttribute('aria-label',t('position'));
 $('#govmap-locate').title=t('position');
 $('.legend').classList.toggle('local-antiquities',!demo);
 if(demo)return;
 $('.map-badge').textContent=nature.badge;
 $('.legend').innerHTML=`<span>${legendSwatch('antiquities','mini')} ${local.legend}</span><span>${legendSwatch('nature','mini')} ${nature.legend}</span>`;
 $('.legend').title=nature.hint;
 $('.legend').setAttribute('aria-label',`${local.legend}. ${nature.legend}.`);
 const match=lastResult.matches.length>0;
 if(!$('#toast').hidden)return;
 $('#result-title').textContent=match?(lastResult.localInside?local.inside:local.near):lastResult.nature?nature[lastResult.nature]:local.unknown;
 $('#result-text').textContent=lastResult.nature?nature.hint:govMapViewer.hidden?local.note:t('unknownText');

 $('#result-icon').innerHTML=icon('square-dashed');
 $('.result').classList.toggle('blocked',match);
 $('.result').classList.toggle('nature-result',!match&&Boolean(lastResult.nature));
 createIcons({icons});
}

function setMapMode(mode){
 if(!map)return;
 if(mapMode!==mode)closeGovMap();
 mapMode=mode==='route'?'route':'official';
 document.body.classList.toggle('govmap-mode',mapMode==='official');
 for(const [id,value] of [['mode-official','official'],['mode-route','route']]){
  const button=$('#'+id),active=value===mapMode;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));
 }
 if(mapMode==='official'){refreshOfficialMap();if(accuracy>0)map.flyTo({center:chosen,zoom:Math.max(map.getZoom(),15),speed:1.2,essential:false});applyOfficialUi();}else{map.resize();localeRender();}
}
if(map){
 const mapTimer=setTimeout(()=>{$('.map-error').hidden=false},18000);
 map.on('idle',()=>{clearTimeout(mapTimer);$('.map-error').hidden=true});
 map.on('error',()=>{if(!map.isStyleLoaded())$('.map-error').hidden=false});
}

function select(coords, opts={}){
 chosen=coords; demo=opts.demo??false; accuracy=opts.accuracy??0;hasPosition=true;
 $('.map-wrap').classList.toggle('zone-demo',demo);
 marker?.setLngLat(coords).addTo(map); drawAccuracy();
 const dataset=demo?demoZones:opts.simulated?empty:haifaAntiquities;
 const res=evaluatePosition(coords,dataset,{demo,accuracy,timestamp:opts.timestamp});
 if(!demo&&res.matches.length){
  const candidates={type:'FeatureCollection',features:res.matches};
  res.localInside=evaluatePosition(coords,candidates).matches.length>0;
 }
 if(!demo&&!opts.simulated)res.nature=assessNature(coords,{accuracy,timestamp:opts.timestamp});
 lastResult=res;
 $('.result').classList.remove('nature-result');
 $('#toast').hidden=true;
 refreshOfficialMap();
 window.dispatchEvent(new CustomEvent('detect-data-mode-change'));
 $('#coordinates').textContent=`${coords[1].toFixed(4)}, ${coords[0].toFixed(4)}`;
 $('#location-label').textContent=opts.simulated?`Сценарий GPS · ±${Math.ceil(accuracy)} м`:demo?'Выбранная точка · демо':`Моё место · точность ±${Math.ceil(accuracy)} м`;
 $('.result').classList.toggle('blocked',['demo-blocked','demo-danger'].includes(res.state));
 $('.result').classList.toggle('danger',res.state==='demo-danger');
 $('#result-title').textContent=res.state==='demo-danger'?'Опасность взрыва · демо':res.state==='demo-blocked'?'Нужна проверка разрешений':demo?'Ограничения не подтверждены':'Законность не подтверждена';
 $('#result-text').textContent=res.state==='demo-danger'?(res.nearby?'Погрешность позиции пересекает учебную опасную зону. Это демонстрация, а не сведения о реальных минах.':'Учебный сценарий мин и боеприпасов. Не обозначает реальное минное поле в этом месте.'):demo?(res.matches.length?`Учебная территория: ${res.matches.map(z=>categories[z.properties.category].label.toLowerCase()).join(', ')}. Посмотрите причины и источники.`:'Вне учебных зон. Отсутствие отметки не подтверждает законность поиска или безопасность.'):res.reason;
 $('#result-icon').innerHTML=icon(res.state==='demo-danger'?'triangle-alert':res.state==='demo-blocked'?'square-dashed':'circle-help'); createIcons({icons});
 $('#toast').hidden=true;
 localeRender();
 if(opts.persist)savePosition(localStorage,coords);
 applyOfficialUi();
 if(opts.fly)map?.flyTo({center:coords,zoom:opts.zoom??13,speed:1.2,essential:false});
}
map?.on('click',e=>select([e.lngLat.lng,e.lngLat.lat],{demo}));
if(map){
$('#sample-inside').onclick=()=>{setMapMode('route');select([34.816,32.11],{demo:true,fly:true})};
$('#sample-outside').onclick=()=>{setMapMode('route');select([34.796,32.112],{demo:true,fly:true})};
$('#sample-gps').onclick=()=>{setMapMode('route');select([34.805,32.11],{demo:false,simulated:true,accuracy:300,fly:true})};
$('#zoom-in').onclick=()=>map.zoomIn();$('#zoom-out').onclick=()=>map.zoomOut();
$('#mode-official').onclick=()=>setMapMode('official');
$('#mode-route').onclick=()=>setMapMode('route');
}
const gpsButtons=[$('#gps'),$('#locate'),$('#govmap-locate')];
const govMapPositionMessage=$('.govmap-position-message');
function showMapPositionMessage(message=''){
 govMapPositionMessage.textContent=message;
 govMapPositionMessage.hidden=!message;
}
async function gps(){
 if(gpsButtons[0].disabled)return;
 const recenterGovMap=!govMapViewer.hidden;
 for(const button of gpsButtons){button.disabled=true;button.setAttribute('aria-busy','true');}
 if(recenterGovMap)showMapPositionMessage(translator($('.phone').lang)('loading'));
 try{
  if(Capacitor.isNativePlatform()) {
   const status=await Geolocation.checkPermissions();
   if(status.location!=='granted') await Geolocation.requestPermissions({permissions:['location']});
  }
  const position=await Geolocation.getCurrentPosition({enableHighAccuracy:true,timeout:15000,maximumAge:0});
  const coords=[position.coords.longitude,position.coords.latitude];
  const zoom=position.coords.accuracy<100?16:14;
  select(coords,{demo:false,accuracy:position.coords.accuracy,timestamp:position.timestamp,fly:true,persist:true,zoom});
  if(recenterGovMap&&!govMapViewer.hidden)showGovMap({coords,zoom:zoom-6});
  showMapPositionMessage();
 }catch(error){
  accuracy=0;hasPosition=false;marker?.remove();drawAccuracy();
  demo=false;lastResult={state:'unknown',matches:[]};$('.result').classList.remove('danger','nature-result');
  $('#result-title').textContent='Место не определено';$('.result').classList.remove('blocked');
  $('#result-text').textContent='Разрешите геолокацию при использовании приложения или выберите точку на карте. Отказ не мешает просмотру карты.';
  $('#location-label').textContent='Нет актуальной позиции GPS';
  $('#toast').hidden=false;$('#toast').textContent=error.code===1||error.code==='OS-PLUG-GLOC-0003'?'Доступ к геолокации отклонён.':'Не удалось получить GPS. Проверьте геолокацию и попробуйте снова.';
  localeRender({gpsError:true});
  if(recenterGovMap&&!govMapViewer.hidden)showMapPositionMessage(translator($('.phone').lang)('gpsError'));
 }finally{
  for(const button of gpsButtons){button.disabled=false;button.removeAttribute('aria-busy');}
 }
}
for(const button of gpsButtons)button.addEventListener('click',gps);
function platform(p){$('.phone').classList.toggle('android',p==='android');for(const n of ['ios','android']){for(const prefix of ['','preview-']){const el=$('#'+prefix+n);if(el){el.classList.toggle('active',n===p);el.setAttribute('aria-pressed',String(n===p))}}}map?.resize()}
$('#ios').onclick=()=>platform('ios');$('#android').onclick=()=>platform('android');
if(Capacitor.getPlatform()==='android')platform('android');
if($('#preview-ios')){
 $('#preview-ios').onclick=()=>platform('ios');$('#preview-android').onclick=()=>platform('android');
}
if($('#preview-scene')){
 $('#preview-scene').onchange=e=>{
  const scenes={live:()=>select(map.getCenter().toArray(),{demo:false}),regular:()=>select([34.816,32.11],{demo:true,fly:true}),mines:()=>select([34.816,32.117],{demo:true,fly:true}),near:()=>select([34.81,32.117],{demo:true,simulated:true,accuracy:300,fly:true}),outside:()=>select([34.796,32.112],{demo:true,fly:true})};
  closeGovMap();
  scenes[e.target.value]();
  if(e.target.value==='live')showGovMap();
 };
}
if(map)select(chosen);
setMapMode('official');
window.addEventListener('detect-language-change',applyOfficialUi);
function panel(title,body){$('#overlay-title').textContent=title;$('#overlay-body').innerHTML=body;$('#overlay').hidden=false;createIcons({icons});$('#close-overlay').focus()}
$('#close-overlay').onclick=()=>{$('#overlay').hidden=true;$('#nav-map').focus()};
$('#nav-map').onclick=()=>{$('#overlay').hidden=true;};
$('#nav-sources').onclick=()=>panel('Источники данных',`
 <p>Официальные слои пока не подключены. Все красные квадраты в прототипе построены по учебной геометрии.</p>
 <div class="source-row"><b>Рשות העתיקות · Управление древностей</b><span>Нужны объявленные границы и условия лицензии</span><a href="https://www.govmap.gov.il/" target="_blank" rel="noopener">Проверить территорию в GovMap ↗</a></div>
 <div class="source-row"><b>ЦАХАЛ · военные ограничения</b><span>Нужны актуальные зоны и временные закрытия</span><a href="https://www.idf.il/אתרי-יחידות/ענף-תשתיות-ופריסה/מפת-שטחי-אש/" target="_blank" rel="noopener">Официальная информация о зонах стрельб ↗</a></div>
 <div class="source-row"><b>Природные территории</b><span>Нужно проверить правила парков и заповедников</span><a href="https://www.parks.org.il/" target="_blank" rel="noopener">Управление природы и парков ↗</a></div>
 <h4>Почему нет зелёного «разрешено»?</h4><p>Карта ограничений не подтверждает право на вход, копание или поиск древностей. Отсутствие зоны не равно разрешению. В рабочей версии каждой территории нужны источник, дата обновления и основание ограничения.</p>`);
$('#nav-privacy').onclick=()=>panel('Приватность',`<h4>Местоположение и маршруты</h4><p>GPS запрашивается по кнопке или при явном запуске записи. Маршрут записывается только пока приложение открыто и запись активна. Координаты маршрутов хранятся локально на этом устройстве.</p><h4>Обмен только по вашей команде</h4><p>Кнопка «Поделиться» открывает системное меню телефона. Приложение не читает контакты и не узнаёт, кому вы отправили маршрут. Получатель увидит точные координаты, поэтому выбирайте адресата внимательно.</p><h4>Без лишнего доступа</h4><p>Контакты, фотографии, камера, микрофон и Bluetooth не требуются. При отказе в геолокации карту можно просматривать и выбирать точки вручную.</p><h4>Что получает поставщик карты</h4><p>Карты загружаются из OpenFreeMap через интернет. Поставщик видит IP-адрес и запрошенные фрагменты карты; область просмотра может раскрывать приблизительное местоположение.</p><a href="https://openfreemap.org/privacy/" target="_blank" rel="noopener">Политика сервиса карт ↗</a>`);
window.addEventListener('keydown',e=>{if(e.key==='Escape')$('#overlay').hidden=true});
const safetyBody=`<div class="safety-heading">${icon('triangle-alert')} Мины и неразорвавшиеся боеприпасы</div><p>Отсутствие красного квадрата не означает, что земля безопасна. Полное актуальное покрытие опасных территорий не подключено.</p><h4>Официальные рекомендации РЛФМ</h4><ul class="safety-list"><li>Не пересекайте ограждения со знаками минной опасности. В таких районах придерживайтесь обозначенных маршрутов.</li><li>Не трогайте, не раскапывайте и не пытайтесь опознать подозрительный предмет.</li><li>Если уже оказались на территории, подозреваемой в минировании, остановитесь на месте и вызовите полицию. Не пытайтесь самостоятельно искать выход.</li></ul><a class="emergency" href="tel:100">Полиция Израиля · 100</a><p class="source-caption">Приложение не обнаруживает мины, не проверяет грунт и не строит безопасный маршрут.</p><a href="https://inmaa.mod.gov.il/Map/Pages/GeneralInfo.aspx" target="_blank" rel="noopener">РЛФМ: информация и предупреждения ↗</a>`;
$('#safety').onclick=()=>panel('Безопасность',safetyBody);
$('#details').onclick=()=>{
 const items=demo?prioritize(lastResult.matches):[];
 panel('Причины и источники',`<p class="demo-disclosure">${demo?'Учебная геометрия. Эти причины показывают интерфейс и не подтверждают ограничение в выбранном месте.':'Официальные границы не подключены. Достоверная проверка места пока невозможна.'}</p>${items.map(z=>{const c=categories[z.properties.category];const s=sources.find(s=>s.id===c.source);return `<article class="reason-item ${z.properties.category==='mines'?'hazard':''}"><span>${c.type} · демо</span><h4>${c.label}</h4><p>${c.reason}</p><dl><dt>Границы</dt><dd>Выдуманная учебная зона</dd><dt>Документ для этой зоны</dt><dd>Отсутствует</dd><dt>Источник справки</dt><dd>${s.title}</dd></dl><a href="${s.url}" target="_blank" rel="noopener">Официальная справка ↗</a></article>`}).join('')||'<p>Подтверждённых ограничений для этой точки нет в данных прототипа. Это не является разрешением на поиск.</p>'}<h4>Безопасность проверяется отдельно</h4><p>Нет отметки ≠ нет мин или боеприпасов. Геолокация и карта не заменяют официальные сведения и предупреждения на месте.</p><button class="details-button" id="details-safety">Правила при минной опасности ${icon('chevron-right')}</button>`);
 $('#details-safety').onclick=()=>panel('Безопасность',safetyBody);
};
$('#nav-sources').onclick=()=>panel('Источники данных',`<p>Проверены официальные страницы и рекомендации. Географические границы ещё не получены и не подключены. Все зоны на карте учебные.</p>${sources.map(s=>`<article class="source-row"><b>${s.title}</b><span>${s.status}</span><p>${s.note}</p><a href="${s.url}" target="_blank" rel="noopener">Открыть источник ↗</a></article>`).join('')}<p>Проверка страниц: 15.09.2026. Дата проверки страницы не означает свежесть карты. Для рабочей версии нужны права на использование, версия, дата действия, покрытие и документы по каждой зоне.</p>`);
installRouteTracker({map,panel,icon,icons,createIcons,onPosition:(coords,acc,time)=>{setMapMode('route');select(coords,{demo:false,accuracy:acc,timestamp:time,persist:true})}});
localeRender=installMapOptions({map,visible,empty,drawAccuracy,panel,icon,icons,getState:()=>({chosen,demo,accuracy,hasPosition,lastResult})});
installUpdateManager({panel,platform:Capacitor.getPlatform()});
localeRender();
if(developmentMap&&params.get('scene')==='overlap'){
 if($('#preview-scene'))$('#preview-scene').value='mines';
 setMapMode('route');
 select([34.816,32.117],{demo:true,fly:true,zoom:12});
}else showGovMap();
