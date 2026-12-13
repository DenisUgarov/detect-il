import {Capacitor} from '@capacitor/core';
import {Geolocation} from '@capacitor/geolocation';

const STORAGE_KEY='detect-il.routes.v1';
const activeLine={type:'FeatureCollection',features:[]};

const distanceMeters=(a,b)=>{
 const rad=Math.PI/180;
 const lat1=a[1]*rad,lat2=b[1]*rad,dLat=(b[1]-a[1])*rad,dLon=(b[0]-a[0])*rad;
 const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
 return 6371000*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
};

export function routeDistance(points){
 return points.slice(1).reduce((sum,p,i)=>sum+distanceMeters(points[i].coords,p.coords),0);
}

export function routeDuration(route){
 const end=route.endedAt||route.points.at(-1)?.timestamp||route.startedAt;
 return Math.max(0,end-route.startedAt);
}

export function routeGeoJSON(route){
 return {
  type:'FeatureCollection',
  properties:{generator:'Detect Israel',privacy:'Contains precise location data'},
  features:[{type:'Feature',properties:{name:route.name,startedAt:new Date(route.startedAt).toISOString(),endedAt:new Date(route.endedAt).toISOString(),distanceMeters:Math.round(routeDistance(route.points))},geometry:{type:'LineString',coordinates:route.points.map(p=>p.coords)}}]
 };
}

