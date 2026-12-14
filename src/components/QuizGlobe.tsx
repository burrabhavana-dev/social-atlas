import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Plus, Minus, Globe } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface QuizGlobeProps {
  targetIso3: string;
  targetName: string;
  targetCoordinates: [number, number];
  targetBounds?: [[number, number], [number, number]];
  clickedIso3: string | null;
  locked: boolean;
  onGuessCountry: (iso3: string, guessedName: string) => void;
}

const ATLAS_PALETTE_LIGHT = [
  '#f4ecd8',
  '#d9ead3',
  '#f5e1da',
  '#e2dff0',
  '#d5ebe6',
  '#efe5cf',
];

const ATLAS_PALETTE_DARK = [
  '#1e3a5f',
  '#23456e',
  '#1b3454',
  '#274b75',
  '#1f3e63',
  '#25466d',
];

export function QuizGlobe({
  targetIso3,
  targetName,
  targetCoordinates,
  targetBounds,
  clickedIso3,
  locked,
  onGuessCountry,
}: QuizGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const targetMarkerRef = useRef<maplibregl.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const { isDark } = useTheme();

  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const onGuessRef = useRef(onGuessCountry);
  onGuessRef.current = onGuessCountry;

  const fitWorld2D = (map: maplibregl.Map) => {
    map.fitBounds(
      [
        [-150, -52],
        [168, 72],
      ],
      { padding: 14, duration: 500 }
    );
  };

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const style: maplibregl.StyleSpecification = {
      version: 8,
      name: 'Quiz 2D World Map',
      projection: { type: 'mercator' },
      sources: {
        worldCountries: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
        indiaOuter: {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: [] },
        },
      },
      layers: [
        {
          id: 'background-ocean',
          type: 'background',
          paint: { 'background-color': isDark ? '#071e36' : '#5aa9e6' },
        },
        {
          id: 'world-water-shelf-outer',
          type: 'line',
          source: 'worldCountries',
          paint: {
            'line-color': isDark ? '#0e3a5f' : '#8ed0f9',
            'line-width': 16,
            'line-blur': 10,
            'line-opacity': 0.45,
          },
        },
        {
          id: 'world-water-shelf-inner',
          type: 'line',
          source: 'worldCountries',
          paint: {
            'line-color': isDark ? '#155e75' : '#bae6fd',
            'line-width': 6,
            'line-blur': 4,
            'line-opacity': 0.6,
          },
        },
        {
          id: 'india-water-shelf-outer',
          type: 'line',
          source: 'indiaOuter',
          paint: {
            'line-color': isDark ? '#0e3a5f' : '#8ed0f9',
            'line-width': 16,
            'line-blur': 10,
            'line-opacity': 0.45,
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
            'line-opacity': 0.6,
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
        {
          id: 'world-countries-hover',
          type: 'fill',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: { 'fill-color': '#10b981', 'fill-opacity': 0.35 },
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
        {
          id: 'india-outer-fill',
          type: 'fill',
          source: 'indiaOuter',
          paint: {
            'fill-color': isDark ? '#23456e' : '#f4ecd8',
            'fill-opacity': 0.96,
          },
        },
        {
          id: 'india-outer-hover',
          type: 'fill',
          source: 'indiaOuter',
          layout: { visibility: 'none' },
          paint: { 'fill-color': '#10b981', 'fill-opacity': 0.35 },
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
        // Wrong guess highlight (rose) + crisp border
        {
          id: 'wrong-guess-fill',
          type: 'fill',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: { 'fill-color': '#ef4444', 'fill-opacity': 0.8 },
        },
        {
          id: 'wrong-guess-border',
          type: 'line',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: { 'line-color': '#991b1b', 'line-width': 2.2 },
        },
        {
          id: 'india-wrong-fill',
          type: 'fill',
          source: 'indiaOuter',
          layout: { visibility: 'none' },
          paint: { 'fill-color': '#ef4444', 'fill-opacity': 0.8 },
        },
        // Correct answer highlight (emerald) + crisp border
        {
          id: 'correct-answer-fill',
          type: 'fill',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: { 'fill-color': '#10b981', 'fill-opacity': 0.88 },
        },
        {
          id: 'correct-answer-border',
          type: 'line',
          source: 'worldCountries',
          filter: ['==', ['get', 'iso3'], ''],
          paint: { 'line-color': '#065f46', 'line-width': 2.5 },
        },
        {
          id: 'india-correct-fill',
          type: 'fill',
          source: 'indiaOuter',
          layout: { visibility: 'none' },
          paint: { 'fill-color': '#10b981', 'fill-opacity': 0.88 },
        },
      ],
    };

    const map = new maplibregl.Map({
      container: containerRef.current,
      style,
      center: [12, 18],
      zoom: 1.05,
      minZoom: 0.8,
      maxZoom: 7,
      renderWorldCopies: false,
    });

    map.on('load', async () => {
      try {
        const [worldRes, indRes] = await Promise.all([
          fetch('/data/world_countries_50m.geojson'),
          fetch('/data/india_outer.geojson'),
        ]);
        const worldJson = (await worldRes.json()) as GeoJSON.FeatureCollection;
        const indJson = (await indRes.json()) as GeoJSON.FeatureCollection;

        const filtered = worldJson.features
          .filter((f) => (f.properties?.ADM0_A3 ?? f.id) !== 'IND')
          .map((f, idx) => ({
            ...f,
            properties: {
              ...f.properties,
              name: String(f.properties?.NAME ?? f.properties?.ADMIN ?? ''),
              iso3: String(f.properties?.ADM0_A3 ?? f.properties?.ISO_A3 ?? f.id ?? ''),
              fillColor: ATLAS_PALETTE_LIGHT[idx % ATLAS_PALETTE_LIGHT.length],
              fillColorDark: ATLAS_PALETTE_DARK[idx % ATLAS_PALETTE_DARK.length],
            },
          }));

        (map.getSource('worldCountries') as maplibregl.GeoJSONSource | undefined)?.setData({
          type: 'FeatureCollection',
          features: filtered,
        });
        (map.getSource('indiaOuter') as maplibregl.GeoJSONSource | undefined)?.setData(
          indJson as GeoJSON.GeoJSON
        );
      } catch (err) {
        console.error('Failed to load quiz map GeoJSONs:', err);
      }
      fitWorld2D(map);
      setMapReady(true);
    });

    map.on('click', 'india-outer-fill', () => {
      if (lockedRef.current) return;
      map.setLayoutProperty('india-outer-hover', 'visibility', 'none');
      onGuessRef.current('IND', 'India');
    });

    map.on('click', 'world-countries-fill', (e) => {
      if (lockedRef.current) return;
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? feat.id ?? '');
      const name = String(feat.properties?.name ?? 'Unknown');
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], '']);
      if (iso3) onGuessRef.current(iso3, name);
    });

    map.on('mousemove', 'world-countries-fill', (e) => {
      if (lockedRef.current) return;
      const feat = e.features?.[0];
      if (!feat) return;
      const iso3 = String(feat.properties?.iso3 ?? '');
      map.getCanvas().style.cursor = 'pointer';
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], iso3]);
      map.setLayoutProperty('india-outer-hover', 'visibility', 'none');
    });

    map.on('mouseleave', 'world-countries-fill', () => {
      map.getCanvas().style.cursor = '';
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], '']);
    });

    map.on('mousemove', 'india-outer-fill', () => {
      if (lockedRef.current) return;
      map.getCanvas().style.cursor = 'pointer';
      map.setFilter('world-countries-hover', ['==', ['get', 'iso3'], '']);
      map.setLayoutProperty('india-outer-hover', 'visibility', 'visible');
    });

    map.on('mouseleave', 'india-outer-fill', () => {
      map.getCanvas().style.cursor = '';
      map.setLayoutProperty('india-outer-hover', 'visibility', 'none');
    });

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync Dark Mode colors
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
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
    map.setPaintProperty('world-countries-border', 'line-color', isDark ? '#38bdf8' : '#475569');
    map.setPaintProperty('world-countries-border', 'line-opacity', isDark ? 0.35 : 0.75);
    map.setPaintProperty('india-outer-fill', 'fill-color', isDark ? '#23456e' : '#f4ecd8');
    map.setPaintProperty('india-outer-border', 'line-color', isDark ? '#38bdf8' : '#475569');
    map.setPaintProperty('india-outer-border', 'line-opacity', isDark ? 0.35 : 0.75);
  }, [isDark, mapReady]);

  // Highlight guessed vs correct country + clear pulsing island/country spotlight pin!
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;

    if (targetMarkerRef.current) {
      targetMarkerRef.current.remove();
      targetMarkerRef.current = null;
    }

    if (!clickedIso3) {
      map.setFilter('wrong-guess-fill', ['==', ['get', 'iso3'], '']);
      map.setFilter('wrong-guess-border', ['==', ['get', 'iso3'], '']);
      map.setFilter('correct-answer-fill', ['==', ['get', 'iso3'], '']);
      map.setFilter('correct-answer-border', ['==', ['get', 'iso3'], '']);
      map.setLayoutProperty('india-wrong-fill', 'visibility', 'none');
      map.setLayoutProperty('india-correct-fill', 'visibility', 'none');
      fitWorld2D(map);
      return;
    }

    const isCorrect = clickedIso3 === targetIso3;

    if (targetIso3 === 'IND') {
      map.setLayoutProperty('india-correct-fill', 'visibility', 'visible');
      map.setFilter('correct-answer-fill', ['==', ['get', 'iso3'], '']);
      map.setFilter('correct-answer-border', ['==', ['get', 'iso3'], '']);
    } else {
      map.setLayoutProperty('india-correct-fill', 'visibility', 'none');
      map.setFilter('correct-answer-fill', ['==', ['get', 'iso3'], targetIso3]);
      map.setFilter('correct-answer-border', ['==', ['get', 'iso3'], targetIso3]);
    }

    if (!isCorrect) {
      if (clickedIso3 === 'IND') {
        map.setLayoutProperty('india-wrong-fill', 'visibility', 'visible');
        map.setFilter('wrong-guess-fill', ['==', ['get', 'iso3'], '']);
        map.setFilter('wrong-guess-border', ['==', ['get', 'iso3'], '']);
      } else {
        map.setLayoutProperty('india-wrong-fill', 'visibility', 'none');
        map.setFilter('wrong-guess-fill', ['==', ['get', 'iso3'], clickedIso3]);
        map.setFilter('wrong-guess-border', ['==', ['get', 'iso3'], clickedIso3]);
      }

      // Add a crisp glowing target label pin so even tiny islands are unmistakable
      const el = document.createElement('div');
      el.className = 'flex flex-col items-center pointer-events-none';
      el.innerHTML = `
        <span class="px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shadow-lg border-2 border-white">
          ${targetName}
        </span>
        <span class="w-4 h-4 rounded-full bg-emerald-500/40 ring-4 ring-emerald-400 animate-pulse mt-0.5 flex items-center justify-center">
          <span class="w-2 h-2 rounded-full bg-emerald-700 border border-white"></span>
        </span>
      `;
      targetMarkerRef.current = new maplibregl.Marker({ element: el, anchor: 'bottom' })
        .setLngLat(targetCoordinates)
        .addTo(map);

      // Zoom closer for small islands/countries so they are clearly visible
      const isSmallOrIsland =
        !targetBounds ||
        (targetBounds[1][0] - targetBounds[0][0] < 6 &&
          targetBounds[1][1] - targetBounds[0][1] < 6);
      map.flyTo({
        center: targetCoordinates,
        zoom: isSmallOrIsland ? 4.2 : 2.3,
        duration: 900,
      });
    } else {
      map.setLayoutProperty('india-wrong-fill', 'visibility', 'none');
      map.setFilter('wrong-guess-fill', ['==', ['get', 'iso3'], '']);
      map.setFilter('wrong-guess-border', ['==', ['get', 'iso3'], '']);
    }
  }, [clickedIso3, targetIso3, targetName, targetCoordinates, targetBounds, mapReady]);

  return (
    <div className="relative w-full h-72 sm:h-[340px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-sky-100 dark:bg-slate-950">
      <div ref={containerRef} className="w-full h-full" />

      <div className="absolute bottom-3 right-3 z-10 flex flex-col gap-1 bg-white/95 dark:bg-slate-900/95 p-1 rounded-xl shadow-md border border-slate-200 dark:border-slate-700">
        <button
          type="button"
          onClick={() => mapRef.current?.zoomIn({ duration: 250 })}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800"
          title="Zoom In"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current?.zoomOut({ duration: 250 })}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-slate-800"
          title="Zoom Out"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => mapRef.current && fitWorld2D(mapRef.current)}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800"
          title="Reset 2D World View"
        >
          <Globe className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
