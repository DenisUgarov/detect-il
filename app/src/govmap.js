import proj4 from 'proj4';

export const GOVMAP_LAYER = '246737';
export const GOVMAP_LAYERS = {
  antiquities: GOVMAP_LAYER,
  firing: '243555',
  nature: '216477',
  shelters: '226453',
};
export const DEFAULT_GOVMAP_LAYERS = ['antiquities', 'firing'];
const israeliGrid = '+proj=tmerc +lat_0=31.7343936111111 +lon_0=35.2045169444444 +k=1.0000067 +x_0=219529.584 +y_0=626907.39 +ellps=GRS80 +towgs84=23.772,17.49,17.859,-0.3132,-1.85274,1.67299,-5.4262 +units=m +no_defs';


export function validCoordinates(coords) {
  return Array.isArray(coords) && coords.length === 2 &&
    Number.isFinite(coords[0]) && Number.isFinite(coords[1]) &&
    coords[0] >= 34 && coords[0] <= 36 && coords[1] >= 29 && coords[1] <= 34;
}

export function govMapUrl(coords, zoom = 8, {embed = false, layers = DEFAULT_GOVMAP_LAYERS} = {}) {
  const params = new URLSearchParams({
    b: '1',
    bb: '1',
    zb: '1',
    rb: '1',
    in: '1',
  });
  const layerIds = Object.keys(GOVMAP_LAYERS).filter(key => layers.includes(key)).map(key => GOVMAP_LAYERS[key]);
  if (layerIds.length) params.set('lay', layerIds.join(','));
  if (validCoordinates(coords)) {
    const [east, north] = proj4('WGS84', israeliGrid, coords);
    params.set('c', `${Math.round(east)},${Math.round(north)}`);
    params.set('z', String(Number.isFinite(zoom) ? Math.max(0, Math.min(12, Math.round(zoom))) : 8));
    params.set('mk', '1');
  }
  if (embed) params.set('AllowDrag', '1');
  return `https://www.govmap.gov.il/${embed ? 'map.html' : ''}?${params.toString()}`;
}

export function loadSavedPosition(storage) {
  try {
    const value = JSON.parse(storage.getItem('detect-last-position'));
    return validCoordinates(value) ? value : null;
  } catch {
    return null;
  }
}

export function savePosition(storage, coords) {
  if (!validCoordinates(coords)) return false;
  try {
    storage.setItem('detect-last-position', JSON.stringify(coords));
    return true;
  } catch {
    return false;
  }
}
