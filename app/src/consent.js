export const TERMS_VERSION='2026-09-16.2';
export const APP_VERSION='0.4.17-beta';
export const APP_BUILD=21;
export const COPYRIGHT='© 2026 Denis Ugarov';
export const CONSENT_KEY='detect-terms-acceptance';
export function readConsent(storage){
 try{const value=JSON.parse(storage.getItem(CONSENT_KEY));return value?.version===TERMS_VERSION&&value?.accepted===true&&typeof value.acceptedAt==='string'&&Number.isFinite(Date.parse(value.acceptedAt))?value:null;}catch{return null;}
}
export function recordConsent(storage,language,now=new Date()){
 const value={version:TERMS_VERSION,accepted:true,acceptedAt:now.toISOString(),language};
 try{storage.setItem(CONSENT_KEY,JSON.stringify(value));return true;}catch{return false;}
}
