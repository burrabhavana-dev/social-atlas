const ATLAS_PALETTE_LIGHT = [
  '#f4ecd8',
  '#d9ead3',
  '#f5e1da',
  '#e2dff0',
  '#d5ebe6',
  '#efe5cf',
];

const ATLAS_PALETTE_LIGHT_SELECTED = [
  '#d9c89e',
  '#a8cfa0',
  '#dfb1a3',
  '#b6add9',
  '#9bcbc0',
  '#d0bc92',
];

const ATLAS_PALETTE_DARK = [
  '#1e3a5f',
  '#23456e',
  '#1b3454',
  '#274b75',
  '#1f3e63',
  '#25466d',
];

function getCenter(geometry: GeoJSON.Geometry | null | undefined): [number, number] | null {
  if (!geometry) return null;
  let ring: number[][] | undefined;
  if (geometry.type === 'Polygon') {
    ring = geometry.coordinates[0];
  } else if (geometry.type === 'MultiPolygon') {
    let bestLen = -1;
    for (const poly of geometry.coordinates) {
      if (poly[0] && poly[0].length > bestLen) {
        bestLen = poly[0].length;
        ring = poly[0];
      }
    }
  }
  if (!ring || ring.length === 0) return null;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pt of ring) {
    if (pt[0] < minX) minX = pt[0];
    if (pt[0] > maxX) maxX = pt[0];
    if (pt[1] < minY) minY = pt[1];
    if (pt[1] > maxY) maxY = pt[1];
  }
  return [(minX + maxX) / 2, (minY + maxY) / 2];
}

export interface ProcessedWorldData {
  worldCollection: GeoJSON.FeatureCollection;
  labelCollection: GeoJSON.FeatureCollection;
}

let primaryWorldPromise: Promise<ProcessedWorldData> | null = null;
let indiaOuterPromise: Promise<GeoJSON.FeatureCollection> | null = null;
let worldStatesPromise: Promise<GeoJSON.FeatureCollection> | null = null;
let indiaStatesPromise: Promise<GeoJSON.FeatureCollection> | null = null;

export function getPrimaryWorldGeoJson(): Promise<ProcessedWorldData> {
  if (primaryWorldPromise) return primaryWorldPromise;
  const p: Promise<ProcessedWorldData> = fetch('/data/world_countries_50m.geojson', {
    cache: 'force-cache',
  })
    .then((res) => res.json())
    .then((worldJson: GeoJSON.FeatureCollection) => {
      const labelFeatures: GeoJSON.Feature[] = [];
      const filteredFeatures = worldJson.features
        .filter((f) => {
          const adm0 = String(f.properties?.ADM0_A3 ?? f.properties?.ISO_A3 ?? f.id ?? '');
          return adm0 !== 'IND' && adm0 !== 'KAS';
        })
        .map((f, idx) => {
          const center = getCenter(f.geometry);
          const name = String(f.properties?.NAME ?? f.properties?.ADMIN ?? '');
          const iso3 = String(f.properties?.ADM0_A3 ?? f.properties?.ISO_A3 ?? f.id ?? '');
          if (center && name) {
            labelFeatures.push({
              type: 'Feature',
              properties: { name },
              geometry: { type: 'Point', coordinates: center },
            });
          }
          return {
            ...f,
            properties: {
              ...f.properties,
              name,
              iso3,
              fillColor: ATLAS_PALETTE_LIGHT[idx % ATLAS_PALETTE_LIGHT.length],
              fillColorSelected:
                ATLAS_PALETTE_LIGHT_SELECTED[idx % ATLAS_PALETTE_LIGHT_SELECTED.length],
              fillColorDark: ATLAS_PALETTE_DARK[idx % ATLAS_PALETTE_DARK.length],
            },
          };
        });

      labelFeatures.push({
        type: 'Feature',
        properties: { name: 'India' },
        geometry: { type: 'Point', coordinates: [78.9629, 22.5937] },
      });

      return {
        worldCollection: { type: 'FeatureCollection' as const, features: filteredFeatures },
        labelCollection: { type: 'FeatureCollection' as const, features: labelFeatures },
      };
    })
    .catch((err) => {
      primaryWorldPromise = null;
      throw err;
    });
  primaryWorldPromise = p;
  return p;
}

export function getIndiaOuterGeoJson(): Promise<GeoJSON.FeatureCollection> {
  if (!indiaOuterPromise) {
    indiaOuterPromise = fetch('/data/india_outer.geojson', { cache: 'force-cache' })
      .then((res) => res.json())
      .catch((err) => {
        indiaOuterPromise = null;
        throw err;
      });
  }
  return indiaOuterPromise;
}

export function getWorldStatesGeoJson(): Promise<GeoJSON.FeatureCollection> {
  if (!worldStatesPromise) {
    worldStatesPromise = fetch('/data/world_states_50m.geojson', { cache: 'force-cache' })
      .then((res) => res.json())
      .then((statesJson: GeoJSON.FeatureCollection) => ({
        type: 'FeatureCollection' as const,
        features: statesJson.features.filter((f) => f.properties?.adm0_a3 !== 'IND'),
      }))
      .catch((err) => {
        worldStatesPromise = null;
        throw err;
      });
  }
  return worldStatesPromise;
}

export function getIndiaStatesGeoJson(): Promise<GeoJSON.FeatureCollection> {
  if (!indiaStatesPromise) {
    indiaStatesPromise = fetch('/data/india_states.geojson', { cache: 'force-cache' })
      .then((res) => res.json())
      .catch((err) => {
        indiaStatesPromise = null;
        throw err;
      });
  }
  return indiaStatesPromise;
}

export function preloadPrimaryGeoJson(): void {
  getPrimaryWorldGeoJson().catch(() => {});
  getIndiaOuterGeoJson().catch(() => {});
}
