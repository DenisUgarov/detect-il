import {TERMS_VERSION,APP_VERSION,COPYRIGHT,readConsent,recordConsent} from './consent.js';
import {termsCopy,termsLanguages} from './terms-copy.js';
import './terms.css';
import {themeButton} from './theme.js';
function storage(){try{return localStorage;}catch{return null;}}
export function showTerms({required=false,language='ru'}={}){
 let locale=termsCopy[language]?language:'en';
 const node=document.createElement('section');node.className='legal-screen';node.setAttribute('role','dialog');node.setAttribute('aria-modal','true');node.setAttribute('aria-labelledby','terms-title');
 const app=document.querySelector('#app');const wasInert=app.inert;app.inert=true;const oldFocus=document.activeElement;document.body.append(node);
 return new Promise(resolve=>{
  const finish=()=>{node.remove();app.inert=wasInert;oldFocus?.focus();resolve(true);};
  function render(declined=false){
   const c=termsCopy[locale];node.dir=['he','ar'].includes(locale)?'rtl':'ltr';node.lang=locale;
   node.innerHTML=`<div class="legal-container"><header class="legal-brand"><span class="legal-logo" aria-hidden="true">◎</span><div><b>Detect Israel</b><small>${APP_VERSION}</small></div><select id="terms-language" aria-label="Language / Язык">${Object.entries(termsLanguages).map(([key,name])=>`<option value="${key}" ${key===locale?'selected':''}>${name}</option>`).join('')}</select></header><div class="legal-hero"><span class="legal-beta">${c.beta}</span><h1 id="terms-title">${declined?c.closed:required?c.title:c.about}</h1><p>${c.intro}</p></div>${declined?`<button class="legal-primary" id="terms-review">${c.review}</button>`:`<div class="legal-text" tabindex="0" aria-label="${c.subtitle}">${c.paragraphs.map((p,i)=>`<article><h2><span>${String(i+1).padStart(2,'0')}</span>${c.headings[i]}</h2><p>${p}</p></article>`).join('')}<p class="legal-version">${c.version} ${TERMS_VERSION}</p></div><footer class="legal-actions">${required?`<label class="legal-consent"><input type="checkbox" id="terms-agree"><span>${c.checkbox}</span></label><button class="legal-primary" id="terms-accept" disabled>${c.continue} <span aria-hidden="true">→</span></button><button class="legal-decline" id="terms-decline">${c.decline}</button>`:`<button class="legal-primary" id="terms-close">${c.close}</button>`}</footer>`}<div class="legal-copyright"><b>${COPYRIGHT}</b><p>${c.rights}</p></div></div>`;
   node.querySelector('#terms-language').onchange=e=>{locale=e.target.value;render(declined);};
   node.querySelector('.legal-brand').append(themeButton(locale));
   if(declined){node.querySelector('#terms-review').onclick=()=>render();return;}
   if(required){
    const agree=node.querySelector('#terms-agree'),accept=node.querySelector('#terms-accept');agree.onchange=()=>{accept.disabled=!agree.checked;};
    accept.onclick=()=>{if(!agree.checked)return;recordConsent(storage(),locale);try{localStorage.setItem('detect-language',locale);}catch{}finish();};
    node.querySelector('#terms-decline').onclick=()=>render(true);
   }else node.querySelector('#terms-close').onclick=finish;
  }
  node.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!required)finish();
   if(e.key==='Tab'){const focusable=[...node.querySelectorAll('button:not(:disabled),select,input,[tabindex="0"]')];const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}
  });render();node.querySelector('#terms-language').focus();
 });
}
export async function ensureTerms(){if(readConsent(storage()))return true;let language='ru';try{language=localStorage.getItem('detect-language')??'ru';}catch{}return showTerms({required:true,language});}
