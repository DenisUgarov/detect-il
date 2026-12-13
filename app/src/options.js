import {createIcons} from 'lucide';
import {adaptiveGrid,cellSizeForZoom} from './grid.js';
import {demoZones} from './demo.js';
import {baseMaps,demSource,addHybridImagery,hybridLayer,imageryOpacity,readBasemapSettings,saveBasemapSettings} from './basemaps.js';
import {hybridCopy} from './hybrid-copy.js';
import {languageNames,translator,directionFor,pendingReview} from './i18n.js';
import {sources,categories,prioritize} from './sources.js';
import './options.css';
import {inspectSquare,legalReferences,zoneDescription,referenceNote} from './zone-card.js';
import {showTerms} from './terms.js';
import {termsCopy} from './terms-copy.js';
import {COPYRIGHT,APP_VERSION,APP_BUILD} from './consent.js';
import {themeButton} from './theme.js';
import {zoneCurrent,temporalStatus,temporarySources} from './temporary.js';
import {legendCopy,legendBody,legendSwatch} from './map-legend.js';
import {zonePalette,gridZoneColor,exactZoneColor} from './zone-palette.js';
import {haifaAntiquities,haifaCopy,haifaReferences} from './haifa-antiquities.js';
import {osmNature,osmAttribution,natureCopy,natureReferences} from './osm-nature.js';
import {officialCopy} from './official-copy.js';

