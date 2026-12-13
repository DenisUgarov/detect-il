const liberty='https://tiles.openfreemap.org/styles/liberty';
const sentinelSource={
 type:'raster',
 tiles:['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
 tileSize:256,
 maxzoom:13,
 attribution:'<a href="https://cloudless.eox.at/">Sentinel-2 cloudless</a> by EOX IT Services GmbH · Contains modified Copernicus Sentinel data 2016 &amp; 2017 · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>'
};

export const baseMaps={
 cartography:'https://tiles.openfreemap.org/styles/positron',
 streets:liberty,
 satellite:{version:8,sources:{imagery:sentinelSource},layers:[{id:'imagery',type:'raster',source:'imagery'}]},
 topo:liberty,
 hybrid:liberty
};
export const demSource={type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],tileSize:256,encoding:'terrarium',maxzoom:15,attribution:'<a href="https://registry.opendata.aws/terrain-tiles/">Mapzen Terrain Tiles</a> · SRTM and other sources'};

const settingsKey='detect-basemap';
export function readBasemapSettings(storage){
 try{
  const saved=JSON.parse(storage.getItem(settingsKey));
  return {
   base:Object.hasOwn(baseMaps,saved?.base)?saved.base:'topo',
   imagery:Number.isInteger(saved?.imagery)&&saved.imagery>=0&&saved.imagery<=100?saved.imagery:65
  };
 }catch{return {base:'topo',imagery:65};}
}
export function saveBasemapSettings(storage,settings){
 try{storage.setItem(settingsKey,JSON.stringify(settings));}catch{}
}

export const hybridLayer='hybrid-imagery';
export function imageryOpacity(percent){
 const opacity=percent/100;
 return ['interpolate',['linear'],['zoom'],0,opacity,13,opacity,16,0];
}
export function addHybridImagery(map,percent){
 const layers=map.getStyle().layers;
 const before=layers.find(layer=>layer['source-layer']==='transportation'||layer.type==='symbol');
 map.addSource(hybridLayer,sentinelSource);
 map.addLayer({
  id:hybridLayer,type:'raster',source:hybridLayer,maxzoom:16,
  paint:{'raster-opacity':imageryOpacity(percent)}
 },before?.id);
 // Liberty's amber roads and the orange restriction outlines need distinct colors.
 const majorRoad=/^(road|bridge|tunnel)_(motorway(_link)?|link|trunk_primary|secondary_tertiary)(_casing)?$/;
 for(const {id,type} of layers){
  if(type==='line'&&majorRoad.test(id)){
   map.setPaintProperty(id,'line-color',id.endsWith('_casing')?'#77808d':'#f0efeb');
  }
 }
}
