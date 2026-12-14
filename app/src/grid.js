import {bbox,toMercator,toWgs84,polygon,booleanIntersects} from '@turf/turf';

// Nested powers of two share one global origin; cells never drift when panning.
export function cellSizeForZoom(zoom){
 if(zoom<8)return 4096;if(zoom<10)return 2048;if(zoom<12)return 1024;
 if(zoom<14)return 256;if(zoom<16)return 64;if(zoom<18)return 16;return 8;
}
export function adaptiveGrid(zones,zoom,viewport){
 const step=cellSizeForZoom(zoom);const cells=new Map();
 let clip;
 if(viewport)clip=bbox(toMercator(polygon([[[viewport[0],viewport[1]],[viewport[2],viewport[1]],[viewport[2],viewport[3]],[viewport[0],viewport[3]],[viewport[0],viewport[1]]]])));
 for(const zone of zones.features){
  const extent=bbox(toMercator(zone));
  const bounds=clip?[Math.max(extent[0],clip[0]),Math.max(extent[1],clip[1]),Math.min(extent[2],clip[2]),Math.min(extent[3],clip[3])]:extent;
  if(bounds[0]>bounds[2]||bounds[1]>bounds[3])continue;
  const x0=Math.floor(bounds[0]/step),x1=Math.floor(bounds[2]/step),y0=Math.floor(bounds[1]/step),y1=Math.floor(bounds[3]/step);
  if((x1-x0+1)*(y1-y0+1)>30000)throw new Error('Grid viewport is too large');
  for(let xi=x0;xi<=x1;xi++)for(let yi=y0;yi<=y1;yi++){
   const key=`${step}:${xi}:${yi}`;const x=xi*step,y=yi*step;
   const cell=toWgs84(polygon([[[x,y],[x+step,y],[x+step,y+step],[x,y+step],[x,y]]]));
   if(!booleanIntersects(cell,zone))continue;
   if(!cells.has(key)){cell.properties={id:key,categories:[],zoneIds:[]};cells.set(key,cell);}
   const props=cells.get(key).properties;
   if(!props.categories.includes(zone.properties.category))props.categories.push(zone.properties.category);
   if(!props.zoneIds.includes(zone.properties.id))props.zoneIds.push(zone.properties.id);
  }
 }
 return {type:'FeatureCollection',features:[...cells.values()]};
}
