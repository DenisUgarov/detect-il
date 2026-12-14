export const temporarySources=[
 {id:'oref',name:'Пикуд ха-Ореф · указания для населения',url:'https://www.oref.org.il/heb',kind:'civil-defense',status:'Географический поток не подключён'},
 {id:'idf-order',name:'ЦАХАЛ · приказ 26/2026, опубликован 27.07.2026',url:'https://www.idf.il/אתרי-יחידות/פיקוד-הדרום/כל-הכתבות/2026/צו-אלוף-לסגירת-שטח-יולי-2026/',kind:'closure-order',status:'Справка: карта-приложение не оцифрована; сроки и текущий статус не подтверждены'},
 {id:'idf-entry',name:'ЦАХАЛ · согласование входа в зоны стрельб',url:'https://www.idf.il/אתרי-יחידות/ענף-תשתיות-ופריסה/מפת-שטחי-אש/',kind:'entry-instructions',status:'Правила входа, не поток оперативных закрытий'}
];
export function temporalStatus(properties,now=Date.now()){
 const start=Date.parse(properties.startsAt),end=Date.parse(properties.endsAt);
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return 'unknown';
 if(now<start)return 'scheduled';if(now>=end)return 'expired';return 'active';
}
export function zoneCurrent(zone,now=Date.now()){return !zone.properties.temporary||['active','unknown'].includes(temporalStatus(zone.properties,now));}
const demoClock=Date.now();
export const temporaryDemo={type:'Feature',properties:{id:'t',title:'Учебные временные учения',category:'military',demo:true,temporary:true,eventKind:'exercise',startsAt:new Date(demoClock-3600000).toISOString(),endsAt:new Date(demoClock+7200000).toISOString(),orderNumber:null,verified:false,source:'Учебная геометрия и расписание'},geometry:{type:'Polygon',coordinates:[[[34.826,32.108],[34.84,32.108],[34.84,32.12],[34.826,32.12],[34.826,32.108]]]}};
