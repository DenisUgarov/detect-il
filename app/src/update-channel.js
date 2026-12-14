import {isNewer} from './version.js';

const releases='https://github.com/DenisUgarov/detect-il/releases';
export const rawVersionUrl='https://raw.githubusercontent.com/DenisUgarov/detect-il/main/updates/latest.json';
export const releaseVersionUrl=`${releases}/latest/download/latest.json`;
export const latestApkUrl=`${releases}/latest/download/DetectIsrael.apk`;
const versionPattern=/^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})-beta$/;

export function evaluateUpdate(current, payload){
 const metadata=typeof payload==='string'?JSON.parse(payload):payload;
 const version=metadata?.version;
 const nextParts=typeof version==='string'&&versionPattern.exec(version);
 const currentParts=versionPattern.exec(current);
 if(metadata?.schema!==1||!nextParts||!currentParts)throw new Error('Invalid version file');
 for(let i=1;i<=3;i++){
  const difference=Number(nextParts[i])-Number(currentParts[i]);
  if(difference<0)throw new Error('Version file is older than this installation');
  if(difference>0){
   const filename=`DetectIsrael-${version}.apk`;
   const asset=metadata.asset===filename?filename:'DetectIsrael.apk';
   return {status:'available',version,url:`${releases}/download/v${nextParts.slice(1).join('.')}/${asset}`};
  }
 }
 return {status:'upToDate',version};
}

export async function checkAndroidUpdate(current,endpoints,read){
 const results=await Promise.allSettled(endpoints.map(async endpoint=>evaluateUpdate(current,await read(endpoint))));
 let latest;
 for(const result of results){
  if(result.status==='fulfilled'&&(!latest||isNewer(result.value.version,latest.version)))latest=result.value;
 }
 return latest??{status:'unavailable',url:latestApkUrl};
}
