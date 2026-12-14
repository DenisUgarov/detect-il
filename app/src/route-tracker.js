import {Capacitor} from '@capacitor/core';
import {Geolocation} from '@capacitor/geolocation';

const STORAGE_KEY='detect-il.routes.v1';
const DRAFT_KEY='detect-il.routes.draft.v1';
const DRAFT_INTERVAL=15000;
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
// Returns false instead of throwing when the phone's web storage is full or blocked.
export function writeRoutes(routes,storage=globalThis.localStorage){
 try{storage.setItem(STORAGE_KEY,JSON.stringify(routes.slice(0,50)));return true}catch{return false}
}
export function saveDraft(draft,storage=globalThis.localStorage){
 try{storage.setItem(DRAFT_KEY,JSON.stringify(draft));return true}catch{return false}
}
export function clearDraft(storage=globalThis.localStorage){try{storage.removeItem(DRAFT_KEY)}catch{}}
// An unfinished recording left by a crash or by Android closing the app.
export function readDraft(storage=globalThis.localStorage){
 try{
  const draft=JSON.parse(storage.getItem(DRAFT_KEY));
  return draft&&Number.isFinite(draft.startedAt)&&Array.isArray(draft.points)&&draft.points.length>=2&&draft.points.every(p=>Array.isArray(p?.coords)&&p.coords.length===2&&p.coords.every(Number.isFinite))?draft:null;
 }catch{return null}
}
const formatDistance=m=>m<1000?`${Math.round(m)} м`:`${(m/1000).toFixed(2)} км`;
const formatDuration=ms=>{const mins=Math.max(1,Math.round(ms/60000));return mins<60?`${mins} мин`:`${Math.floor(mins/60)} ч ${mins%60} мин`};
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function installRouteTracker({map,panel,icon,icons,createIcons,onPosition}){
 const copies={
  ru:{title:'Запись маршрута',notStarted:'Маршрут не начат',notStartedText:'Разрешите доступ к геолокации при использовании приложения. Контакты, фотографии и другие данные не требуются.',notSaved:'Маршрут не сохранён',tooFew:'Получено слишком мало точек GPS. Выйдите на открытое место и попробуйте снова.',savedText:'Маршрут хранится только на этом устройстве. Перед отправкой помните: файл содержит точные координаты.',storageFull:'Память приложения заполнена, маршрут не удалось сохранить. Отправьте его себе сейчас, иначе он пропадёт после закрытия окна. Затем удалите старые маршруты.',shareNow:'Поделиться маршрутом',recovered:'Восстановлен незавершённый маршрут',recoveredName:'восстановлен',deleteConfirm:'Удалить?',share:'Поделиться маршрутом',remove:'Удалить маршрут',name:'Маршрут',privacy:'Хранятся только на этом устройстве. При отправке получатель увидит точную траекторию.',empty:'Пока нет маршрутов',emptyText:'Начните запись на главном экране. Траектория появится здесь после завершения.',local:'Сохранится только на этом телефоне',start:'Начать',stop:'Завершить',library:'Сохранённые маршруты',points:'точек',waiting:'GPS временно недоступен — запись ожидает сигнал',saved:'Маршрут сохранён',routes:'Мои маршруты'},
  en:{title:'Route recording',notStarted:'Route not started',notStartedText:'Allow location access while using the app. Contacts, photos and other data are not needed.',notSaved:'Route not saved',tooFew:'Too few GPS points were received. Move to an open area and try again.',savedText:'The route is stored only on this device. Before sending it, remember that the file contains exact coordinates.',storageFull:'App storage is full and the route could not be saved. Send it to yourself now or it will be lost when this window closes. Then delete old routes.',shareNow:'Share route',recovered:'An unfinished route was recovered',recoveredName:'recovered',deleteConfirm:'Delete?',share:'Share route',remove:'Delete route',name:'Route',privacy:'Stored only on this device. A recipient will see the exact track.',empty:'No routes yet',emptyText:'Start recording on the main screen. The track appears here when you finish.',local:'Saved only on this phone',start:'Start',stop:'Finish',library:'Saved routes',points:'points',waiting:'GPS is temporarily unavailable — recording is waiting for a signal',saved:'Route saved',routes:'My routes'},
  he:{title:'הקלטת מסלול',notStarted:'המסלול לא התחיל',notStartedText:'אפשרו גישה למיקום בזמן השימוש ביישומון. אין צורך באנשי קשר, תמונות או נתונים אחרים.',notSaved:'המסלול לא נשמר',tooFew:'התקבלו מעט מדי נקודות GPS. צאו לשטח פתוח ונסו שוב.',savedText:'המסלול נשמר רק במכשיר הזה. לפני שליחה זכרו שהקובץ מכיל קואורדינטות מדויקות.',storageFull:'זיכרון היישומון מלא והמסלול לא נשמר. שלחו אותו לעצמכם עכשיו, אחרת הוא יאבד עם סגירת החלון. לאחר מכן מחקו מסלולים ישנים.',shareNow:'שיתוף המסלול',recovered:'שוחזר מסלול שלא הסתיים',recoveredName:'שוחזר',deleteConfirm:'למחוק?',share:'שיתוף המסלול',remove:'מחיקת המסלול',name:'מסלול',privacy:'נשמרים רק במכשיר הזה. הנמען יראה את המסלול המדויק.',empty:'אין עדיין מסלולים',emptyText:'התחילו הקלטה במסך הראשי. המסלול יופיע כאן בסיום.',local:'נשמר רק בטלפון הזה',start:'התחלה',stop:'סיום',library:'מסלולים שמורים',points:'נקודות',waiting:'ה-GPS אינו זמין כרגע — ההקלטה ממתינה לאות',saved:'המסלול נשמר',routes:'המסלולים שלי'},
  ar:{title:'تسجيل المسار',notStarted:'لم يبدأ المسار',notStartedText:'اسمح بالوصول إلى الموقع أثناء استخدام التطبيق. لا حاجة إلى جهات الاتصال أو الصور أو بيانات أخرى.',notSaved:'لم يُحفظ المسار',tooFew:'تم استلام عدد قليل جدًا من نقاط GPS. انتقل إلى مكان مفتوح وحاول مرة أخرى.',savedText:'يُحفظ المسار على هذا الجهاز فقط. قبل إرساله تذكّر أن الملف يحتوي على إحداثيات دقيقة.',storageFull:'ذاكرة التطبيق ممتلئة ولم يُحفظ المسار. أرسله إلى نفسك الآن وإلا سيضيع عند إغلاق هذه النافذة. ثم احذف المسارات القديمة.',shareNow:'مشاركة المسار',recovered:'تمت استعادة مسار غير مكتمل',recoveredName:'مستعاد',deleteConfirm:'حذف؟',share:'مشاركة المسار',remove:'حذف المسار',name:'مسار',privacy:'تُحفظ على هذا الجهاز فقط. سيرى المستلم المسار الدقيق.',empty:'لا توجد مسارات بعد',emptyText:'ابدأ التسجيل من الشاشة الرئيسية. سيظهر المسار هنا عند الانتهاء.',local:'يُحفظ على هذا الهاتف فقط',start:'بدء',stop:'إنهاء',library:'المسارات المحفوظة',points:'نقاط',waiting:'GPS غير متاح مؤقتًا — التسجيل ينتظر الإشارة',saved:'تم حفظ المسار',routes:'مساراتي'}
 };
 let language='ru',copy=copies.ru;
 const card=document.createElement('section');
 card.className='route-card';
 card.innerHTML=`<div class="route-card-icon">${icon('route')}</div><div class="route-card-copy"><b>${copy.title}</b><span id="route-summary">${copy.local}</span></div><button class="route-start" id="route-start">${icon('play')} ${copy.start}</button><button class="route-library" id="route-library" aria-label="${copy.library}">${icon('folder-clock')}</button>`;
 document.querySelector('#details').after(card);
 createIcons({icons});

 let watchId=null,startedAt=0,points=[],lastAcceptedAt=0,lastDraftAt=0,recoveredNotice=false;
 const sourceData=()=>points.length<2?activeLine:{type:'FeatureCollection',features:[{type:'Feature',properties:{active:true},geometry:{type:'LineString',coordinates:points.map(p=>p.coords)}}]};
 const setMapData=()=>map?.getSource('route-track')?.setData(sourceData());
 const update=()=>{
  const recording=watchId!==null;
  card.classList.toggle('recording',recording);
  document.querySelector('#route-start').innerHTML=recording?`${icon('square')} ${copy.stop}`:`${icon('play')} ${copy.start}`;
  document.querySelector('#route-summary').textContent=recording?`${formatDistance(routeDistance(points))} · ${formatDuration(Date.now()-startedAt)} · ${points.length} ${copy.points}`:recoveredNotice?copy.recovered:copy.local;
  createIcons({icons});
 };
 const addPoint=position=>{
  if(!position?.coords||position.coords.accuracy>150)return;
  const now=position.timestamp||Date.now();
  const coords=[position.coords.longitude,position.coords.latitude];
  const previous=points.at(-1);
  if(previous&&now-lastAcceptedAt<3000&&distanceMeters(previous.coords,coords)<4)return;
  points.push({coords,accuracy:Math.round(position.coords.accuracy),timestamp:now});lastAcceptedAt=now;
  if(points.length>=2&&Date.now()-lastDraftAt>=DRAFT_INTERVAL){lastDraftAt=Date.now();saveDraft({startedAt,points});}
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
   await requestLocation();startedAt=Date.now();points=[];lastAcceptedAt=0;lastDraftAt=0;recoveredNotice=false;clearDraft();setMapData();
   watchId=await Geolocation.watchPosition({enableHighAccuracy:true,maximumAge:2000,timeout:15000},(position,error)=>{if(position)addPoint(position);if(error)document.querySelector('#route-summary').textContent=copy.waiting});
   update();
  }catch{panel(copy.notStarted,`<p>${copy.notStartedText}</p>`)}
  finally{button.disabled=false}
 };
 const stop=async()=>{
  const id=watchId;watchId=null;if(id!==null)await Geolocation.clearWatch({id:String(id)}).catch(()=>{});
  const endedAt=Date.now();
  if(points.length>=2){
   const route={id:crypto.randomUUID?.()||String(endedAt),name:`${copy.name} ${new Date(startedAt).toLocaleDateString(language)}`,startedAt,endedAt,points};
   const routes=readRoutes();routes.unshift(route);
   if(!writeRoutes(routes)){
    // Keep the draft so the track is not lost, and offer to send it right away.
    saveDraft({startedAt,points});
    panel(copy.notSaved,`<p>${copy.storageFull}</p><button class="details-button" id="share-unsaved">${copy.shareNow} ${icon('share-2')}</button><button class="details-button" id="open-routes">${copy.routes} ${icon('chevron-right')}</button>`);
    document.querySelector('#share-unsaved').onclick=()=>shareRoute(route);
    document.querySelector('#open-routes').onclick=openLibrary;
    update();return;
   }
   clearDraft();
   panel(copy.saved,`<div class="route-saved"><b>${formatDistance(routeDistance(points))}</b><span>${formatDuration(endedAt-startedAt)} · ${points.length} GPS ${copy.points}</span><p>${copy.savedText}</p><button class="details-button" id="open-routes">${copy.routes} ${icon('chevron-right')}</button></div>`);
   document.querySelector('#open-routes').onclick=openLibrary;
  }else{clearDraft();panel(copy.notSaved,`<p>${copy.tooFew}</p>`);}
  update();
 };
 const shareRoute=async route=>{
  const geo=JSON.stringify(routeGeoJSON(route),null,2);
  const blob=new Blob([geo],{type:'application/geo+json'});
  const file=new File([blob],`${(route.name.replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'')||'route')}.geojson`,{type:'application/geo+json'});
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
  panel(copy.routes,routes.length?`<p class="route-privacy">${copy.privacy}</p><div class="route-list">${routes.map((r,i)=>`<article class="route-row"><div><b>${escapeHtml(r.name)}</b><span>${new Date(r.startedAt).toLocaleString(language)} · ${formatDistance(routeDistance(r.points))} · ${formatDuration(routeDuration(r))}</span></div><button data-route-share="${i}" aria-label="${copy.share}">${icon('share-2')}</button><button data-route-delete="${i}" aria-label="${copy.remove}">${icon('trash-2')}</button></article>`).join('')}</div>`:'<div class="empty-routes">'+icon('route')+`<b>${copy.empty}</b><p>${copy.emptyText}</p></div>`);
  createIcons({icons});
  document.querySelectorAll('[data-route-share]').forEach(b=>b.onclick=()=>shareRoute(routes[Number(b.dataset.routeShare)]));
  document.querySelectorAll('[data-route-delete]').forEach(b=>b.onclick=()=>{
   // Two taps: the first arms the button for 4 seconds, the second deletes.
   if(b.dataset.armed!=='1'){b.dataset.armed='1';b.classList.add('confirm-delete');b.textContent=copy.deleteConfirm;setTimeout(()=>{if(b.isConnected&&b.dataset.armed==='1'){b.dataset.armed='';b.classList.remove('confirm-delete');b.innerHTML=icon('trash-2');createIcons({icons});}},4000);return;}
   routes.splice(Number(b.dataset.routeDelete),1);writeRoutes(routes);openLibrary();
  });
 }
 document.querySelector('#route-start').onclick=()=>watchId===null?start():stop();
 document.querySelector('#route-library').onclick=openLibrary;
 window.addEventListener('detect-language-change',event=>{language=event.detail?.language||'en';copy=copies[language]||copies.en;card.querySelector('.route-card-copy b').textContent=copy.title;document.querySelector('#route-library').setAttribute('aria-label',copy.library);update();});
 const restoreRoute=()=>{if(!map.getSource('route-track'))map.addSource('route-track',{type:'geojson',data:activeLine});if(!map.getLayer('route-track-shadow'))map.addLayer({id:'route-track-shadow',type:'line',source:'route-track',paint:{'line-color':'#fff','line-width':8,'line-opacity':.75}});if(!map.getLayer('route-track-line'))map.addLayer({id:'route-track-line',type:'line',source:'route-track',paint:{'line-color':'#1677ff','line-width':5,'line-opacity':.9}});setMapData()};
 if(map){map.on('load',restoreRoute);map.on('style.load',restoreRoute);if(map.isStyleLoaded())restoreRoute();}
 window.addEventListener('beforeunload',()=>{if(watchId!==null)Geolocation.clearWatch({id:String(watchId)}).catch(()=>{})});
 update();
 const draft=readDraft();
 if(draft){
  const endedAt=draft.points.at(-1).timestamp||draft.startedAt;
  const routes=readRoutes();
  routes.unshift({id:crypto.randomUUID?.()||String(endedAt),name:`${copy.name} ${new Date(draft.startedAt).toLocaleDateString(language)} · ${copy.recoveredName}`,startedAt:draft.startedAt,endedAt,points:draft.points});
  if(writeRoutes(routes)){clearDraft();recoveredNotice=true;update();}
 }
 return {openLibrary,readRoutes};
}
