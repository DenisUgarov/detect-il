import {APP_VERSION,APP_BUILD} from './consent.js';
import {checkAndroidUpdate,rawVersionUrl,releaseVersionUrl} from './update-channel.js';
import {updateCopy,installGuide,downloadCopy} from './update-copy.js';
import {Capacitor,CapacitorHttp,registerPlugin} from '@capacitor/core';
import './update-manager.css';

const native=Capacitor.isNativePlatform();
const updateDownloads=registerPlugin('UpdateDownloads');

async function readVersion(url){
 const headers={Accept:'application/json'};
 const requestUrl=new URL(url);
 requestUrl.searchParams.set('check',String(Date.now()));
 if(native){
  const response=await CapacitorHttp.get({url:requestUrl.href,headers:{...headers,'Cache-Control':'no-cache'},responseType:'text',connectTimeout:6000,readTimeout:8000});
  if(response.status!==200)throw new Error(`HTTP ${response.status}`);
  return response.data;
 }
 const response=await fetch(requestUrl,{headers,cache:'no-store',signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw new Error(`HTTP ${response.status}`);
 return response.text();
}

export function installUpdateManager({panel,platform}){
 const host=document.querySelector('.app-about');
 if(!host)return;
 let language='ru';try{language=localStorage.getItem('detect-language')||'ru'}catch{}
 let copy=updateCopy(language);
 const button=document.createElement('button');button.className='update-status';button.type='button';button.innerHTML=`<span>↻</span><b>${copy.label}</b><small>${copy.idle}</small>`;
 host.after(button);
 const show=(title,body)=>panel(title,body);
 async function downloadOnAndroid(current,{version,url},download){
  show(copy.title,`${current}<p>${copy.available.replace('{version}',version)}</p>
   <p id="apk-download-status" role="status"></p>
   <button type="button" id="open-downloads" class="gps update-download" hidden></button>
   <div id="download-fallback" hidden>${download}</div>`);
  const status=document.querySelector('#apk-download-status');
  const open=document.querySelector('#open-downloads');
  const fallback=document.querySelector('#download-fallback');
  const words=downloadCopy(language);
  const showFallback=message=>{
   status.textContent=message;
   fallback.hidden=false;
  };
  open.textContent=words.open;
  open.onclick=async()=>{
   try{await updateDownloads.openDownloads();}
   catch{status.textContent=installGuide(language);}
  };
  const renderState=state=>{
   if(state==='ready'){
    status.textContent=`${words.ready} · DetectIsrael-${version}.apk`;
    open.hidden=false;
    return;
   }
   if(state!=='downloading'){
    showFallback(state==='unsupported'?'':words.failed);
    return;
   }
   status.textContent=words.running;
   setTimeout(async()=>{
    if(!status.isConnected||status.closest('[hidden]'))return;
    try{renderState((await updateDownloads.status({version})).status);}
    catch{showFallback(words.failed);}
   },1200);
  };
  try{renderState((await updateDownloads.start({version,url})).status);}
  catch{showFallback(words.failed);}
 }
 async function check(){
  button.disabled=true;button.querySelector('small').textContent=copy.checking;
  try{
   const current=`<p>${copy.current} <b dir="ltr">${APP_VERSION} (${APP_BUILD})</b></p>`;
   if(platform==='ios'){
    button.querySelector('small').textContent='TestFlight';
    show(copy.title,`${current}<p><a href="https://testflight.apple.com/">${copy.testflight} ↗</a></p>`);
    return;
   }
   const endpoints=native?[releaseVersionUrl,rawVersionUrl]:[rawVersionUrl];
   const result=await checkAndroidUpdate(APP_VERSION,endpoints,readVersion);
   if(result.status==='upToDate'){
    button.querySelector('small').textContent=copy.upToDate;
    show(copy.title,`${current}<p>${copy.upToDate}</p>`);
    return;
   }
   // Use same-window navigation on Android so Capacitor dispatches the HTTPS link
   // to the system browser. A new window can be ignored by the native WebView.
   const target=native?'':' target="_blank" rel="noopener"';
   const download=`<a class="gps update-download" href="${result.url}"${target}>${copy.download} ↗</a><p>${installGuide(language)}</p>`;
   if(result.status==='unavailable'){
    button.querySelector('small').textContent=copy.disconnected;
    show(copy.title,`${current}<p>${copy.failed}</p>${download}`);
    return;
   }
   button.querySelector('small').textContent=copy.available.replace('{version}',result.version);
   if(platform==='android'&&native&&Capacitor.isPluginAvailable('UpdateDownloads')){
    await downloadOnAndroid(current,result,download);
   }else show(copy.title,`${current}<p>${copy.available.replace('{version}',result.version)}</p>${download}`);
  }finally{button.disabled=false}
 }
 button.onclick=check;
 window.addEventListener('detect-language-change',event=>{language=event.detail?.language||'en';copy=updateCopy(language);button.querySelector('b').textContent=copy.label;button.querySelector('small').textContent=copy.idle;});
}
