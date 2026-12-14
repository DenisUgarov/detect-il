import {booleanPointInPolygon, point, buffer, booleanIntersects, bbox, toMercator, toWgs84, polygon} from '@turf/turf';
import {zoneCurrent} from './temporary.js';

export function squaresFor(zones, size = 0.25) {
  if(!Number.isFinite(size)||size<=0)throw new Error('Invalid cell size');
  const result = [];
  const step=size*1000; // Web Mercator meters: stable, visibly square cells on a north-up map.
  for (const zone of zones.features) {
    const [xmin,ymin,xmax,ymax]=bbox(toMercator(zone));
    for(let x=Math.floor(xmin/step)*step;x<=xmax;x+=step)for(let y=Math.floor(ymin/step)*step;y<=ymax;y+=step){
      const cell=toWgs84(polygon([[[x,y],[x+step,y],[x+step,y+step],[x,y+step],[x,y]]]));
      if (booleanIntersects(cell, zone)) {
        cell.properties = {...zone.properties}; result.push(cell);
      }
    }
  }
  return {type:'FeatureCollection', features:result};
}

// Original polygons determine results. The visual grid is never used for legal decisions.
export function evaluatePosition(coords, zones, {accuracy=0, timestamp=Date.now(), demo=false, now=Date.now()}={}) {
  if (!Array.isArray(coords) || coords.length !== 2 || !coords.every(Number.isFinite) || Math.abs(coords[0])>180 || Math.abs(coords[1])>90 || !Number.isFinite(accuracy) || accuracy<0) return {state:'unknown',reason:'Некорректные координаты или точность GPS',matches:[]};
  const p = point(coords);
  zones={...zones,features:zones.features.filter(z=>zoneCurrent(z,now))};
  const matches = zones.features.filter(z=>booleanPointInPolygon(p,z));
  if (demo) {
    const area=accuracy>0?buffer(p,accuracy/1000,{units:'kilometers'}):p;
    const touching=zones.features.filter(z=>booleanIntersects(area,z));
    const hazards=touching.filter(z=>z.properties.category==='mines');
    return {state:hazards.length?'demo-danger':matches.length?'demo-blocked':'demo-unknown',reason:hazards.length?'Учебный сценарий взрывоопасной территории':matches.length?'Точка внутри учебной зоны':'Вне учебных зон',matches:touching,nearby:hazards.length>0&&!hazards.some(z=>booleanPointInPolygon(p,z))};
  }
  // Fail closed until authoritative datasets and their coverage are supplied.
  if (now-timestamp>60000 || timestamp>now+5000) return {state:'unknown',reason:'Позиция GPS устарела. Обновите местоположение.',matches:[]};
  const area = accuracy>0 ? buffer(p, accuracy/1000, {units:'kilometers'}) : p;
  const touching = zones.features.filter(z=>booleanIntersects(area,z));
  return {state:'unknown',reason:touching.length?'Возможное пересечение с зоной. Официальные данные не подключены.':'Официальные данные не подключены. Законность поиска не подтверждена.',matches:touching};
}
