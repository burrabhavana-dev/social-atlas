import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Plus, Minus, Globe, Map as MapIcon, RotateCw, Pause } from 'lucide-react';
import { AdminDivision, CountrySocialProfile } from '../types/atlas';
import { useTheme } from '../context/ThemeContext';
import {
  getPrimaryWorldGeoJson,
  getIndiaOuterGeoJson,
  getWorldStatesGeoJson,
  getIndiaStatesGeoJson,
} from '../utils/geojsonCache';

interface PoliticalMapProps {
  countries: CountrySocialProfile[];
  selectedCountry: CountrySocialProfile | null;
  selectedState: AdminDivision | null;
  onSelectCountry: (country: CountrySocialProfile) => void;
  onSelectUnseededCountry?: (name: string, iso3: string) => void;
  showCapitals: boolean;
  showUtcBands: boolean;
  showLabels: boolean;
}

function buildOrganicIslandPolygon(
  lng: number,
  lat: number,
  rx: number,
  ry: number,
  tiltRad: number,
  seed: number
): number[][] {
  const pts: number[][] = [];
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const wobble =
      1 + 0.22 * Math.sin(angle * 3 + seed) + 0.12 * Math.cos(angle * 5 - seed * 1.7);
    const lx = Math.cos(angle) * rx * wobble;
    const ly = Math.sin(angle) * ry * wobble;
    const px = lng + lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad);
    const py = lat + lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad);
    pts.push([px, py]);
  }
  return pts;
}

function buildMiniIslandsGeoJson(): GeoJSON.FeatureCollection {
  const islands: {
    name: string;
    label: string;
    iso3: string;
    lng: number;
    lat: number;
    rx: number;
    ry: number;
    tilt: number;
    seed: number;
  }[] = [
    // Lakshadweep Archipelago (organic elongated coral atolls; 50m world GeoJSON covers Maldives, Singapore, etc.)
    { name: 'Kavaratti', label: 'Kavaratti', iso3: 'IND', lng: 72.636, lat: 10.566, rx: 0.04, ry: 0.09, tilt: 0.35, seed: 1.1 },
    { name: 'Agatti', label: 'Agatti', iso3: 'IND', lng: 72.194, lat: 10.855, rx: 0.035, ry: 0.08, tilt: 0.45, seed: 2.3 },
    { name: 'Amini', label: 'Amini', iso3: 'IND', lng: 72.724, lat: 11.123, rx: 0.05, ry: 0.06, tilt: 0.2, seed: 3.1 },
    { name: 'Kadmat', label: 'Kadmat', iso3: 'IND', lng: 72.773, lat: 11.216, rx: 0.03, ry: 0.085, tilt: 0.15, seed: 4.2 },
    { name: 'Andrott', label: 'Andrott', iso3: 'IND', lng: 73.679, lat: 10.815, rx: 0.09, ry: 0.04, tilt: -0.1, seed: 5.4 },
    { name: 'Kalpeni', label: 'Kalpeni', iso3: 'IND', lng: 73.645, lat: 10.084, rx: 0.035, ry: 0.08, tilt: 0.1, seed: 6.1 },
    { name: 'Chetlat', label: 'Chetlat', iso3: 'IND', lng: 72.711, lat: 11.693, rx: 0.03, ry: 0.065, tilt: 0.25, seed: 7.3 },
    { name: 'Minicoy', label: 'Minicoy', iso3: 'IND', lng: 73.053, lat: 8.273, rx: 0.045, ry: 0.09, tilt: 0.6, seed: 8.5 },
  ];

  return {
    type: 'FeatureCollection',
    features: islands.map((isl) => ({
      type: 'Feature',
      properties: { name: isl.name, label: isl.label, iso3: isl.iso3 },
      geometry: {
        type: 'Polygon',
        coordinates: [
          buildOrganicIslandPolygon(isl.lng, isl.lat, isl.rx, isl.ry, isl.tilt, isl.seed),
        ],
      },
    })),
  };
}

function buildUtcGridGeoJson(): GeoJSON.FeatureCollection {
  const features: GeoJSON.Feature[] = [];
  for (let lng = -180; lng <= 180; lng += 15) {
    features.push({
      type: 'Feature',
      properties: { isPrime: lng === 0 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [lng, -80],
          [lng, 80],
        ],
      },
    });
  }
  return { type: 'FeatureCollection', features };
}