export function installMapOptions({map,visible,empty,drawAccuracy,panel,icon,icons,getState}){
 const $=s=>document.querySelector(s);
 let language='ru';try{const saved=localStorage.getItem('detect-language');if(languageNames[saved])language=saved;}catch{}
 let {base,imagery}=readBasemapSettings(localStorage);
 let t=translator(language),relief=false,terrain=false,exact=false;
 const imageryControl=document.createElement('label');
 imageryControl.className='imagery-control';
 imageryControl.hidden=true;
 imageryControl.innerHTML='<span></span><input type="range" min="0" max="100" step="5">';
 const imagerySlider=imageryControl.querySelector('input');
 imagerySlider.value=imagery;
 $('.map-wrap').append(imageryControl);
 imagerySlider.oninput=()=>{
  imagery=Number(imagerySlider.value);
  if(map?.getLayer(hybridLayer))map.setPaintProperty(hybridLayer,'raster-opacity',imageryOpacity(imagery));
 };
 imagerySlider.onchange=()=>saveBasemapSettings(localStorage,{base,imagery});
 const legend=document.createElement('button');legend.className='legend';legend.type='button';$('.legend').replaceWith(legend);legend.onclick=()=>{card.hidden=true;panel(legendCopy(language).title,legendBody(language,t,getState().demo)+(getState().demo?'':haifaReferences(language)+natureReferences(language)));};
 const about=document.createElement('div');about.className='app-about';$('.privacy-line').after(about);
 const card=document.createElement('section');card.className='zone-popover';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-labelledby','zone-card-title');$('.phone').append(card);
 const closeCard=()=>{card.hidden=true;$('#map').focus();};
 const label=(ru,en)=>language==='ru'?ru:en;
 function temporaryDetails(z){if(!z.properties.temporary)return '';const p=z.properties,format=iso=>!Number.isFinite(Date.parse(iso))?t('unknown'):new Intl.DateTimeFormat(language,{timeZone:'Asia/Jerusalem',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(iso));return `<div class="temporal-info"><b>◷ ${label('Учебное расписание','Demo schedule')}</b><p>${format(p.startsAt)} — ${format(p.endsAt)} · Israel</p><p>${label('Состояние примера','Demo state')}: ${label({active:'действует',scheduled:'запланировано',expired:'срок закончился — перепроверьте',unknown:'не подтверждено'}[temporalStatus(p)],temporalStatus(p))}</p><p>${label('Номер приказа отсутствует. Это выдуманный сценарий учений, не официальное закрытие.','No order number. This is a fictional exercise scenario, not an official closure.')}</p></div>`;}
 function showAreaSources(){
  const copy=haifaCopy(language);
  const result=getState().lastResult;
  const title=result.matches.length?(result.localInside?copy.inside:copy.near):result.nature?natureCopy(language)[result.nature]:copy.unknown;
  const law=legalReferences.antiquities;
  card.hidden=true;
  const haifa=haifaReferences(language)+`<p><a href="${law.url}" target="_blank" rel="noopener">${language==='ru'?law.ru:law.title} ↗</a></p><p><a href="${$('#open-govmap').href}" target="_blank" rel="noopener">GovMap ↗</a></p>`;
  const nature=natureReferences(language);
  panel(title,result.nature&&!result.matches.length?nature:result.nature?haifa+nature:haifa);
 }
 function showCard(model,coords){
  const mine=model.matches.some(z=>z.properties.category==='mines');
  card.classList.toggle('hazard-card',mine);card.hidden=false;
  card.innerHTML=`<header><div><span class="zone-eyebrow">${t('demo')} · ${label('ПРОВЕРКА ТЕРРИТОРИИ','AREA CHECK')}</span><h3 id="zone-card-title">${mine?t('mines'):t('details')}</h3></div><button class="iconbutton" id="close-zone" aria-label="${t('close')}">${icon('x')}</button></header><div class="zone-content"><div class="zone-point" dir="ltr">${coords[1].toFixed(5)}, ${coords[0].toFixed(5)}</div><div class="zone-disclosure">${t('disclaimer')}</div>${model.matches.length>model.inside.length?`<p>${t('gridNote')}</p>`:''}${model.matches.map((z,index)=>{
   const key=z.properties.category,r=legalReferences[key],source=sources.find(s=>s.id===categories[key].source);
   return `<details class="${key==='mines'?'hazard':''}" ${index===0?'open':''}><summary>${legendSwatch(z.properties.temporary?'temporary':key,'mini')} ${t(key)}${z.properties.temporary?` · ${label('Временное','Temporary')}`:''}</summary><p>${zoneDescription(key,language,t)}</p><div class="zone-status"><span>${key==='mines'?label('Разминирование','Clearance'):label('Статус участка','Site status')}</span><strong>${label('Не подтверждено','Not verified')}</strong></div>${temporaryDetails(z)}<a class="zone-law" href="${r.url}" target="_blank" rel="noopener">${r.kind==='instructions'?label('Официальные правила','Official instructions'):r.kind==='archive'?label('Закон · архивный текст','Law · archived text'):label('Закон · база Кнессета','Law · Knesset database')} ↗<br>${language==='ru'?r.ru:r.title}</a>${key==='mines'?`<div class="zone-danger-box"><ul>${['safety1','safety2','safety3'].map(k=>`<li>${t(k)}</li>`).join('')}</ul><a class="emergency" href="tel:100">${label('Полиция Израиля','Israel Police')} · 100</a></div>`:''}<p class="reference-note">${referenceNote(r,language)}</p><a class="zone-link" href="${source.url}" target="_blank" rel="noopener">${t('sourceLink')} · ${key==='mines'?'INMAA':key==='military'?'IDF':key==='nature'?'INPA':'UNODC'} ↗</a></details>`;
  }).join('')||`<p>${t('unknownText')}</p>`}<p class="reference-note">${label('Основание для выбранного участка: документ и официальные границы не подключены. Обновление справок: 15.09.2026. Дата проверки ссылки не подтверждает актуальность режима участка.','Site-specific basis: no authoritative boundary or document connected. References checked 15 Sep 2026; this does not verify the current site regime.')}</p></div>`;
  $('#close-zone').onclick=closeCard;createIcons({icons});$('#close-zone').focus();
 }
 map?.on('click',e=>{
  if(!getState().demo){
   if(getState().lastResult.localInside||getState().lastResult.nature==='inside')showAreaSources();
   return;
  }
  const hits=map.getLayer('grid-fill')?map.queryRenderedFeatures(e.point,{layers:['temporary-fill','grid-fill'].filter(id=>map.getLayer(id))}):[];
  if(!hits.length){closeCard();return;}
  showCard(inspectSquare(hits[0],[e.lngLat.lng,e.lngLat.lat],demoZones),[e.lngLat.lng,e.lngLat.lat]);
 });
 for(const id of ['layers','language','nav-map','nav-sources','nav-privacy','gps','locate'])$('#'+id)?.addEventListener('click',()=>{card.hidden=true;});
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!card.hidden)closeCard();});
 const languageButton=document.createElement('button');languageButton.className='iconbutton language-button';languageButton.id='language';languageButton.textContent='文';$('#layers').before(languageButton);
 const metrics=document.createElement('div');metrics.className='map-metrics';$('.map-wrap').append(metrics);
 const temporaryButton=document.createElement('button');temporaryButton.className='temporal-button';$('.map-wrap').append(temporaryButton);
 function temporaryPanel(){card.hidden=true;panel(label('Временные ограничения','Temporary restrictions'),`<p class="demo-disclosure">${label('Фиолетовый пунктир на учебной карте показывает пример временного оповещения.','Purple dashes on the demo map illustrate a temporary notice.')}</p><p>${label('Закрытие территории, сообщение об учениях и указания гражданской обороны — разные типы сведений. Сообщение об учениях само по себе не устанавливает запрет входа. Нужны официальный приказ, его карта-приложение, сроки и проверка отмены или продления.','Closure orders, exercise notices and civil-defense instructions are distinct. An exercise notice alone does not establish a ban on entry. The official order, annex map, effective dates and cancellation or extension must be checked.')}</p>${temporarySources.map(s=>`<article class="source-row"><b>${language==='ru'?s.name:s.id==='oref'?'Home Front Command · Pikud HaOref':s.id==='idf-order'?'IDF · Order 26/2026':'IDF · Firing-area entry'}</b><span>${language==='ru'?s.status:'Reference only · live geographic feed not connected'}</span><a href="${s.url}" target="_blank" rel="noopener">${t('sourceLink')} ↗</a></article>`).join('')}<p>${label('Исследование источников: 15.09.2026. Это дата исследования, а не оперативного обновления. Полнота оперативных сведений не подтверждена.','Sources researched 15 Sep 2026, not a live-update timestamp. Completeness of operational information is not verified.')}</p>`);}
 temporaryButton.onclick=temporaryPanel;
 function resolution(){if(!map)return;const metres=cellSizeForZoom(map.getZoom())*Math.cos(map.getCenter().lat*Math.PI/180);metrics.textContent=`${t('resolution')} ≈ ${metres<100?metres.toFixed(1):Math.round(metres)} m`;metrics.title=t('gridNote');}
 let showTemporary=true,showHaifa=true,showNature=true;
 function refreshGrid(){if(!map?.getSource('grid'))return;
  for(const layer of ['haifa-fill','haifa-line']){
   if(map.getLayer(layer))map.setLayoutProperty(layer,'visibility',getState().demo||!showHaifa?'none':'visible');
  }
  for(const layer of ['osm-nature-fill','osm-nature-line']){
   if(map.getLayer(layer))map.setLayoutProperty(layer,'visibility',getState().demo||!showNature?'none':'visible');
  }
  const b=map.getBounds();const source=getState().demo?demoZones:empty;const zones={type:'FeatureCollection',features:source.features.filter(z=>visible[z.properties.category]&&zoneCurrent(z)&&(!z.properties.temporary||showTemporary))};try{const bounds=[b.getWest(),b.getSouth(),b.getEast(),b.getNorth()];map.getSource('grid').setData(adaptiveGrid({...zones,features:zones.features.filter(z=>!z.properties.temporary)},map.getZoom(),bounds));map.getSource('temporary-grid')?.setData(adaptiveGrid({...zones,features:zones.features.filter(z=>z.properties.temporary)},map.getZoom(),bounds));map.getSource('zones').setData(zones);resolution();}catch{ $('.map-error').hidden=false;}}
 function elevation(){
  const shade=relief||base==='topo';
  if(shade||terrain){
   if(!map.getSource('elevation'))map.addSource('elevation',demSource);
   if(!map.getLayer('hillshade')){
    const before=map.getStyle().layers.find(layer=>layer['source-layer']==='transportation')?.id??'grid-fill';
    map.addLayer({id:'hillshade',type:'hillshade',source:'elevation',paint:{'hillshade-exaggeration':.19}},map.getLayer(before)?before:undefined);
   }
   map.setLayoutProperty('hillshade','visibility',shade?'visible':'none');
   if(terrain&&!map.getTerrain())map.setTerrain({source:'elevation',exaggeration:1});
  }
  if(!shade&&map.getLayer('hillshade'))map.setLayoutProperty('hillshade','visibility','none');
  if(!terrain&&map.getTerrain())map.setTerrain(null);
 }
 function emphasizeTrails(){
  if(!['topo','hybrid'].includes(base)||!map.getLayer('road_path_pedestrian'))return;
  map.setLayerZoomRange('road_path_pedestrian',12,24);
  map.setPaintProperty('road_path_pedestrian','line-color',base==='hybrid'?'#4e5660':'#8c5534');
  map.setPaintProperty('road_path_pedestrian','line-width',['interpolate',['linear'],['zoom'],12,1,15,1.9,20,3.7]);
 }
 function restore(){
  if(base==='hybrid'&&!map.getLayer(hybridLayer))addHybridImagery(map,imagery);
  if(!map.getSource('haifa-antiquities'))map.addSource('haifa-antiquities',{type:'geojson',data:haifaAntiquities,attribution:'<a href="https://opendata.haifa.muni.il/dataset/atikot" target="_blank" rel="noopener">Haifa Municipality · ODbL</a>'});
  if(!map.getSource('osm-nature'))map.addSource('osm-nature',{type:'geojson',data:osmNature,attribution:osmAttribution});
  if(!map.getSource('zones'))map.addSource('zones',{type:'geojson',data:empty});
  if(!map.getSource('grid'))map.addSource('grid',{type:'geojson',data:empty});
  if(!map.getSource('temporary-grid'))map.addSource('temporary-grid',{type:'geojson',data:empty});
  if(!map.getSource('accuracy'))map.addSource('accuracy',{type:'geojson',data:empty});
  for(const layer of [
   {id:'osm-nature-fill',type:'fill',source:'osm-nature',paint:{'fill-color':'#45cbe5','fill-opacity':.11}},
   {id:'osm-nature-line',type:'line',source:'osm-nature',paint:{'line-color':'#20b6d6','line-width':2,'line-dasharray':[3,2]}},
   {id:'haifa-fill',type:'fill',source:'haifa-antiquities',paint:{'fill-color':zonePalette.antiquities,'fill-opacity':.17}},
   {id:'haifa-line',type:'line',source:'haifa-antiquities',paint:{'line-color':zonePalette.antiquities,'line-width':2}},
   {id:'grid-fill',type:'fill',source:'grid',paint:{'fill-color':gridZoneColor,'fill-opacity':.22}},
   {id:'grid-line',type:'line',source:'grid',paint:{'line-color':gridZoneColor,'line-width':1.6}},
   {id:'temporary-fill',type:'fill',source:'temporary-grid',paint:{'fill-color':zonePalette.temporary,'fill-opacity':.12}},
   {id:'temporary-line',type:'line',source:'temporary-grid',paint:{'line-color':zonePalette.temporary,'line-width':2,'line-dasharray':[2,2]}},
   {id:'exact-line',type:'line',source:'zones',filter:['!=',['get','temporary'],true],layout:{visibility:exact?'visible':'none'},paint:{'line-color':exactZoneColor,'line-width':2.2}},
   {id:'exact-temporary-line',type:'line',source:'zones',filter:['==',['get','temporary'],true],layout:{visibility:exact?'visible':'none'},paint:{'line-color':zonePalette.temporary,'line-width':2.2,'line-dasharray':[2,2]}},
   {id:'accuracy-fill',type:'fill',source:'accuracy',paint:{'fill-color':'#347cff','fill-opacity':.12}},
   {id:'accuracy-line',type:'line',source:'accuracy',paint:{'line-color':'#347cff','line-width':1.2}}])if(!map.getLayer(layer.id))map.addLayer(layer);
  refreshGrid();drawAccuracy();elevation();emphasizeTrails();
 }
 if(map){map.on('style.load',restore);map.on('moveend',refreshGrid);if(map.isStyleLoaded())restore();}
 window.addEventListener('detect-data-mode-change',()=>{refreshGrid();render();});
 const styleForBase=()=>document.documentElement.dataset.theme==='dark'&&['cartography','streets'].includes(base)?'https://tiles.openfreemap.org/styles/dark':baseMaps[base];
 function updateImageryControl(){
  imageryControl.hidden=!map||base!=='hybrid'||map.getZoom()>=16;
  imageryControl.querySelector('span').textContent=hybridCopy(language).opacity;
 }
 function changeStyle(){
  const style=styleForBase();
  map.setStyle(typeof style==='string'?style:structuredClone(style),{diff:false});
  updateImageryControl();
 }
 if(map){
  window.addEventListener('detect-theme-change',changeStyle);
  map.on('zoomend',updateImageryControl);
  changeStyle();
  setInterval(refreshGrid,30000);
 }
 function render(options={}){
  card.hidden=true;
  t=translator(language);$('.phone').dir=directionFor(language);$('.phone').lang=language;
  updateImageryControl();
  const s=getState(),r=s.lastResult,officialCopyForLanguage=officialCopy(language);
  const legal=termsCopy[language]??termsCopy.en;about.innerHTML=`<span>${COPYRIGHT}<span class="app-beta">${legal.beta}</span></span><button id="app-terms">${legal.about}</button>`;$('#app-terms').onclick=()=>{card.hidden=true;showTerms({language});};
  $('.app-head .theme-button')?.remove();$('.app-head').append(themeButton(language));
  $('.app-head h2').textContent=t('mapTitle');
  $('.app-head p').innerHTML=`<bdi>Detect Israel · ${APP_VERSION} (${APP_BUILD})</bdi>`;
  languageButton.title=t('language');languageButton.setAttribute('aria-label',t('language'));$('#layers').setAttribute('aria-label',t('layers'));$('#close-overlay').setAttribute('aria-label',t('close'));
  $('#map').setAttribute('aria-label',`${t('map')} · Israel`);$('#locate').setAttribute('aria-label',t('position'));$('#zoom-in').setAttribute('aria-label',`${t('map')} +`);$('#zoom-out').setAttribute('aria-label',`${t('map')} −`);$('#overlay').setAttribute('aria-label',t('details'));$('.bottom-nav').setAttribute('aria-label',t('map'));
  const official=document.body.classList.contains('govmap-mode');
  $('.map-badge').textContent=official?officialCopyForLanguage.badge:s.demo?`${t('demo')} · ${t('grid')}`:t('unknown');legend.innerHTML=official?`<b></b> ${officialCopyForLanguage.legend}`:`${legendSwatch('military','mini')}${legendSwatch('antiquities','mini')}${legendSwatch('temporary','mini')}${legendCopy(language).button}`;legend.title=official?officialCopyForLanguage.hint:legendCopy(language).title;legend.setAttribute('aria-label',legend.title);
  metrics.hidden=!s.demo;temporaryButton.hidden=!s.demo;temporaryButton.textContent=`◷ ${t('military')} · ${t('demo')}`;
  $('.map-error').textContent=t('unknownText');$('.privacy-line').textContent=t('privacyText');
  for(const [id,key,glyph] of [['gps','check','locate-fixed'],['details','details','chevron-right'],['nav-map','map','map'],['nav-sources','sources','files'],['nav-privacy','privacy','shield']])$('#'+id).innerHTML=`${icon(glyph)}<span>${t(key)}</span>`;
  $('#details').innerHTML=`<span>${t('details')}</span>${icon('chevron-right')}`;
  $('#safety').innerHTML=`${icon('triangle-alert')}<span>${t('mines')}<br><small>${t('unknown')}</small></span>${icon('chevron-right')}`;
  $('#location-label').textContent=s.demo?`${t('selected')} · ${t('demo')}`:s.hasPosition?`${t('position')} · ${t('accuracy')} ±${Math.ceil(s.accuracy)} m`:t('position');
  if(!s.hasPosition)$('#coordinates').textContent='—';
  $('.result').classList.toggle('zone-unknown',!r.matches.length&&!r.nature);
  $('#result-title').textContent=r.state==='demo-danger'?`${t('danger')} · ${t('demo')}`:r.state==='demo-blocked'?t('permit'):t('unknown');
  if(r.state==='demo-unknown')$('#result-title').textContent=legendCopy(language).unknown;
  $('#result-text').textContent=r.state==='demo-danger'?(r.nearby?t('nearText')+' '+t('dangerText'):t('dangerText')):s.demo&&r.matches.length?t('zoneText')+' '+r.matches.map(z=>t(z.properties.category)).join(', '):t('unknownText');
  if(options.gpsError){$('#location-label').textContent=t('unknown');$('#coordinates').textContent='—';$('#result-text').textContent=t('gpsError');$('#toast').textContent=t('gpsError');}
  resolution();createIcons({icons});
  window.dispatchEvent(new CustomEvent('detect-language-change',{detail:{language}}));
 }
 languageButton.onclick=()=>{
  panel(t('language'),`<div class="language-list">${Object.entries(languageNames).map(([code,name])=>`<button lang="${code}" dir="${directionFor(code)}" data-language="${code}" aria-pressed="${code===language}">${name}${pendingReview.includes(code)?'<small>UI · safety: English</small>':''}<span>${code===language?'✓':''}</span></button>`).join('')}</div><p class="source-caption">Prototype translations · native-speaker review pending</p>`);
  for(const button of document.querySelectorAll('[data-language]'))button.onclick=()=>{language=button.dataset.language;try{localStorage.setItem('detect-language',language);}catch{}$('#overlay').hidden=true;render();};
 };
 $('#layers').onclick=()=>{
  const s=getState();
  const choices=Object.keys(baseMaps).map(key=>{
   const name=key==='hybrid'?hybridCopy(language).name:t(key);
   const selected=key===base;
   return `<button data-base="${key}" class="basemap-choice ${selected?'selected':''}" aria-pressed="${selected}">
    <span class="map-swatch ${key}"></span>${name}<b>${selected?'✓':''}</b>
   </button>`;
  }).join('');
  panel(t('layers'),`
   <div class="basemap-list">${choices}</div>
   <p>${t('imageryNote')}</p>
   ${[['relief',relief||base==='topo'],['threeD',terrain],...(s.demo?[['exact',exact]]:[])].map(([key,value])=>`<label class="switch-row">${t(key)}<input type="checkbox" id="option-${key}" ${value?'checked':''}></label>`).join('')}
   <p class="demo-disclosure">${t('disclaimer')}</p>
   ${haifaReferences(language)}<label class="switch-row">${haifaCopy(language).display}<input type="checkbox" id="haifa-toggle" ${showHaifa?'checked':''}></label>
   ${natureReferences(language)}<label class="switch-row">${natureCopy(language).layer}<input type="checkbox" id="nature-toggle" ${showNature?'checked':''}></label>
   <article class="source-row"><b>Palestine Open Maps · 1870–1950</b><span>${t('unknownText')}</span><a href="https://palopenmaps.org/en" target="_blank" rel="noopener">Palestine Open Maps ↗</a></article>
   ${s.demo?`<label class="switch-row">${t('military')} · ${t('demo')}<input id="temporary-toggle" type="checkbox" ${showTemporary?'checked':''}></label><h4>${t('demo')}</h4>${['mines','antiquities','military','nature'].map(key=>`<label class="switch-row">${t(key)}<input type="checkbox" data-category="${key}" ${visible[key]?'checked':''}></label>`).join('')}<p>${t('gridNote')}</p>`:''}
   <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen Terrain · DEM ↗</a>`);
  for(const button of document.querySelectorAll('[data-base]'))button.onclick=()=>{
   if(base!==button.dataset.base){
    base=button.dataset.base;
    saveBasemapSettings(localStorage,{base,imagery});
    changeStyle();
   }
   $('#overlay').hidden=true;
   $('#layers').focus();
  };
  $('#nature-toggle').onchange=e=>{showNature=e.target.checked;refreshGrid();};
  $('#haifa-toggle').onchange=e=>{showHaifa=e.target.checked;refreshGrid();};
  $('#option-relief').onchange=e=>{relief=e.target.checked;elevation();};$('#option-threeD').onchange=e=>{terrain=e.target.checked;elevation();map.easeTo({pitch:terrain?40:0,duration:400});};$('#option-relief').disabled=base==='topo';if($('#option-exact'))$('#option-exact').onchange=e=>{
   exact=e.target.checked;
   for(const id of ['exact-line','exact-temporary-line'])if(map.getLayer(id))map.setLayoutProperty(id,'visibility',exact?'visible':'none');
  };
  for(const el of document.querySelectorAll('[data-category]'))el.onchange=()=>{visible[el.dataset.category]=el.checked;refreshGrid();};
  if($('#temporary-toggle'))$('#temporary-toggle').onchange=e=>{showTemporary=e.target.checked;refreshGrid();};
 };
 function safety(){panel(t('safety'),`<div class="safety-heading">${icon('triangle-alert')}${t('mines')}</div><p>${t('disclaimer')}</p><ul class="safety-list">${['safety1','safety2','safety3'].map(k=>`<li>${t(k)}</li>`).join('')}</ul><a class="emergency" href="tel:100">100 · Israel Police</a><p>${t('unknownText')}</p><a href="https://inmaa.mod.gov.il/Map/Pages/GeneralInfo.aspx" target="_blank" rel="noopener">INMAA · ${t('sourceLink')} ↗</a>`);}
 $('#safety').onclick=safety;
 $('#details').onclick=()=>{const s=getState();panel(t('details'),`<p>${t('disclaimer')}</p>${(s.demo?prioritize(s.lastResult.matches):[]).map(z=>{const key=z.properties.category,c=categories[key],source=sources.find(x=>x.id===c.source);return `<article class="reason-item ${key==='mines'?'hazard':''}"><span>${t('demo')}</span><h4>${t(key)}</h4><p>${language==='ru'?c.reason:key==='mines'?t('dangerText'):t('zoneText')}</p><a href="${source.url}" target="_blank" rel="noopener">${t('sourceLink')} ↗</a></article>`}).join('')}<p>${t('unknownText')}</p><button class="details-button" id="details-safety">${t('safety')} ${icon('chevron-right')}</button>`);$('#details-safety').onclick=safety;};
 const names={uxo:'Israel Nature and Parks Authority · UXO',mines:'INMAA · Ministry of Defense',military:'IDF · Firing areas',antiquities:'Antiquities Law · UNODC archive',govmap:'GovMap',nature:'Israel Nature and Parks Authority',civil:'Civil Administration · Archaeology',police:'Israel Police'};
 $('#nav-sources').onclick=()=>{panel(t('sources'),`${haifaReferences(language)}${natureReferences(language)}<article class="source-row"><b>GovMap · אתרי עתיקות</b><a href="https://www.govmap.gov.il/?lay=246737" target="_blank" rel="noopener">${t('sourceLink')} ↗</a></article><p class="demo-disclosure">${t('disclaimer')}</p>${sources.filter(s=>s.id!=='govmap').map(s=>`<article class="source-row"><b>${names[s.id]??s.id}</b><a href="${s.url}" target="_blank" rel="noopener">${t('sourceLink')} ↗</a></article>`).join('')}${map?`<h4>${t('map')}</h4><a href="https://maps.eox.at/" target="_blank" rel="noopener">EOX Maps ↗</a><p>${t('imageryNote')}</p><a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap ↗</a>`:''}`)};
 $('#nav-privacy').onclick=()=>panel(t('privacy'),`<h4>${label('Местоположение и маршруты','Location and routes')}</h4><p>${label('GPS используется после нажатия или явного запуска записи. Маршрут записывается только при открытом приложении и хранится локально на этом устройстве.','GPS is used after a tap or an explicit start of recording. A route is recorded only while the app is open and is stored locally on this device.')}</p><h4>${label('Обмен по вашей команде','Sharing on your command')}</h4><p>${label('Системное меню позволяет выбрать WhatsApp, Telegram или другое приложение. Detect Israel не читает контакты и не узнаёт получателя. Отправленный маршрут содержит точные координаты.','The system share sheet lets you choose WhatsApp, Telegram or another app. Detect Israel does not read contacts or learn the recipient. A shared route contains precise coordinates.')}</p><h4>${label('Без лишнего доступа','No unnecessary access')}</h4><p>${label('Контакты, фотографии, камера, микрофон и Bluetooth не требуются.','Contacts, photos, camera, microphone and Bluetooth are not required.')}</p><p>${label('Когда вы проверяете своё место на карте GovMap, координаты передаются GovMap для отображения метки.','When you check your location on GovMap, your coordinates are sent to GovMap to show the marker.')}</p>`);
 $('#details').onclick=()=>{const s=getState();if(!s.demo){showAreaSources();return;}showCard({matches:s.demo?prioritize(s.lastResult.matches):[],inside:s.demo&&!s.lastResult.nearby?s.lastResult.matches:[],confirmed:false},s.chosen);};
 return render;
}

