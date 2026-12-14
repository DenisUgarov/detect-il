// SYNTHETIC DATA for interface review. These are NOT official archaeological/military boundaries.
import {temporaryDemo} from './temporary.js';
const zone = (id, title, category, ring) => ({type:'Feature',properties:{id,title,category,demo:true,source:'Учебная геометрия · не данные ведомства'},geometry:{type:'Polygon',coordinates:[ring]}});
export const demoZones = {type:'FeatureCollection',features:[
  zone('a','Учебная зона A','antiquities',[[34.807,32.102],[34.822,32.102],[34.822,32.119],[34.815,32.122],[34.807,32.114],[34.807,32.102]]),
  zone('b','Учебная зона B','military',[[34.84,32.082],[34.862,32.082],[34.862,32.1],[34.848,32.105],[34.84,32.097],[34.84,32.082]]),
  zone('c','Учебная зона C','nature',[[34.785,32.137],[34.799,32.137],[34.799,32.148],[34.785,32.148],[34.785,32.137]]),
  zone('m','Учебный сценарий минного поля','mines',[[34.812,32.114],[34.82,32.114],[34.82,32.12],[34.812,32.12],[34.812,32.114]]),
  temporaryDemo
]};
