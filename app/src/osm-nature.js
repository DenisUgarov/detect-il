import {bbox, booleanIntersects, booleanPointInPolygon, buffer, point} from '@turf/turf';
import data from './data/osm-nature.json' with {type:'json'};

export const osmNature = data;
export const osmAttribution = '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors · ODbL</a>';
const officialParks = 'https://www.parks.org.il/govmap/';
const indexedAreas = data.features.map(feature => ({feature, bounds: bbox(feature)}));

export function assessNature(coords, {accuracy=0, timestamp=Date.now(), now=Date.now()}={}) {
 if(!Array.isArray(coords)||coords.length!==2||!coords.every(Number.isFinite)||
    Math.abs(coords[0])>180||Math.abs(coords[1])>90||!Number.isFinite(accuracy)||
    accuracy<0||!Number.isFinite(timestamp)||now-timestamp>60000||timestamp>now+5000) return null;

 const location=point(coords);
 const area=accuracy>0?buffer(location,accuracy/1000,{units:'kilometers',steps:32}):location;
 if(!area)return null;
 const [west,south,east,north]=bbox(area);
 let near=false;
 for(const {feature,bounds:[left,bottom,right,top]} of indexedAreas){
  if(left>east||right<west||bottom>north||top<south)continue;
  if(booleanPointInPolygon(location,feature))return 'inside';
  if(accuracy>0&&booleanIntersects(area,feature))near=true;
 }
 return near?'near':null;
}

const translations={
 ru:{layer:'Природные территории · справочно',legend:'Голубой — природные границы OSM',inside:'Природная территория по карте OSM',near:'Рядом с природной территорией OSM',badge:'Древности Хайфы · природа OSM',date:'Дата выгрузки',check:'Сверить с Управлением природы и парков',hint:'Границы OpenStreetMap могут быть неточными, устаревшими или неполными. Перед поиском проверьте действующие правила и разрешения. Отсутствие отметки не означает, что поиск разрешён или безопасен.'},
 en:{layer:'Natural areas · reference',legend:'Cyan — OSM natural areas',inside:'Natural area mapped by OSM',near:'Near an OSM natural area',badge:'Haifa antiquities · OSM nature',date:'Extract date',check:'Check the Nature and Parks Authority map',hint:'OpenStreetMap boundaries may be inaccurate, outdated or incomplete. Check current rules and permissions before detecting. No mark does not imply permission or safety.'},
 he:{layer:'שטחים טבעיים · מידע לעיון',legend:'תכלת — גבולות טבע מ־OSM',inside:'שטח טבעי המסומן ב־OSM',near:'ליד שטח טבעי המסומן ב־OSM',badge:'עתיקות חיפה · טבע OSM',date:'תאריך ייצוא',check:'בדיקה במפת רשות הטבע והגנים',hint:'גבולות OpenStreetMap עלולים להיות שגויים, מיושנים או חלקיים. יש לבדוק את הכללים וההיתרים העדכניים לפני חיפוש. היעדר סימון אינו מעיד על היתר או על בטיחות.'},
 ar:{layer:'المناطق الطبيعية · للمراجعة',legend:'سماوي — حدود طبيعية من OSM',inside:'منطقة طبيعية مرسومة في OSM',near:'بالقرب من منطقة طبيعية في OSM',badge:'آثار حيفا · طبيعة OSM',date:'تاريخ التصدير',check:'تحقق من خريطة سلطة الطبيعة والحدائق',hint:'قد تكون حدود OpenStreetMap غير دقيقة أو قديمة أو ناقصة. تحقق من القواعد والتصاريح الحالية قبل البحث. غياب العلامة لا يعني السماح أو الأمان.'}
};

export function natureCopy(language){
 return translations[language]??translations.en;
}

export function natureReferences(language){
 const copy=natureCopy(language);
 return `<article class="source-row"><b>${copy.layer}</b><p>${copy.hint}</p><p>${copy.date} · <time datetime="${data.snapshot}" dir="ltr">${data.snapshot}</time></p><a href="${officialParks}" target="_blank" rel="noopener">${copy.check} ↗</a>${osmAttribution}<a href="https://download.geofabrik.de/asia/israel-and-palestine.html" target="_blank" rel="noopener">Geofabrik ↗</a></article>`;
}
