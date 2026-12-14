import './theme.css';
export const themeModes=['light','dark','system'];
export function resolveTheme(mode,systemDark){return mode==='dark'||mode==='system'&&systemDark?'dark':'light';}
const system=matchMedia('(prefers-color-scheme: dark)');
let mode='system';try{const saved=localStorage.getItem('detect-theme');if(themeModes.includes(saved))mode=saved;}catch{}
function apply(){const next=resolveTheme(mode,system.matches),changed=document.documentElement.dataset.theme!==next;document.documentElement.dataset.theme=next;document.documentElement.dataset.themeMode=mode;if(changed)window.dispatchEvent(new CustomEvent('detect-theme-change'));}
apply();system.addEventListener('change',apply);
export function setTheme(value){if(!themeModes.includes(value))return;mode=value;try{localStorage.setItem('detect-theme',value);}catch{}apply();}
export const themeCopy={ru:['Тема оформления','Светлая','Тёмная','Как в системе'],en:['Appearance','Light','Dark','System'],he:['מראה','בהיר','כהה','לפי המערכת'],ar:['المظهر','فاتح','داكن','حسب النظام']};
Object.assign(themeCopy,{fr:['Apparence','Clair','Sombre','Système'],es:['Apariencia','Claro','Oscuro','Sistema'],yi:['אויסזען','ליכטיק','טונקל','לויט דער סיסטעם'],am:['ገጽታ','ብርሃን','ጨለማ','እንደ ስርዓቱ'],uk:['Тема оформлення','Світла','Темна','Як у системі'],ro:['Aspect','Luminos','Întunecat','Sistem'],fil:['Tema','Maliwanag','Madilim','Sistema'],th:['ธีม','สว่าง','มืด','ตามระบบ'],ne:['रूप','उज्यालो','अँध्यारो','प्रणालीअनुसार'],hi:['थीम','हल्का','गहरा','सिस्टम के अनुसार'],ti:['ገጽታ','ብርሃን','ጸልማት','ከም ስርዓቱ'],si:['තේමාව','ආලෝක','අඳුරු','පද්ධතිය අනුව'],ta:['தோற்றம்','வெளிர்','இருள்','அமைப்பின்படி']});
export function themeButton(language='ru'){
 const c=themeCopy[language]??themeCopy.en,button=document.createElement('button');button.className='iconbutton theme-button';button.type='button';button.textContent='◐';button.setAttribute('aria-label',c[0]);button.title=c[0];
 button.onclick=()=>{
  document.querySelector('.theme-menu')?.remove();const menu=document.createElement('section');menu.className='theme-menu';menu.dir=['he','ar','yi'].includes(language)?'rtl':'ltr';menu.setAttribute('role','dialog');menu.setAttribute('aria-label',c[0]);menu.innerHTML=`<b>${c[0]}</b>${themeModes.map((key,i)=>`<button data-theme-mode="${key}" aria-pressed="${mode===key}"><span>${['☀','☾','◐'][i]}</span>${c[i+1]}<span>${mode===key?'✓':''}</span></button>`).join('')}`;document.body.append(menu);
  const close=()=>{menu.remove();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);};const outside=e=>{if(!menu.contains(e.target)&&e.target!==button)close();};const escape=e=>{if(e.key==='Escape'){close();button.focus();}};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  for(const choice of menu.querySelectorAll('[data-theme-mode]'))choice.onclick=()=>{setTheme(choice.dataset.themeMode);close();button.focus();};menu.querySelector('button')?.focus();
 };
 return button;
}