function readRoutes(){
 try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');return Array.isArray(value)?value:[]}catch{return []}
}
function writeRoutes(routes){localStorage.setItem(STORAGE_KEY,JSON.stringify(routes.slice(0,50)))}
const formatDistance=m=>m<1000?`${Math.round(m)} м`:`${(m/1000).toFixed(2)} км`;
const formatDuration=ms=>{const mins=Math.max(1,Math.round(ms/60000));return mins<60?`${mins} мин`:`${Math.floor(mins/60)} ч ${mins%60} мин`};
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function installRouteTracker({map,panel,icon,icons,createIcons,onPosition}){
 const copies={
  ru:{title:'Запись маршрута',local:'Сохранится только на этом телефоне',start:'Начать',stop:'Завершить',library:'Сохранённые маршруты',points:'точек',waiting:'GPS временно недоступен — запись ожидает сигнал',saved:'Маршрут сохранён',routes:'Мои маршруты'},
  en:{title:'Route recording',local:'Saved only on this phone',start:'Start',stop:'Finish',library:'Saved routes',points:'points',waiting:'GPS is temporarily unavailable — recording is waiting for a signal',saved:'Route saved',routes:'My routes'},
  he:{title:'הקלטת מסלול',local:'נשמר רק בטלפון הזה',start:'התחלה',stop:'סיום',library:'מסלולים שמורים',points:'נקודות',waiting:'ה-GPS אינו זמין כרגע — ההקלטה ממתינה לאות',saved:'המסלול נשמר',routes:'המסלולים שלי'},
  ar:{title:'تسجيل المسار',local:'يُحفظ على هذا الهاتف فقط',start:'بدء',stop:'إنهاء',library:'المسارات المحفوظة',points:'نقاط',waiting:'GPS غير متاح مؤقتًا — التسجيل ينتظر الإشارة',saved:'تم حفظ المسار',routes:'مساراتي'}
 };
 let language='ru',copy=copies.ru;
 const card=document.createElement('section');
 card.className='route-card';
 card.innerHTML=`<div class="route-card-icon">${icon('route')}</div><div class="route-card-copy"><b>${copy.title}</b><span id="route-summary">${copy.local}</span></div><button class="route-start" id="route-start">${icon('play')} ${copy.start}</button><button class="route-library" id="route-library" aria-label="${copy.library}">${icon('folder-clock')}</button>`;
 document.querySelector('#details').after(card);
 createIcons({icons});

 let watchId=null,startedAt=0,points=[],lastAcceptedAt=0;
 const sourceData=()=>points.length<2?activeLine:{type:'FeatureCollection',features:[{type:'Feature',properties:{active:true},geometry:{type:'LineString',coordinates:points.map(p=>p.coords)}}]};
 const setMapData=()=>map?.getSource('route-track')?.setData(sourceData());
 const update=()=>{
  const recording=watchId!==null;
  card.classList.toggle('recording',recording);
  document.querySelector('#route-start').innerHTML=recording?`${icon('square')} ${copy.stop}`:`${icon('play')} ${copy.start}`;
  document.querySelector('#route-summary').textContent=recording?`${formatDistance(routeDistance(points))} · ${formatDuration(Date.now()-startedAt)} · ${points.length} ${copy.points}`:copy.local;
  createIcons({icons});
 };
 const addPoint=position=>{
  if(!position?.coords||position.coords.accuracy>150)return;
  const now=position.timestamp||Date.now();
  const coords=[position.coords.longitude,position.coords.latitude];
  const previous=points.at(-1);
  if(previous&&now-lastAcceptedAt<3000&&distanceMeters(previous.coords,coords)<4)return;
  points.push({coords,accuracy:Math.round(position.coords.accuracy),timestamp:now});lastAcceptedAt=now;
  setMapData();update();onPosition?.(coords,position.coords.accuracy,now);
 };
 const requestLocation=async()=>{
  if(!Capacitor.isNativePlatform())return;
  const status=await Geolocation.checkPermissions();
  if(status.location!=='granted'){
   const granted=await Geolocation.requestPermissions({permissions:['location']});
   if(granted.location!=='granted')throw new Error('permission-denied');
  }
 };
 const start=async()=>{
  const button=document.querySelector('#route-start');button.disabled=true;
  try{
   await requestLocation();startedAt=Date.now();points=[];lastAcceptedAt=0;setMapData();
   watchId=await Geolocation.watchPosition({enableHighAccuracy:true,maximumAge:2000,timeout:15000},(position,error)=>{if(position)addPoint(position);if(error)document.querySelector('#route-summary').textContent=copy.waiting});
   update();
  }catch{panel('Маршрут не начат','<p>Разрешите доступ к геолокации при использовании приложения. Контакты, фотографии и другие данные не требуются.</p>')}
  finally{button.disabled=false}
 };
 const stop=async()=>{
  const id=watchId;watchId=null;if(id!==null)await Geolocation.clearWatch({id:String(id)}).catch(()=>{});
  const endedAt=Date.now();
  if(points.length>=2){
   const routes=readRoutes();routes.unshift({id:crypto.randomUUID?.()||String(endedAt),name:`Маршрут ${new Date(startedAt).toLocaleDateString()}`,startedAt,endedAt,points});writeRoutes(routes);
   panel(copy.saved,`<div class="route-saved"><b>${formatDistance(routeDistance(points))}</b><span>${formatDuration(endedAt-startedAt)} · ${points.length} GPS ${copy.points}</span><p>Маршрут хранится только на этом устройстве. Перед отправкой помните: файл содержит точные координаты.</p><button class="details-button" id="open-routes">${copy.routes} ${icon('chevron-right')}</button></div>`);
   document.querySelector('#open-routes').onclick=openLibrary;
  }else panel('Маршрут не сохранён','<p>Получено слишком мало точек GPS. Выйдите на открытое место и попробуйте снова.</p>');
  update();
 };
 const shareRoute=async route=>{
  const geo=JSON.stringify(routeGeoJSON(route),null,2);
  const blob=new Blob([geo],{type:'application/geo+json'});
  const file=new File([blob],`${route.name.replace(/[^a-zа-яё0-9]+/gi,'-')}.geojson`,{type:'application/geo+json'});
  const first=route.points[0]?.coords,last=route.points.at(-1)?.coords;
  const mapLink=first&&last?`https://www.google.com/maps/dir/${first[1]},${first[0]}/${last[1]},${last[0]}`:'';
  const text=`${route.name}\n${formatDistance(routeDistance(route.points))} · ${formatDuration(routeDuration(route))}\n${mapLink}\nТочные координаты находятся в приложенном GeoJSON.`;
  try{
   if(navigator.share){
    const data={title:route.name,text};if(navigator.canShare?.({files:[file]}))data.files=[file];
    await navigator.share(data);return;
   }
  }catch(error){if(error?.name==='AbortError')return}
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 };
 function openLibrary(){
  const routes=readRoutes();
  panel(copy.routes,routes.length?`<p class="route-privacy">Хранятся только на этом устройстве. При отправке получатель увидит точную траекторию.</p><div class="route-list">${routes.map((r,i)=>`<article class="route-row"><div><b>${escapeHtml(r.name)}</b><span>${new Date(r.startedAt).toLocaleString(language)} · ${formatDistance(routeDistance(r.points))} · ${formatDuration(routeDuration(r))}</span></div><button data-route-share="${i}" aria-label="Поделиться маршрутом">${icon('share-2')}</button><button data-route-delete="${i}" aria-label="Удалить маршрут">${icon('trash-2')}</button></article>`).join('')}</div>`:'<div class="empty-routes">'+icon('route')+'<b>Пока нет маршрутов</b><p>Начните запись на главном экране. Траектория появится здесь после завершения.</p></div>');
  createIcons({icons});
  document.querySelectorAll('[data-route-share]').forEach(b=>b.onclick=()=>shareRoute(routes[Number(b.dataset.routeShare)]));
  document.querySelectorAll('[data-route-delete]').forEach(b=>b.onclick=()=>{routes.splice(Number(b.dataset.routeDelete),1);writeRoutes(routes);openLibrary()});
 }
 document.querySelector('#route-start').onclick=()=>watchId===null?start():stop();
 document.querySelector('#route-library').onclick=openLibrary;
 window.addEventListener('detect-language-change',event=>{language=event.detail?.language||'en';copy=copies[language]||copies.en;card.querySelector('.route-card-copy b').textContent=copy.title;document.querySelector('#route-library').setAttribute('aria-label',copy.library);update();});
 const restoreRoute=()=>{if(!map.getSource('route-track'))map.addSource('route-track',{type:'geojson',data:activeLine});if(!map.getLayer('route-track-shadow'))map.addLayer({id:'route-track-shadow',type:'line',source:'route-track',paint:{'line-color':'#fff','line-width':8,'line-opacity':.75}});if(!map.getLayer('route-track-line'))map.addLayer({id:'route-track-line',type:'line',source:'route-track',paint:{'line-color':'#1677ff','line-width':5,'line-opacity':.9}});setMapData()};
 if(map){map.on('load',restoreRoute);map.on('style.load',restoreRoute);if(map.isStyleLoaded())restoreRoute();}
 window.addEventListener('beforeunload',()=>{if(watchId!==null)Geolocation.clearWatch({id:String(watchId)}).catch(()=>{})});
 update();
 return {openLibrary,readRoutes};
}