export function PoliticalMap({
  countries,
  selectedCountry,
  selectedState,
  onSelectCountry,
  onSelectUnseededCountry,
  showCapitals,
  showUtcBands,
  showLabels,
}: PoliticalMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const stateMarkerRef = useRef<maplibregl.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [isGlobe, setIsGlobe] = useState(true);
  const [isSpinning, setIsSpinning] = useState(true);
  const isInteractingRef = useRef(false);
  const resumeTimerRef = useRef<number | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    name: string;
    capital?: string;
    x: number;
    y: number;
  } | null>(null);
  const hadSelectionRef = useRef(false);
  const { isDark } = useTheme();

  const countriesRef = useRef(countries);
  countriesRef.current = countries;
  const onSelectCountryRef = useRef(onSelectCountry);
  onSelectCountryRef.current = onSelectCountry;
  const onSelectUnseededRef = useRef(onSelectUnseededCountry);
  onSelectUnseededRef.current = onSelectUnseededCountry;
  const selectedCountryRef = useRef(selectedCountry);
  selectedCountryRef.current = selectedCountry;

  const resetGlobeView = (map: maplibregl.Map) => {
    map.easeTo({
      center: [35, 20],
      zoom: 1.55,
      pitch: 0,
      bearing: -23.4, // Real Earth axial tilt (23.4°)
      duration: 950,
    });
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const politicalStyle: maplibregl.StyleSpecification = {
      version: 8,
      name: 'Social Political Atlas',
      glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
      projection: { type: 'globe' },
      sky: {
        'sky-color': '#030712',
        'horizon-color': '#0f172a',
        'fog-color': '#030712',
        'sky-horizon-blend': 0.5,
        'horizon-fog-blend': 0.5,
        'fog-ground-blend': 0.5,
      },
      sources: {
        worldCountries: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        worldStates: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        indiaOuter: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        indiaStates: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        miniIslands: {
          type: 'geojson',
          data: buildMiniIslandsGeoJson(),
        },
        lakshadweepLabel: {
          type: 'geojson',
          data: {
            type: 'FeatureCollection',
            features: [
              {
                type: 'Feature',
                properties: { name: 'Lakshadweep' },
                geometry: { type: 'Point', coordinates: [72.65, 10.55] },
              },
            ],
          },
        },
        countryLabels: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        capitalPins: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        utcGrid: {
          type: 'geojson',
          data: buildUtcGridGeoJson(),
        },
      },
      layers: [
        {
          id: 'background-ocean',
          type: 'background',
          paint: {
            'background-color': isDark ? '#071e36' : '#5aa9e6',
          },
        },
        // Coastal shallow-water continental shelf shades (Light & Dark)
        {
          id: 'world-water-shelf-outer',
          type: 'line',
          source: 'worldCountries',
          paint: {
            'line-color': isDark ? '#0e3a5f' : '#8ed0f9',
            'line-width': 26,
            'line-blur': 16,
            'line-opacity': 0.55,
          },
        },
        {
          id: 'world-water-shelf-inner',
          type: 'line',
          source: 'worldCountries',
          paint: {
            'line-color': isDark ? '#155e75' : '#bae6fd',
            'line-width': 10,
            'line-blur': 5,
            'line-opacity': 0.7,
          },
        },
        {
          id: 'india-water-shelf-outer',
          type: 'line',
          source: 'indiaOuter',
          paint: {
            'line-color': isDark ? '#0e3a5f' : '#8ed0f9',
            'line-width': 14,
            'line-blur': 10,
            'line-opacity': isDark ? 0.28 : 0.5,
          },
        },
        {
          id: 'india-water-shelf-inner',
          type: 'line',
          source: 'indiaOuter',
          paint: {
            'line-color': isDark ? '#155e75' : '#bae6fd',
            'line-width': 6,
            'line-blur': 4,
            'line-opacity': isDark ? 0.35 : 0.65,
          },
        },
        {
          id: 'world-countries-fill',
          type: 'fill',
          source: 'worldCountries',
          paint: {
            'fill-color': [
              'coalesce',
              isDark ? ['get', 'fillColorDark'] : ['get', 'fillColor'],
              '#f4ecd8',
            ],
            'fill-opacity': 0.96,
          },
        },
        // Smooth hover highlight over any world country
        {
          id: 'world-countries-hover',
          type: 'fill',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: {
            'fill-color': isDark ? '#38bdf8' : '#10b981',
            'fill-opacity': 0.32,
          },
        },
        {
          id: 'world-countries-border',
          type: 'line',
          source: 'worldCountries',
          paint: {
            'line-color': isDark ? '#38bdf8' : '#475569',
            'line-opacity': isDark ? 0.35 : 0.75,
            'line-width': 0.85,
          },
        },
        // Isolated single-country view (2D) with coastal water shelf + dotted state borders
        {
          id: 'isolated-water-shelf-outer',
          type: 'line',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: {
            'line-color': isDark ? '#0e3a5f' : '#8ed0f9',
            'line-width': 26,
            'line-blur': 16,
            'line-opacity': 0.55,
          },
        },
        {
          id: 'isolated-water-shelf-inner',
          type: 'line',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: {
            'line-color': isDark ? '#155e75' : '#bae6fd',
            'line-width': 10,
            'line-blur': 5,
            'line-opacity': 0.7,
          },
        },
        {
          id: 'isolated-country-fill',
          type: 'fill',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: {
            'fill-color': [
              'coalesce',
              isDark ? '#1e3a5f' : ['get', 'fillColorSelected'],
              '#d9c89e',
            ],
            'fill-opacity': 0.98,
          },
        },
        {
          id: 'isolated-country-border',
          type: 'line',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: {
            'line-color': isDark ? '#38bdf8' : '#475569',
            'line-width': 1.6,
          },
        },
        {
          id: 'world-state-selected-fill',
          type: 'fill',
          source: 'worldStates',
          filter: ['==', ['get', 'name'], ''],
          paint: {
            'fill-color': '#10b981',
            'fill-opacity': 0.45,
          },
        },
        {
          id: 'world-states-dotted-border',
          type: 'line',
          source: 'worldStates',
          filter: ['==', ['get', 'adm0_a3'], ''],
          paint: {
            'line-color': isDark ? '#fbbf24' : '#475569',
            'line-width': 1.0,
            'line-dasharray': [2.5, 2.5],
            'line-opacity': 0.85,
          },
        },
        {
          id: 'world-states-labels',
          type: 'symbol',
          source: 'worldStates',
          filter: ['==', ['get', 'adm0_a3'], ''],
          layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 10,
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': isDark ? '#e2e8f0' : '#334155',
            'text-halo-color': isDark ? '#0f172a' : '#ffffff',
            'text-halo-width': 1.2,
          },
        },
        // India outer boundary (same cartographic style as other countries)
        {
          id: 'india-outer-fill',
          type: 'fill',
          source: 'indiaOuter',
          paint: {
            'fill-color': isDark ? '#23456e' : '#f4ecd8',
            'fill-opacity': 1,
          },
        },
        {
          id: 'india-outer-hover',
          type: 'fill',
          source: 'indiaOuter',
          layout: { visibility: 'none' },
          paint: {
            'fill-color': isDark ? '#34d399' : '#10b981',
            'fill-opacity': 0.32,
          },
        },
        {
          id: 'india-outer-border',
          type: 'line',
          source: 'indiaOuter',
          paint: {
            'line-color': isDark ? '#38bdf8' : '#475569',
            'line-opacity': isDark ? 0.35 : 0.75,
            'line-width': 0.85,
          },
        },
        // Mini-islands (Lakshadweep archipelago) — smooth crisp polygons without spiky blur
        {
          id: 'mini-islands-fill',
          type: 'fill',
          source: 'miniIslands',
          paint: {
            'fill-color': isDark ? '#23456e' : '#d9c89e',
            'fill-opacity': 0.96,
          },
        },
        {
          id: 'mini-islands-border',
          type: 'line',
          source: 'miniIslands',
          paint: {
            'line-color': isDark ? '#38bdf8' : '#475569',
            'line-width': 1.1,
          },
        },
        {
          id: 'mini-islands-labels',
          type: 'symbol',
          source: 'miniIslands',
          minzoom: 5.0,
          layout: {
            'text-field': ['get', 'label'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 10.5,
            'text-offset': [0, 1.1],
            'text-allow-overlap': false,
          },
          paint: {
            'text-color': isDark ? '#e2e8f0' : '#1e293b',
            'text-halo-color': isDark ? '#0f172a' : '#ffffff',
            'text-halo-width': 1.3,
          },
        },
        // Lakshadweep archipelago label at India view (matching Andaman and Nicobar Islands)
        {
          id: 'lakshadweep-archipelago-label',
          type: 'symbol',
          source: 'lakshadweepLabel',
          layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 10,
            visibility: 'none',
          },
          paint: {
            'text-color': isDark ? '#e2e8f0' : '#334155',
            'text-halo-color': isDark ? '#0f172a' : '#ffffff',
            'text-halo-width': 1.3,
          },
        },
        // Selected Indian State/UT highlight fill
        {
          id: 'india-state-selected-fill',
          type: 'fill',
          source: 'indiaStates',
          filter: ['==', ['get', 'st_nm'], ''],
          layout: {
            visibility: 'none',
          },
          paint: {
            'fill-color': '#10b981',
            'fill-opacity': 0.45,
          },
        },
        // Dotted State/UT boundaries & labels shown ONLY when India is selected
        {
          id: 'india-states-dotted-border',
          type: 'line',
          source: 'indiaStates',
          layout: {
            visibility: 'none',
          },
          paint: {
            'line-color': isDark ? '#94a3b8' : '#64748b',
            'line-width': 1.0,
            'line-dasharray': [2.5, 2.5],
          },
        },
        {
          id: 'india-states-labels',
          type: 'symbol',
          source: 'indiaStates',
          layout: {
            'text-field': ['get', 'st_nm'],
            'text-font': ['Noto Sans Regular'],
            'text-size': 9.5,
            'text-allow-overlap': false,
            visibility: 'none',
          },
          paint: {
            'text-color': isDark ? '#e2e8f0' : '#334155',
            'text-halo-color': isDark ? '#0f172a' : '#ffffff',
            'text-halo-width': 1.2,
          },
        },
        {
          id: 'utc-meridian-lines',
          type: 'line',
          source: 'utcGrid',
          layout: {
            visibility: showUtcBands ? 'visible' : 'none',
          },
          paint: {
            'line-color': ['case', ['get', 'isPrime'], '#ef4444', '#10b981'],
            'line-width': ['case', ['get', 'isPrime'], 1.8, 0.9],
            'line-dasharray': [4, 4],
            'line-opacity': 0.7,
          },
        },
        {
          id: 'all-country-labels',
          type: 'symbol',
          source: 'countryLabels',
          layout: {
            'text-field': ['get', 'name'],
            'text-font': ['Noto Sans Regular'],
            'text-size': ['interpolate', ['linear'], ['zoom'], 1, 9.5, 4, 13],
            'text-allow-overlap': false,
            'text-padding': 4,
            visibility: showLabels ? 'visible' : 'none',
          },
          paint: {
            'text-color': isDark ? '#e2e8f0' : '#1e293b',
            'text-halo-color': isDark ? '#0f172a' : '#ffffff',
            'text-halo-width': 1.4,
          },
        },
        // Native WebGL capital pins (properly occluded by the 3D Globe so back-side pins never show through!)
        {
          id: 'capital-pins-layer',
          type: 'circle',
          source: 'capitalPins',
          layout: {
            visibility: showCapitals ? 'visible' : 'none',
          },
          paint: {
            'circle-radius': 4.5,
            'circle-color': '#e11d48',
            'circle-stroke-color': '#ffffff',
            'circle-stroke-width': 1.5,
          },
        },
      ],
    };

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: politicalStyle,
      center: [-30, 20],
      zoom: 1.45,
      bearing: -23.4, // Real Earth axial tilt (23.4°)
      minZoom: 1.0,
      maxZoom: 8,
    });

    map.on('load', async () => {
      // Load pre-parsed primary world & India outer boundaries from in-memory cache
      try {
        const [{ worldCollection, labelCollection }, indOuterJson] = await Promise.all([
          getPrimaryWorldGeoJson(),
          getIndiaOuterGeoJson(),
        ]);

        const worldSrc = map.getSource('worldCountries') as maplibregl.GeoJSONSource | undefined;
        worldSrc?.setData(worldCollection);

        const labelSrc = map.getSource('countryLabels') as maplibregl.GeoJSONSource | undefined;
        labelSrc?.setData(labelCollection);

        const indOuterSrc = map.getSource('indiaOuter') as maplibregl.GeoJSONSource | undefined;
        indOuterSrc?.setData(indOuterJson);
      } catch (err) {
        console.error('Failed to load primary globe GeoJSONs:', err);
      }

      // Mark map ready right away without waiting for heavy state/province boundaries
      setMapReady(true);

      // Load state/province layers in the background
      Promise.all([
        getWorldStatesGeoJson()
          .then((filteredStatesCollection) => {
            const statesSrc = map.getSource('worldStates') as maplibregl.GeoJSONSource | undefined;
            statesSrc?.setData(filteredStatesCollection);
          })
          .catch((err) => console.error('Failed to load world_states_50m.geojson:', err)),
        getIndiaStatesGeoJson()
          .then((indStatesJson) => {
            const indStatesSrc = map.getSource('indiaStates') as maplibregl.GeoJSONSource | undefined;
            indStatesSrc?.setData(indStatesJson);
          })
          .catch((err) => console.error('Failed to load india_states.geojson:', err)),
      ]);
    });

    // Pause rotation temporarily while user drags/touches, then resume automatically
    const pauseTemporarily = () => {
      isInteractingRef.current = true;
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
    const scheduleResume = () => {
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = window.setTimeout(() => {
        isInteractingRef.current = false;
      }, 1200);
    };

    map.on('mousedown', pauseTemporarily);
    map.on('touchstart', pauseTemporarily);
    map.on('wheel', () => {
      pauseTemporarily();
      scheduleResume();
    });
    map.on('mouseup', scheduleResume);
    map.on('touchend', scheduleResume);
    map.on('dragend', scheduleResume);

    map.on('click', 'india-outer-fill', () => {
      setIsSpinning(false);
      setHoverInfo(null);
      const india = countriesRef.current.find((c) => c.iso3 === 'IND');
      if (india) onSelectCountryRef.current(india);
    });

    map.on('click', 'mini-islands-fill', (e) => {
      setIsSpinning(false);
      setHoverInfo(null);
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? '');
      const name = String(feat.properties?.name ?? 'Unknown');
      const matched = countriesRef.current.find((c) => c.iso3 === iso3);
      if (matched) {
        onSelectCountryRef.current(matched);
      } else if (onSelectUnseededRef.current) {
        onSelectUnseededRef.current(name, iso3);
      }
    });

    map.on('mousemove', 'mini-islands-fill', (e) => {
      if (selectedCountryRef.current) return;
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? '');
      const name = String(feat.properties?.name ?? '');
      const matched = countriesRef.current.find((c) => c.iso3 === iso3);
      map.getCanvas().style.cursor = 'pointer';
      setHoverInfo({
        name: iso3 === 'IND' ? 'India (Lakshadweep)' : name,
        capital: matched?.capital,
        x: e.point.x,
        y: e.point.y,
      });
    });

    map.on('mouseleave', 'mini-islands-fill', () => {
      map.getCanvas().style.cursor = '';
      setHoverInfo(null);
    });

    map.on('click', 'world-countries-fill', (e) => {
      setIsSpinning(false);
      setHoverInfo(null);
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? feat.id ?? '');
      const name = String(feat.properties?.name ?? 'Unknown');
      const matched = countriesRef.current.find((c) => c.iso3 === iso3);
      if (matched) {
        onSelectCountryRef.current(matched);
      } else if (onSelectUnseededRef.current) {
        onSelectUnseededRef.current(name, iso3);
      }
    });

    // Interactive hover highlight + tooltip on world countries
    map.on('mousemove', 'world-countries-fill', (e) => {
      if (selectedCountryRef.current) return;
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? '');
      const name = String(feat.properties?.name ?? '');
      const matched = countriesRef.current.find((c) => c.iso3 === iso3);
      map.getCanvas().style.cursor = 'pointer';
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], iso3]);
      map.setLayoutProperty('india-outer-hover', 'visibility', 'none');
      setHoverInfo({
        name,
        capital: matched?.capital,
        x: e.point.x,
        y: e.point.y,
      });
    });

    map.on('mouseleave', 'world-countries-fill', () => {
      map.getCanvas().style.cursor = '';
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], '']);
      setHoverInfo(null);
    });

    map.on('click', 'capital-pins-layer', (e) => {
      setHoverInfo(null);
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? '');
      const matched = countriesRef.current.find((c) => c.iso3 === iso3);
      if (matched) onSelectCountryRef.current(matched);
    });

    map.on('mousemove', 'capital-pins-layer', (e) => {
      if (selectedCountryRef.current) return;
      const feat = e.features?.[0];
      if (!feat) return;
      map.getCanvas().style.cursor = 'pointer';
      setHoverInfo({
        name: String(feat.properties?.name ?? ''),
        capital: String(feat.properties?.capital ?? ''),
        x: e.point.x,
        y: e.point.y,
      });
    });

    map.on('mouseleave', 'capital-pins-layer', () => {
      map.getCanvas().style.cursor = '';
      setHoverInfo(null);
    });

    // Interactive hover highlight + tooltip on India
    map.on('mousemove', 'india-outer-fill', (e) => {
      if (selectedCountryRef.current) return;
      const india = countriesRef.current.find((c) => c.iso3 === 'IND');
      map.getCanvas().style.cursor = 'pointer';
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], '']);
      map.setLayoutProperty('india-outer-hover', 'visibility', 'visible');
      setHoverInfo({
        name: 'India',
        capital: india?.capital,
        x: e.point.x,
        y: e.point.y,
      });
    });

    map.on('mouseleave', 'india-outer-fill', () => {
      map.getCanvas().style.cursor = '';
      map.setLayoutProperty('india-outer-hover', 'visibility', 'none');
      setHoverInfo(null);
    });

    mapRef.current = map;

    const ro = new ResizeObserver(() => {
      map.resize();
    });
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Gentle Google-Globe-style continuous rotation when idle
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !isGlobe || !isSpinning || selectedCountry) return;

    let frameId: number;
    let lastTime = performance.now();

    const spin = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      if (!isInteractingRef.current && !map.isMoving()) {
        const c = map.getCenter();
        // West-to-East Earth rotation (surface moves eastward, sub-viewer longitude moves west)
        map.setCenter([c.lng - dt * 4.5, c.lat]);
      }
      frameId = requestAnimationFrame(spin);
    };

    frameId = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frameId);
  }, [mapReady, isGlobe, isSpinning, selectedCountry]);

  // Toggle Globe vs 2D Flat projection
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setProjection({ type: isGlobe ? 'globe' : 'mercator' });
  }, [isGlobe, mapReady]);

  // Sync map ocean, sky, fills, borders, and labels with Light / Dark Mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    map.setSky({
      'sky-color': '#030712',
      'horizon-color': '#0f172a',
      'fog-color': '#030712',
      'sky-horizon-blend': 0.5,
      'horizon-fog-blend': 0.5,
      'fog-ground-blend': 0.5,
    });
    map.setPaintProperty('background-ocean', 'background-color', isDark ? '#071e36' : '#5aa9e6');
    map.setPaintProperty('world-water-shelf-outer', 'line-color', isDark ? '#0e3a5f' : '#8ed0f9');
    map.setPaintProperty('world-water-shelf-inner', 'line-color', isDark ? '#155e75' : '#bae6fd');
    map.setPaintProperty('india-water-shelf-outer', 'line-color', isDark ? '#0e3a5f' : '#8ed0f9');
    map.setPaintProperty('india-water-shelf-inner', 'line-color', isDark ? '#155e75' : '#bae6fd');
    map.setPaintProperty('world-countries-fill', 'fill-color', [
      'coalesce',
      isDark ? ['get', 'fillColorDark'] : ['get', 'fillColor'],
      '#f4ecd8',
    ]);
    map.setPaintProperty('world-countries-hover', 'fill-color', isDark ? '#38bdf8' : '#10b981');
    map.setPaintProperty('world-countries-border', 'line-color', isDark ? '#38bdf8' : '#475569');
    map.setPaintProperty('world-countries-border', 'line-opacity', isDark ? 0.35 : 0.75);
    map.setPaintProperty(
      'india-outer-fill',
      'fill-color',
      isDark ? '#23456e' : selectedCountry ? '#d9c89e' : '#f4ecd8'
    );
    map.setPaintProperty('india-outer-hover', 'fill-color', isDark ? '#38bdf8' : '#10b981');
    map.setPaintProperty('india-outer-border', 'line-color', isDark ? '#38bdf8' : '#475569');
    map.setPaintProperty('india-outer-border', 'line-opacity', isDark ? 0.35 : 0.75);
    map.setPaintProperty('mini-islands-fill', 'fill-color', isDark ? '#23456e' : '#d9c89e');
    map.setPaintProperty('mini-islands-border', 'line-color', isDark ? '#38bdf8' : '#475569');
    map.setPaintProperty('lakshadweep-archipelago-label', 'text-color', isDark ? '#e2e8f0' : '#334155');
    map.setPaintProperty('lakshadweep-archipelago-label', 'text-halo-color', isDark ? '#0f172a' : '#ffffff');
    map.setPaintProperty('isolated-water-shelf-outer', 'line-color', isDark ? '#0e3a5f' : '#8ed0f9');
    map.setPaintProperty('isolated-water-shelf-inner', 'line-color', isDark ? '#155e75' : '#bae6fd');
    map.setPaintProperty('world-states-dotted-border', 'line-color', isDark ? '#fbbf24' : '#475569');
    map.setPaintProperty('isolated-country-fill', 'fill-color', [
      'coalesce',
      isDark ? '#1e3a5f' : ['get', 'fillColorSelected'],
      '#d9c89e',
    ]);
    map.setPaintProperty('isolated-country-border', 'line-color', isDark ? '#38bdf8' : '#475569');
    map.setPaintProperty('india-states-dotted-border', 'line-color', isDark ? '#94a3b8' : '#64748b');
    map.setPaintProperty('all-country-labels', 'text-color', isDark ? '#e2e8f0' : '#1e293b');
    map.setPaintProperty('all-country-labels', 'text-halo-color', isDark ? '#0f172a' : '#ffffff');
    map.setPaintProperty('mini-islands-labels', 'text-color', isDark ? '#e2e8f0' : '#1e293b');
    map.setPaintProperty('mini-islands-labels', 'text-halo-color', isDark ? '#0f172a' : '#ffffff');
  }, [isDark, mapReady]);

  // Toggle UTC meridian visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.getLayer('utc-meridian-lines')) {
      map.setLayoutProperty('utc-meridian-lines', 'visibility', showUtcBands ? 'visible' : 'none');
    }
  }, [showUtcBands, mapReady]);

  // Toggle all-country name labels visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.getLayer('all-country-labels')) {
      const vis = !selectedCountry && showLabels ? 'visible' : 'none';
      map.setLayoutProperty('all-country-labels', 'visibility', vis);
    }
  }, [showLabels, selectedCountry, mapReady]);

  // Handle single-country 2D isolation vs Globe return
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    const isSelected = selectedCountry !== null;
    const isIndia = selectedCountry?.iso3 === 'IND';

    // Keep surrounding countries visible as soft muted geographic context on the 2D map
    if (map.getLayer('world-countries-fill')) {
      map.setPaintProperty('world-countries-fill', 'fill-opacity', isSelected ? 0.25 : 0.96);
    }
    if (map.getLayer('world-countries-border')) {
      map.setPaintProperty('world-countries-border', 'line-opacity', isSelected ? 0.22 : isDark ? 0.35 : 0.75);
    }
    ['world-water-shelf-outer', 'world-water-shelf-inner'].forEach((id) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', isSelected ? 'none' : 'visible');
      }
    });

    // Show India outer layer + water shelf + Lakshadweep mini-islands on Globe OR when India is selected
    ['india-outer-fill', 'india-outer-border'].forEach((id) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', 'visible');
      }
    });
    if (map.getLayer('india-outer-fill')) {
      map.setPaintProperty(
        'india-outer-fill',
        'fill-opacity',
        1
      );
    }
    if (map.getLayer('india-outer-border')) {
      map.setPaintProperty(
        'india-outer-border',
        'line-opacity',
        !isSelected || isIndia ? (isDark ? 0.35 : 0.75) : 0.22
      );
    }
    ['india-water-shelf-outer', 'india-water-shelf-inner'].forEach((id) => {
      if (map.getLayer(id)) {
        map.setLayoutProperty(id, 'visibility', !isSelected || isIndia ? 'visible' : 'none');
      }
    });

    // Filter mini-islands: show all on Globe, only Lakshadweep when India selected
    ['mini-islands-fill', 'mini-islands-border', 'mini-islands-labels'].forEach((id) => {
      if (map.getLayer(id)) {
        map.setFilter(
          id,
          isSelected ? ['==', ['get', 'iso3'], selectedCountry.iso3] : ['!=', ['get', 'iso3'], '']
        );
      }
    });
    if (map.getLayer('lakshadweep-archipelago-label')) {
      map.setLayoutProperty(
        'lakshadweep-archipelago-label',
        'visibility',
        isIndia ? 'visible' : 'none'
      );
    }

    // Solid opaque shade for India's boundary so overlapping neighbour polygons never bleed through
    if (map.getLayer('india-outer-fill')) {
      map.setPaintProperty(
        'india-outer-fill',
        'fill-color',
        isSelected && !isIndia
          ? isDark
            ? '#0e2845'
            : '#8ec4ed'
          : isDark
            ? '#23456e'
            : isIndia
              ? '#d9c89e'
              : '#f4ecd8'
      );
    }

    const isoFilter: maplibregl.FilterSpecification = [
      '==',
      ['get', 'iso3'],
      isSelected && !isIndia ? selectedCountry.iso3 : '',
    ];
    [
      'isolated-country-fill',
      'isolated-country-border',
      'isolated-water-shelf-outer',
      'isolated-water-shelf-inner',
    ].forEach((id) => {
      if (map.getLayer(id)) {
        map.setFilter(id, isoFilter);
      }
    });
    if (map.getLayer('world-states-dotted-border')) {
      map.setFilter('world-states-dotted-border', [
        '==',
        ['get', 'adm0_a3'],
        isSelected && !isIndia ? selectedCountry.iso3 : '',
      ]);
    }
    if (map.getLayer('world-states-labels')) {
      map.setFilter('world-states-labels', [
        '==',
        ['get', 'adm0_a3'],
        isSelected && !isIndia ? selectedCountry.iso3 : '',
      ]);
    }

    if (map.getLayer('india-states-dotted-border')) {
      map.setLayoutProperty(
        'india-states-dotted-border',
        'visibility',
        isIndia ? 'visible' : 'none'
      );
    }
    if (map.getLayer('india-states-labels')) {
      map.setLayoutProperty('india-states-labels', 'visibility', isIndia ? 'visible' : 'none');
    }
    if (map.getLayer('india-state-selected-fill')) {
      map.setLayoutProperty(
        'india-state-selected-fill',
        'visibility',
        isIndia ? 'visible' : 'none'
      );
    }

    if (selectedCountry) {
      hadSelectionRef.current = true;
      setIsGlobe(false);
      map.setProjection({ type: 'mercator' });
      map.setBearing(0); // Keep 2D single-country map upright (North up)

      const timer = setTimeout(() => {
        if (selectedCountry.bounds) {
          map.fitBounds(selectedCountry.bounds, {
            padding: { top: 35, bottom: 35, left: 35, right: 35 },
            duration: 850,
            maxZoom: 5.5,
          });
        } else {
          map.flyTo({
            center: selectedCountry.coordinates,
            zoom: 3.6,
            duration: 850,
          });
        }
      }, 80);
      return () => clearTimeout(timer);
    } else if (hadSelectionRef.current) {
      hadSelectionRef.current = false;
      setIsGlobe(true);
      map.setProjection({ type: 'globe' });
      const timer = setTimeout(() => resetGlobeView(map), 100);
      return () => clearTimeout(timer);
    }
  }, [selectedCountry, mapReady]);

  // Highlight selected State/UT & show Capital + Famous Landmark Emoji pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    if (stateMarkerRef.current) {
      stateMarkerRef.current.remove();
      stateMarkerRef.current = null;
    }

    const normalizedStateName = selectedState ? selectedState.name.replace(' (NCT)', '') : '';

    if (map.getLayer('india-state-selected-fill')) {
      map.setFilter('india-state-selected-fill', [
        '==',
        ['get', 'st_nm'],
        selectedCountry?.iso3 === 'IND' ? normalizedStateName : '',
      ]);
    }

    if (map.getLayer('world-state-selected-fill')) {
      map.setFilter('world-state-selected-fill', [
        'all',
        ['==', ['get', 'adm0_a3'], selectedCountry && selectedCountry.iso3 !== 'IND' ? selectedCountry.iso3 : ''],
        ['==', ['get', 'name'], selectedState ? selectedState.name : ''],
      ]);
    }

    if (selectedState?.coordinates) {
      const emoji = selectedState.landmarkEmoji ?? '📍';
      const place = selectedState.famousPlace ?? selectedState.capital;

      const el = document.createElement('div');
      el.className = 'flex flex-col items-center pointer-events-none';
      el.innerHTML = `
        <div class="bg-white/95 backdrop-blur border-2 border-emerald-600 shadow-xl rounded-xl px-2.5 py-1.5 flex items-center gap-2">
          <span class="text-xl leading-none">${emoji}</span>
          <div class="leading-tight">
            <div class="text-[11px] font-extrabold text-emerald-900">${selectedState.capital}</div>
            <div class="text-[10px] font-medium text-slate-600">${place}</div>
          </div>
        </div>
        <div class="w-2.5 h-2.5 rounded-full bg-emerald-600 border-2 border-white shadow -mt-1"></div>
      `;

      stateMarkerRef.current = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat(selectedState.coordinates)
        .addTo(map);

      const isTinyIsland =
        selectedState.name === 'Lakshadweep' ||
        selectedState.name === 'Andaman and Nicobar Islands' ||
        selectedState.name === 'Puducherry' ||
        selectedState.name === 'Goa';

      map.flyTo({
        center: selectedState.coordinates,
        zoom: Math.max(map.getZoom(), isTinyIsland ? 6.2 : 4.5),
        duration: 700,
      });
    }
  }, [selectedState, selectedCountry, mapReady]);

  // Update native WebGL capital pins source (properly occluded by 3D Globe)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    if (map.getLayer('capital-pins-layer')) {
      map.setLayoutProperty(
        'capital-pins-layer',
        'visibility',
        showCapitals && !selectedCountry ? 'visible' : 'none'
      );
    }

    const src = map.getSource('capitalPins') as maplibregl.GeoJSONSource | undefined;
    if (src) {
      src.setData({
        type: 'FeatureCollection',
        features: countries.map((c) => ({
          type: 'Feature',
          properties: { iso3: c.iso3, name: c.name, capital: c.capital },
          geometry: { type: 'Point', coordinates: c.coordinates },
        })),
      });
    }
  }, [countries, selectedCountry, showCapitals, mapReady]);

  return (
    <div
      className="relative w-full h-full transition-colors duration-500"
      style={{
        backgroundColor: '#030712',
        backgroundImage:
          'radial-gradient(1.5px 1.5px at 20px 30px, #ffffff, transparent), radial-gradient(1px 1px at 90px 140px, #e2e8f0, transparent), radial-gradient(1.5px 1.5px at 180px 70px, #fde68a, transparent), radial-gradient(1px 1px at 260px 190px, #ffffff, transparent), radial-gradient(1.5px 1.5px at 340px 50px, #bae6fd, transparent)',
        backgroundSize: '380px 240px',
      }}
    >
      <div ref={containerRef} className="w-full h-full" />

      {/* Interactive Floating Country Hover Tooltip */}
      {hoverInfo && !selectedCountry && (
        <div
          className="pointer-events-none absolute z-20 px-3 py-1.5 rounded-xl bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-lg text-xs"
          style={{
            left: Math.min(hoverInfo.x + 14, (containerRef.current?.clientWidth ?? 600) - 180),
            top: Math.max(hoverInfo.y - 44, 12),
          }}
        >
          <div className="font-bold text-slate-900 dark:text-white">{hoverInfo.name}</div>
          {hoverInfo.capital ? (
            <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
              Capital: {hoverInfo.capital}
            </div>
          ) : (
            <div className="text-[10px] text-slate-500 dark:text-slate-400">Click to inspect</div>
          )}
        </div>
      )}

      {/* Zoom, Auto-Spin, Globe/Flat Toggle & Reset Controls */}
      <div className="absolute bottom-8 right-3 z-10 flex flex-col gap-1.5 bg-white/95 dark:bg-slate-900/95 backdrop-blur p-1.5 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 300 })}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 transition-colors"
          title="Zoom In"
          aria-label="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 300 })}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800 hover:text-emerald-700 transition-colors"
          title="Zoom Out"
          aria-label="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
        {!selectedCountry && (
          <>
            <div className="h-px bg-slate-200 dark:bg-slate-700 my-0.5" />
            {isGlobe && (
              <button
                type="button"
                onClick={() => setIsSpinning((s) => !s)}
                className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                  isSpinning
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800'
                }`}
                title={isSpinning ? 'Pause Globe Rotation' : 'Auto-Rotate Globe'}
                aria-label={isSpinning ? 'Pause Globe Rotation' : 'Auto-Rotate Globe'}
              >
                {isSpinning ? <Pause className="w-4 h-4" /> : <RotateCw className="w-4 h-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsGlobe((g) => !g)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                isGlobe
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800'
              }`}
              title={isGlobe ? 'Switch to Flat Political Map' : 'Switch to 3D Globe'}
              aria-label="Toggle Globe Projection"
            >
              {isGlobe ? <MapIcon className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => mapRef.current && resetGlobeView(mapRef.current)}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
              title="Reset World View"
              aria-label="Reset World View"
            >
              <Globe className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
