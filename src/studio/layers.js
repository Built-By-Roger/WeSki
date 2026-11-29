// Map Studio background layers (docs/MAP_STUDIO.md). Photos and terrain come straight from public map services into
// the owner's browser; the map's own terrain and tree cover come from the mountain's files and are drawn here, tile by
// tile, through the map's own projection (resort.json "proj"), so they sit exactly where the build put them.
import L from 'leaflet';
import { Geo } from '../geo.js';

/** Web Mercator tile -> [west, south, east, north] in metres (EPSG:3857), for ArcGIS exportImage. */
function tileBox3857(coords, size = 256) {
  const R = 6378137, world = 2 * Math.PI * R, n = 2 ** coords.z, t = world / n;
  const west = -world / 2 + coords.x * t, north = world / 2 - coords.y * t;
  return [west, north - t, west + t, north].map((v) => v.toFixed(2)).join(',') + `&size=${size},${size}`;
}

/** An ArcGIS ImageServer drawn as map tiles (USGS NAIP photos, 3DEP terrain shading). */
const ArcTiles = L.TileLayer.extend({
  initialize(base, extra, options) { this._base = base; this._extra = extra || ''; L.TileLayer.prototype.initialize.call(this, '', options); },
  getTileUrl(coords) {
    return `${this._base}/exportImage?bbox=${tileBox3857(coords)}&bboxSR=3857&imageSR=3857&format=jpgpng&f=image${this._extra}`;
  },
});

export const HILLSHADE_FN = 'Hillshade Multidirectional';

