function parts(version){return String(version).replace(/[^0-9.].*$/,'').split('.').map(n=>Number(n)||0)}
export function isNewer(candidate,current){
 const a=parts(candidate),b=parts(current),length=Math.max(a.length,b.length);
 for(let i=0;i<length;i++){if((a[i]||0)!==(b[i]||0))return (a[i]||0)>(b[i]||0)}
 return false;
}