/** The photo and terrain layers that cover a mountain in this country: [{key, name, layer, kind: 'base'|'overlay', note}]. */
export function publicLayers(region = '') {
  const r = region.toLowerCase();
  const usa = /usa|united states/.test(r), ch = /switzerland|schweiz|suisse/.test(r), fr = /france/.test(r),
    at = /austria|österreich/.test(r), jp = /japan/.test(r);
  const out = [];
  if (usa) {
    out.push({ key: 'naip', kind: 'base', name: 'Aerial photo (USDA NAIP, about 0.6 m)', note: 'summer photo; cut runs show as light strips',
      layer: new ArcTiles('https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer', '', { maxZoom: 20, maxNativeZoom: 18, attribution: 'USDA NAIP via USGS' }) });
    out.push({ key: 'usgs', kind: 'base', name: 'Aerial photo (USGS imagery)', note: 'a second photo, sometimes another year',
      layer: L.tileLayer('https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}', { maxZoom: 20, maxNativeZoom: 16, attribution: 'USGS' }) });
    out.push({ key: 'dep', kind: 'overlay', name: '1 m terrain shading (USGS 3DEP lidar)', note: 'trees removed: graded runs and cat tracks show as smooth strips',
      layer: new ArcTiles('https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer',
        `&renderingRule=${encodeURIComponent(JSON.stringify({ rasterFunction: HILLSHADE_FN }))}`, { maxZoom: 20, maxNativeZoom: 18, opacity: 0.6, attribution: 'USGS 3DEP' }) });
  }
  if (ch) {
    out.push({ key: 'swissimage', kind: 'base', name: 'Aerial photo (swisstopo SWISSIMAGE)', note: '',
      layer: L.tileLayer('https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissimage/default/current/3857/{z}/{x}/{y}.jpeg', { maxZoom: 20, maxNativeZoom: 19, attribution: '© swisstopo' }) });
    out.push({ key: 'swissrelief', kind: 'overlay', name: 'Terrain shading (swisstopo)', note: '',
      layer: L.tileLayer('https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.swissalti3d-reliefschattierung/default/current/3857/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 19, opacity: 0.55, attribution: '© swisstopo' }) });
  }
  if (fr) {
    out.push({ key: 'ign', kind: 'base', name: 'Aerial photo (IGN)', note: '',
      layer: L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ORTHOIMAGERY.ORTHOPHOTOS&STYLE=normal&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/jpeg', { maxZoom: 20, maxNativeZoom: 19, attribution: '© IGN' }) });
    out.push({ key: 'ignrelief', kind: 'overlay', name: 'Terrain shading (IGN)', note: '',
      layer: L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW&STYLE=estompage_grayscale&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&FORMAT=image/png', { maxZoom: 20, maxNativeZoom: 15, opacity: 0.55, attribution: '© IGN' }) });
  }
  if (at) {
    out.push({ key: 'basemap', kind: 'base', name: 'Aerial photo (basemap.at)', note: '',
      layer: L.tileLayer('https://mapsneu.wien.gv.at/basemap/bmaporthofoto30cm/normal/google3857/{z}/{y}/{x}.jpeg', { maxZoom: 20, maxNativeZoom: 19, attribution: 'basemap.at' }) });
  }
  if (jp) {
    out.push({ key: 'gsi', kind: 'base', name: 'Aerial photo (GSI Japan)', note: '',
      layer: L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/seamlessphoto/{z}/{x}/{y}.jpg', { maxZoom: 20, maxNativeZoom: 18, attribution: '国土地理院 GSI' }) });
  }
  out.push({ key: 'osm', kind: 'base', name: 'OpenStreetMap', note: 'the map data the runs are built from',
    layer: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 19, attribution: '© OpenStreetMap contributors' }) });
  out.push({ key: 'plain', kind: 'base', name: 'Plain background', note: '', layer: L.layerGroup() });
  out.push({ key: 'snowmap', kind: 'overlay', name: 'OpenSnowMap pistes', note: "OpenStreetMap's own drawing of the runs",
    layer: L.tileLayer('https://tiles.opensnowmap.org/pistes/{z}/{x}/{y}.png', { maxZoom: 20, maxNativeZoom: 18, attribution: 'OpenSnowMap.org' }) });
  return out;
}

/** A layer drawn pixel by pixel from the mountain's own grids: sample(x, y) in map metres -> [r, g, b, a] or null. */
const GridTiles = L.GridLayer.extend({
  initialize(geo, sample, options) { this._geo = geo; this._sample = sample; L.GridLayer.prototype.initialize.call(this, options); },
  createTile(coords) {
    const c = document.createElement('canvas'), size = this.getTileSize();
    c.width = size.x / 2; c.height = size.y / 2;     // half resolution: the grids are 7-14 m, so this is plenty
    const ctx = c.getContext('2d'), img = ctx.createImageData(c.width, c.height), map = this._map;
    const nw = coords.scaleBy(size);
    for (let j = 0; j < c.height; j++) {
      for (let i = 0; i < c.width; i++) {
        const ll = map.unproject(nw.add([i * 2 + 1, j * 2 + 1]), coords.z);
        const [x, y] = this._geo.toLocal(ll.lat, ll.lng);
        const v = this._sample(x, y);
        if (!v) continue;
        const o = (j * c.width + i) * 4;
        img.data[o] = v[0]; img.data[o + 1] = v[1]; img.data[o + 2] = v[2]; img.data[o + 3] = v[3];
      }
    }
    ctx.putImageData(img, 0, 0);
    c.style.imageRendering = 'auto';
    return c;
  },
});

/** The map's own terrain as shading, and its tree cover, from the mountain's files. */
export function ownLayers(resort, heights, canopy) {
  const out = [];
  if (heights) {
    const geo = new Geo(resort, heights);
    const shade = (x, y) => {
      if (!geo.inBounds(x, y)) return null;
      const d = 14, dzx = (geo.elev(x + d, y) - geo.elev(x - d, y)) / (2 * d), dzy = (geo.elev(x, y + d) - geo.elev(x, y - d)) / (2 * d);
      // light from the north-west, 45 degrees up
      const n = 1 / Math.hypot(dzx, dzy, 1), l = (-dzx * -0.5 + -dzy * 0.5 + 0.707) * n;
      const v = Math.max(0, Math.min(255, 255 * l));
      return [v, v, v, 160];
    };
    out.push({ key: 'ownshade', kind: 'overlay', name: "Terrain shading (the map's own, 14 m)", note: 'the ground the 3D map is built on', layer: new GridTiles(geo, shade, { opacity: 0.8 }) });
    if (canopy) {
      const cell = canopy.cell || (resort.grid.cell / 2);
      const trees = (x, y) => {
        const i = Math.floor(x / cell), j = Math.floor(y / cell);
        if (i < 0 || j < 0 || i >= canopy.w || j >= canopy.h) return null;
        const v = canopy.cover[j * canopy.w + i];
        return v < 40 ? null : [20, 110, 40, Math.min(200, v)];
      };
      out.push({ key: 'trees', kind: 'overlay', name: "Tree cover (the map's own)", note: 'where the 3D map plants trees', layer: new GridTiles(geo, trees, { opacity: 0.75 }) });
    }
  }
  return out;
}
