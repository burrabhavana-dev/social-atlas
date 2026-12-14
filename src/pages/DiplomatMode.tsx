import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Globe,
  Globe2,
  Anchor,
  Scale,
  History,
  BrainCircuit,
  Building2,
  CheckCircle2,
  XCircle,
  RotateCcw,
  FileText,
  MapPin,
  Home,
  Sun,
  Moon,
  GripVertical,
  Maximize2,
  X,
  Shuffle,
  ArrowLeftRight,
  Search,
  Printer,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ALL_COUNTRIES } from '../data/countries';
import {
  GLOBAL_BLOCS,
  STRATEGIC_POINTS,
  INTERNATIONAL_LAW_TOPICS,
  BORDER_SHIFT_CASES,
  POLICY_BRIEFS,
  generateDiplomatDrillSet,
  DiplomatMcq,
  GlobalBloc,
  StrategicPoint,
} from '../data/diplomatData';

type DiplomatTab = 'blocs' | 'chokepoints' | 'law' | 'borders' | 'compare' | 'drills';

export function DiplomatMode() {
  const { isDark, toggleTheme } = useTheme();
  const [activeTab, setActiveTab] = useState<DiplomatTab>('blocs');
  const activeTabRef = useRef<DiplomatTab>(activeTab);
  activeTabRef.current = activeTab;
  const [selectedBloc, setSelectedBloc] = useState<GlobalBloc>(GLOBAL_BLOCS[2]); // Default: G20
  const [inspectedIso3, setInspectedIso3] = useState<string | null>(null);
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [compareIsoA, setCompareIsoA] = useState<string>('USA');
  const [compareIsoB, setCompareIsoB] = useState<string>('IND');
  const [selectedPoint, setSelectedPoint] = useState<StrategicPoint>(STRATEGIC_POINTS[0]);
  const [pointFilter, setPointFilter] = useState<'all' | 'Chokepoint' | 'Enclave / Exclave'>('all');
  const [pointPhotos, setPointPhotos] = useState<
    Record<string, { thumb: string; full: string; description?: string } | null>
  >({});
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [timelineEraIndex, setTimelineEraIndex] = useState<number>(0);

  // Resizable split pane width (%) for Map vs List on desktop
  const [mapWidthPct, setMapWidthPct] = useState<number>(60);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingSplitRef = useRef<boolean>(false);

  // MCQ Drill State (randomized fresh set on mount / topic change / New Questions)
  const [drillTopic, setDrillTopic] = useState<'All' | DiplomatMcq['topic']>('All');
  const [drillQuestions, setDrillQuestions] = useState<DiplomatMcq[]>(() =>
    generateDiplomatDrillSet(8, 'All')
  );
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const loadNewQuestions = (topic: 'All' | DiplomatMcq['topic'] = drillTopic) => {
    setDrillTopic(topic);
    setDrillQuestions(generateDiplomatDrillSet(8, topic));
    setAnswers({});
  };

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const countryByIso = useMemo(() => new Map(ALL_COUNTRIES.map((c) => [c.iso3, c])), []);

  const filteredPoints = useMemo(() => {
    if (pointFilter === 'all') return STRATEGIC_POINTS;
    return STRATEGIC_POINTS.filter((p) => p.kind === pointFilter);
  }, [pointFilter]);

  // Fetch real photograph from Wikipedia REST API when a strategic point is inspected
  useEffect(() => {
    if (activeTab !== 'chokepoints') return;
    if (pointPhotos[selectedPoint.id] !== undefined) return;

    let cancelled = false;
    fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(selectedPoint.wikiTitle)}`
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled) return;
        const thumb = data?.thumbnail?.source as string | undefined;
        const full = (data?.originalimage?.source as string | undefined) || thumb;
        if (thumb && full) {
          setPointPhotos((prev) => ({
            ...prev,
            [selectedPoint.id]: {
              thumb,
              full,
              description: data?.description as string | undefined,
            },
          }));
        } else {
          setPointPhotos((prev) => ({ ...prev, [selectedPoint.id]: null }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPointPhotos((prev) => ({ ...prev, [selectedPoint.id]: null }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, selectedPoint, pointPhotos]);

  // Initialize 2D MapLibre map when on Blocs or Chokepoints tab
  useEffect(() => {
    if (activeTab !== 'blocs' && activeTab !== 'chokepoints') {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      return;
    }

    if (!mapContainerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {},
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: { 'background-color': isDark ? '#0b1628' : '#cfe5f7' },
          },
        ],
      },
      center: [15, 20],
      zoom: 1.35,
      minZoom: 1,
      maxZoom: 6,
      attributionControl: false,
      renderWorldCopies: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

    map.on('load', async () => {
      try {
        const [worldRes, indiaRes] = await Promise.all([
          fetch('/data/world_countries_50m.geojson'),
          fetch('/data/india_outer.geojson'),
        ]);
        const geo = await worldRes.json();
        const indiaGeo = await indiaRes.json();

        const worldFeatures = (geo.features || [])
          .filter((f: GeoJSON.Feature) => {
            const props = (f.properties || {}) as Record<string, unknown>;
            const adm0 = String(props.ADM0_A3 ?? props.ISO_A3 ?? f.id ?? '');
            return adm0 !== 'IND' && adm0 !== 'KAS';
          })
          .map((f: GeoJSON.Feature) => {
            const props = (f.properties || {}) as Record<string, unknown>;
            const iso3 = String(props.ADM0_A3 ?? props.ISO_A3 ?? f.id ?? '');
            return {
              ...f,
              properties: {
                ...props,
                iso3,
                displayName: String(props.NAME ?? props.ADMIN ?? iso3),
              },
            };
          });

        const indiaFeatures: GeoJSON.Feature[] =
          indiaGeo.type === 'FeatureCollection'
            ? (indiaGeo.features || []).map((f: GeoJSON.Feature) => ({
                ...f,
                properties: { ...(f.properties || {}), iso3: 'IND', displayName: 'India' },
              }))
            : indiaGeo.type === 'Feature'
              ? [
                  {
                    ...indiaGeo,
                    properties: { ...(indiaGeo.properties || {}), iso3: 'IND', displayName: 'India' },
                  },
                ]
              : [
                  {
                    type: 'Feature',
                    geometry: indiaGeo,
                    properties: { iso3: 'IND', displayName: 'India' },
                  },
                ];

        map.addSource('diplomat-world', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: worldFeatures },
        });

        map.addSource('diplomat-india', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: indiaFeatures },
        });

        map.addLayer({
          id: 'diplomat-land',
          type: 'fill',
          source: 'diplomat-world',
          paint: {
            'fill-color': isDark ? '#1e293b' : '#e8eef5',
            'fill-opacity': 0.95,
          },
        });

        map.addLayer({
          id: 'diplomat-bloc-fill',
          type: 'fill',
          source: 'diplomat-world',
          filter: ['in', ['get', 'iso3'], ['literal', selectedBloc.membersIso3]],
          layout: {
            visibility: activeTabRef.current === 'blocs' ? 'visible' : 'none',
          },
          paint: {
            'fill-color': selectedBloc.color,
            'fill-opacity': 0.82,
          },
        });

        map.addLayer({
          id: 'diplomat-borders',
          type: 'line',
          source: 'diplomat-world',
          paint: {
            'line-color': isDark ? '#475569' : '#94a3b8',
            'line-width': 0.8,
          },
        });

        // Render official India outer boundary ON TOP of world borders so PAK/CHN Natural Earth lines inside J&K/Ladakh are masked
        map.addLayer({
          id: 'diplomat-india-land',
          type: 'fill',
          source: 'diplomat-india',
          paint: {
            'fill-color': isDark ? '#1e293b' : '#e8eef5',
            'fill-opacity': 1,
          },
        });

        map.addLayer({
          id: 'diplomat-india-bloc-fill',
          type: 'fill',
          source: 'diplomat-india',
          layout: {
            visibility:
              activeTabRef.current === 'blocs' && selectedBloc.membersIso3.includes('IND')
                ? 'visible'
                : 'none',
          },
          paint: {
            'fill-color': selectedBloc.color,
            'fill-opacity': 0.85,
          },
        });

        map.addLayer({
          id: 'diplomat-india-border',
          type: 'line',
          source: 'diplomat-india',
          paint: {
            'line-color': isDark ? '#475569' : '#94a3b8',
            'line-width': 0.85,
          },
        });

        // Click-a-Country Bloc Lookup on Blocs tab
        const clickableLayers = [
          'diplomat-land',
          'diplomat-bloc-fill',
          'diplomat-india-land',
          'diplomat-india-bloc-fill',
        ];
        clickableLayers.forEach((layerId) => {
          map.on('click', layerId, (e) => {
            if (activeTabRef.current !== 'blocs') return;
            const feat = e.features?.[0];
            const iso3 = String(feat?.properties?.iso3 ?? '');
            if (iso3) setInspectedIso3(iso3);
          });
          map.on('mousemove', layerId, () => {
            if (activeTabRef.current === 'blocs') {
              map.getCanvas().style.cursor = 'pointer';
            }
          });
          map.on('mouseleave', layerId, () => {
            map.getCanvas().style.cursor = '';
          });
        });
      } catch (err) {
        console.error('Failed to load diplomat map GeoJSON:', err);
      }
    });

    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [activeTab]);

  // Sync theme background & land colors
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    if (map.getLayer('background')) {
      map.setPaintProperty('background', 'background-color', isDark ? '#0b1628' : '#cfe5f7');
    }
    if (map.getLayer('diplomat-land')) {
      map.setPaintProperty('diplomat-land', 'fill-color', isDark ? '#1e293b' : '#e8eef5');
    }
    if (map.getLayer('diplomat-borders')) {
      map.setPaintProperty('diplomat-borders', 'line-color', isDark ? '#475569' : '#94a3b8');
    }
    if (map.getLayer('diplomat-india-land')) {
      map.setPaintProperty('diplomat-india-land', 'fill-color', isDark ? '#1e293b' : '#e8eef5');
    }
    if (map.getLayer('diplomat-india-border')) {
      map.setPaintProperty('diplomat-india-border', 'line-color', isDark ? '#475569' : '#94a3b8');
    }
  }, [isDark]);

  // Sync bloc highlights & strategic point markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const applyHighlight = () => {
      if (map.getLayer('diplomat-bloc-fill')) {
        if (activeTab === 'blocs') {
          map.setFilter('diplomat-bloc-fill', ['in', ['get', 'iso3'], ['literal', selectedBloc.membersIso3]]);
          map.setPaintProperty('diplomat-bloc-fill', 'fill-color', selectedBloc.color);
          map.setLayoutProperty('diplomat-bloc-fill', 'visibility', 'visible');
        } else {
          map.setLayoutProperty('diplomat-bloc-fill', 'visibility', 'none');
        }
      }
      if (map.getLayer('diplomat-india-bloc-fill')) {
        if (activeTab === 'blocs' && selectedBloc.membersIso3.includes('IND')) {
          map.setPaintProperty('diplomat-india-bloc-fill', 'fill-color', selectedBloc.color);
          map.setLayoutProperty('diplomat-india-bloc-fill', 'visibility', 'visible');
        } else {
          map.setLayoutProperty('diplomat-india-bloc-fill', 'visibility', 'none');
        }
      }
    };

    if (map.isStyleLoaded()) {
      applyHighlight();
    } else {
      map.once('load', applyHighlight);
    }

    // Clear and re-render markers for chokepoints tab
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (activeTab === 'chokepoints') {
      filteredPoints.forEach((pt) => {
        const isSelected = selectedPoint.id === pt.id;
        const isChokepoint = pt.kind === 'Chokepoint';

        const wrapper = document.createElement('button');
        wrapper.type = 'button';
        wrapper.title = `${pt.name} (${pt.kind})`;
        wrapper.className = `relative flex items-center justify-center cursor-pointer group ${
          isSelected ? 'z-30' : 'z-10 hover:z-20'
        }`;

        if (isSelected) {
          const pulse = document.createElement('span');
          pulse.className =
            'absolute w-9 h-9 rounded-full bg-sky-500/35 animate-ping pointer-events-none';
          wrapper.appendChild(pulse);

          const label = document.createElement('span');
          label.className =
            'absolute bottom-full mb-2 px-2.5 py-1 rounded-lg bg-slate-900/95 text-white text-[11px] font-bold shadow-lg whitespace-nowrap border border-white/20 pointer-events-none';
          label.textContent = pt.name;
          wrapper.appendChild(label);
        }

        const dot = document.createElement('span');
        dot.className = isSelected
          ? 'relative w-4 h-4 rounded-full bg-sky-600 border-2 border-white shadow-md ring-2 ring-sky-300 transition-transform'
          : isChokepoint
            ? 'relative w-3.5 h-3.5 rounded-full bg-sky-500 border-2 border-white shadow-sm group-hover:scale-125 transition-transform'
            : 'relative w-3.5 h-3.5 rounded-full bg-amber-500 border-2 border-white shadow-sm group-hover:scale-125 transition-transform';
        wrapper.appendChild(dot);

        wrapper.onclick = () => {
          setSelectedPoint(pt);
          map.flyTo({ center: pt.coordinates, zoom: 5.2, duration: 900 });
        };

        const marker = new maplibregl.Marker({ element: wrapper, anchor: 'center' })
          .setLngLat(pt.coordinates)
          .addTo(map);
        markersRef.current.push(marker);
      });
    } else if (activeTab === 'blocs') {
      map.flyTo({ center: [15, 20], zoom: 1.35, duration: 700 });
    }
  }, [activeTab, selectedBloc, filteredPoints, selectedPoint]);

  // Handle draggable split pane between map and list
  useEffect(() => {
    const onMove = (clientX: number) => {
      if (!isDraggingSplitRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      const clamped = Math.max(35, Math.min(78, pct));
      setMapWidthPct(clamped);
      mapRef.current?.resize();
    };
    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX);
    };
    const handleUp = () => {
      if (isDraggingSplitRef.current) {
        isDraggingSplitRef.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        mapRef.current?.resize();
      }
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchend', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchend', handleUp);
    };
  }, []);

  const answeredCount = Object.keys(answers).length;
  const correctCount = drillQuestions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Dedicated Diplomat Mode Header (separate from Class 4-8 Navigator Mode) */}
      <header className="h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between shrink-0 z-20 transition-colors">
        <Link
          to="/"
          className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base hover:opacity-80"
          title="Back to Learning Doors"
        >
          <span className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center">
            <Globe className="w-4 h-4" />
          </span>
          <span className="hidden sm:inline">Social Atlas</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
            Global Diplomat Mode
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-500 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <Link
            to="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700"
            title="Switch Learning Mode"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Switch Mode</span>
          </Link>
        </div>
      </header>

      {/* Header & Tabs */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800">
                Global Diplomat Mode
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Model UN • International Relations • Civil & Foreign Services Worldwide
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              Geopolitics, Global Alliances & International Law
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'blocs', label: 'Alliances & Blocs', icon: Globe2 },
                { id: 'chokepoints', label: 'Chokepoints & Enclaves', icon: Anchor },
                { id: 'law', label: 'UN Law & Treaties', icon: Scale },
                { id: 'borders', label: 'Global Border Shifts', icon: History },
                { id: 'compare', label: 'Compare Countries', icon: ArrowLeftRight },
                { id: 'drills', label: 'Diplomacy Drills', icon: BrainCircuit },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`no-print flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
                    active
                      ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 shadow-xs transition-colors"
              title="Print / Export Current Diplomat Brief as A4 PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              Export A4 Brief
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* TAB 1 & 2: Interactive Map + Equal-Height List + Draggable Splitter + Full-Width Detail Card */}
        {(activeTab === 'blocs' || activeTab === 'chokepoints') && (
          <div className="flex flex-col gap-5">
            <div
              ref={splitContainerRef}
              style={{ '--map-w': `${mapWidthPct}%` } as React.CSSProperties}
              className="flex flex-col lg:flex-row items-stretch gap-4 lg:gap-0"
            >
              {/* Left: Map Window */}
              <div className="w-full lg:w-[var(--map-w)] lg:shrink-0">
                <div className="relative h-[380px] lg:h-[460px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm bg-sky-100 dark:bg-slate-900">
                  <div ref={mapContainerRef} className="w-full h-full" />
                  <div className="absolute top-3 left-3 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                    {activeTab === 'blocs' ? (
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: selectedBloc.color }}
                        />
                        <div>
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {selectedBloc.name}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {selectedBloc.membersIso3.length} highlighted member states
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                          <div>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {selectedPoint.name}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {selectedPoint.kind} • {selectedPoint.coordinates[1].toFixed(2)}°,{' '}
                              {selectedPoint.coordinates[0].toFixed(2)}°
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            mapRef.current?.flyTo({ center: [15, 20], zoom: 1.35, duration: 700 })
                          }
                          className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                          title="Zoom back out to full world view"
                        >
                          <RotateCcw className="w-3 h-3" />
                          World View
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Draggable Vertical Splitter (Desktop) */}
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize map and list panels"
                onMouseDown={() => {
                  isDraggingSplitRef.current = true;
                  document.body.style.cursor = 'col-resize';
                  document.body.style.userSelect = 'none';
                }}
                onTouchStart={() => {
                  isDraggingSplitRef.current = true;
                }}
                className="hidden lg:flex w-4 shrink-0 cursor-col-resize items-center justify-center group select-none"
                title="Drag to resize map and list"
              >
                <div className="w-1.5 h-16 rounded-full bg-slate-200 dark:bg-slate-700 group-hover:bg-sky-500 transition-colors flex items-center justify-center">
                  <GripVertical className="w-3 h-3 text-slate-500 dark:text-slate-300 group-hover:text-white" />
                </div>
              </div>

              {/* Right: Equal-Height Selector List */}
              <div className="w-full lg:flex-1 lg:min-w-0">
                {activeTab === 'blocs' ? (
                  <div className="h-[380px] lg:h-[460px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Select Global Bloc ({GLOBAL_BLOCS.length})
                      </h3>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        or click any country
                      </span>
                    </div>
                    <div className="relative mb-2.5 shrink-0">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder="Lookup country alliances (e.g. India, Brazil, Japan)..."
                        className="w-full pl-8 pr-7 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
                      />
                      {countrySearch && (
                        <button
                          type="button"
                          onClick={() => setCountrySearch('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                          aria-label="Clear country search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {countrySearch.trim().length >= 2 && (
                        <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg max-h-44 overflow-y-auto">
                          {ALL_COUNTRIES.filter((c) =>
                            c.name.toLowerCase().includes(countrySearch.trim().toLowerCase())
                          )
                            .slice(0, 8)
                            .map((c) => (
                              <button
                                key={c.iso3}
                                type="button"
                                onClick={() => {
                                  setInspectedIso3(c.iso3);
                                  setCountrySearch('');
                                }}
                                className="w-full text-left px-3 py-2 text-xs hover:bg-sky-50 dark:hover:bg-slate-800 flex items-center gap-2"
                              >
                                <img
                                  src={`https://flagcdn.com/w40/${c.flagCode.toLowerCase()}.png`}
                                  alt={c.name}
                                  className="w-4 h-3 object-cover rounded-[2px]"
                                />
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  {c.name}
                                </span>
                                <span className="text-[11px] text-slate-400 ml-auto">{c.iso3}</span>
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                    <div className="space-y-2 flex-1 overflow-y-auto pr-1">
                      {GLOBAL_BLOCS.map((bloc) => {
                        const active = selectedBloc.id === bloc.id;
                        return (
                          <button
                            key={bloc.id}
                            type="button"
                            onClick={() => setSelectedBloc(bloc)}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${
                              active
                                ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/60 shadow-xs'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-3 h-3 rounded-full shrink-0"
                                  style={{ backgroundColor: bloc.color }}
                                />
                                <span className="text-sm font-bold text-slate-900 dark:text-white">
                                  {bloc.shortName}
                                </span>
                              </div>
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                {bloc.membersIso3.length} members
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                              {bloc.name} — {bloc.category}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="h-[380px] lg:h-[460px] bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        Chokepoints & Enclaves ({filteredPoints.length})
                      </h3>
                      <div className="flex gap-1">
                        {(['all', 'Chokepoint', 'Enclave / Exclave'] as const).map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => setPointFilter(f)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                              pointFilter === f
                                ? 'bg-sky-600 text-white border-sky-600'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {f === 'all' ? 'All' : f === 'Chokepoint' ? 'Chokepoints' : 'Enclaves'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2 flex-1 overflow-y-auto pr-1">
                      {filteredPoints.map((pt) => {
                        const active = selectedPoint.id === pt.id;
                        return (
                          <button
                            key={pt.id}
                            type="button"
                            onClick={() => {
                              setSelectedPoint(pt);
                              mapRef.current?.flyTo({
                                center: pt.coordinates,
                                zoom: 5.2,
                                duration: 900,
                              });
                            }}
                            className={`w-full text-left p-3 rounded-xl border transition-all ${
                              active
                                ? 'border-sky-600 bg-sky-50/70 dark:bg-sky-950/60 shadow-xs'
                                : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-900 dark:text-white">
                                {pt.name}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  pt.kind === 'Chokepoint'
                                    ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                                    : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                }`}
                              >
                                {pt.kind}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                              {pt.region}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Click-a-Country / Search Alliance Lookup Card */}
            {activeTab === 'blocs' && inspectedIso3 && (
              <div className="w-full bg-sky-50/80 dark:bg-sky-950/40 rounded-2xl border border-sky-200 dark:border-sky-800 p-4 shadow-xs">
                {(() => {
                  const country = countryByIso.get(inspectedIso3);
                  const memberBlocs = GLOBAL_BLOCS.filter((b) =>
                    b.membersIso3.includes(inspectedIso3)
                  );
                  return (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {country && (
                          <img
                            src={`https://flagcdn.com/w80/${country.flagCode.toLowerCase()}.png`}
                            alt={country.name}
                            className="w-10 h-7 object-cover rounded-md border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        )}
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                              {country?.name ?? inspectedIso3}
                            </h3>
                            <span className="text-[11px] text-slate-500 dark:text-slate-400">
                              {country?.capital ? `Capital: ${country.capital}` : inspectedIso3}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {memberBlocs.length > 0 ? (
                              memberBlocs.map((b) => (
                                <button
                                  key={b.id}
                                  type="button"
                                  onClick={() => setSelectedBloc(b)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                                    selectedBloc.id === b.id
                                      ? 'bg-sky-600 text-white border-sky-600'
                                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                                  }`}
                                >
                                  <span
                                    className="w-2 h-2 rounded-full"
                                    style={{ backgroundColor: b.color }}
                                  />
                                  {b.shortName}
                                </button>
                              ))
                            ) : (
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                Not a member of the {GLOBAL_BLOCS.length} tracked blocs
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectedIso3(null)}
                        className="self-start sm:self-center p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-white/70 dark:hover:bg-slate-800"
                        aria-label="Close country alliance lookup"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })()}
              </div>
            )}

            {/* Bottom Full-Width Detail Card (spans under both Map and List) */}
            {activeTab === 'blocs' ? (
              <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                      {selectedBloc.category} • Founded {selectedBloc.founded}
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {selectedBloc.name}
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    <Building2 className="w-3.5 h-3.5 text-sky-500" />
                    {selectedBloc.headquarters}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                  {selectedBloc.summary}
                </p>
                <ul className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-2">
                  {selectedBloc.keyFocus.map((item) => (
                    <li
                      key={item}
                      className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800"
                    >
                      <span className="text-sky-500 font-bold mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
                    Member States ({selectedBloc.membersIso3.length}) — click any country to see all its alliances
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedBloc.membersIso3.map((iso) => {
                      const c = countryByIso.get(iso);
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => setInspectedIso3(iso)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                            inspectedIso3 === iso
                              ? 'bg-sky-600 text-white border-sky-600'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-sky-400'
                          }`}
                        >
                          {c && (
                            <img
                              src={`https://flagcdn.com/w40/${c.flagCode.toLowerCase()}.png`}
                              alt={c.name}
                              className="w-4 h-3 object-cover rounded-[2px]"
                            />
                          )}
                          <span>{c?.name ?? iso}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="w-full bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
                <div className="flex flex-col md:flex-row gap-5">
                  {/* Real Location Photo in Detail Card */}
                  {pointPhotos[selectedPoint.id] && (
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      className="md:w-72 h-44 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 relative group cursor-zoom-in bg-slate-100 dark:bg-slate-800"
                      title="Click to view full-size photograph"
                    >
                      <img
                        src={pointPhotos[selectedPoint.id]!.thumb}
                        alt={selectedPoint.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute bottom-2 right-2 px-2 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-bold flex items-center gap-1">
                        <Maximize2 className="w-3 h-3" />
                        View Photo
                      </span>
                    </button>
                  )}

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            selectedPoint.kind === 'Chokepoint'
                              ? 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {selectedPoint.kind}
                        </span>
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-1.5">
                          {selectedPoint.name}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {selectedPoint.region} • {selectedPoint.sovereignty}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
                      {selectedPoint.summary}
                    </p>
                    <div className="mt-3 p-3 rounded-xl bg-sky-50/70 dark:bg-sky-950/50 border border-sky-100 dark:border-sky-900">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
                        Strategic Significance
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">
                        {selectedPoint.strategicSignificance}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: International Law & Treaties */}
        {activeTab === 'law' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {INTERNATIONAL_LAW_TOPICS.map((topic) => (
              <div
                key={topic.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                      {topic.category}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {topic.badge}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">
                    {topic.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {topic.summary}
                  </p>
                  <ul className="mt-3 space-y-1.5">
                    {topic.keyPoints.map((pt) => (
                      <li
                        key={pt}
                        className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                      >
                        <span className="text-sky-500 font-bold mt-0.5">•</span>
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {topic.comparison && (
                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <p className="text-xs font-bold text-sky-700 dark:text-sky-300 mb-1.5">
                        {topic.comparison.leftLabel}
                      </p>
                      <ul className="space-y-1">
                        {topic.comparison.leftItems.map((i) => (
                          <li key={i} className="text-[11px] text-slate-600 dark:text-slate-300">
                            • {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 mb-1.5">
                        {topic.comparison.rightLabel}
                      </p>
                      <ul className="space-y-1">
                        {topic.comparison.rightItems.map((i) => (
                          <li key={i} className="text-[11px] text-slate-600 dark:text-slate-300">
                            • {i}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: Global Border Shifts */}
        {activeTab === 'borders' && (() => {
          const eras = [
            { label: 'All Eras (1945–Present)', match: () => true },
            {
              label: '1945–1960 (Post-WWII & Decolonization)',
              match: (p: string) => /194[5-9]|195\d|1960/.test(p),
            },
            {
              label: '1989–1995 (Cold War End & USSR)',
              match: (p: string) => /1989|199[0-5]/.test(p),
            },
            {
              label: '2000–Present (Modern Shifts)',
              match: (p: string) => /20[0-2]\d|Modern|21st/i.test(p),
            },
          ];
          const activeEra = eras[timelineEraIndex] ?? eras[0];
          const visibleShifts = BORDER_SHIFT_CASES.filter((cs) => activeEra.match(cs.period));
          const displayShifts = visibleShifts.length > 0 ? visibleShifts : BORDER_SHIFT_CASES;

          return (
            <div className="space-y-5">
              {/* Interactive Timeline Slider */}
              <div className="no-print bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <History className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Historical Era Timeline Slider
                    </span>
                  </div>
                  <span className="text-xs font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950 border border-sky-200 dark:border-sky-800 px-2.5 py-1 rounded-full">
                    {activeEra.label} ({displayShifts.length})
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={eras.length - 1}
                  step={1}
                  value={timelineEraIndex}
                  onChange={(e) => setTimelineEraIndex(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                  aria-label="Filter border shifts by historical era"
                />
                <div className="flex flex-wrap gap-1.5">
                  {eras.map((era, idx) => (
                    <button
                      key={era.label}
                      type="button"
                      onClick={() => setTimelineEraIndex(idx)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                        timelineEraIndex === idx
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      {era.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {displayShifts.map((cs) => (
                  <div
                    key={cs.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                        {cs.period}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {cs.region}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mt-2">
                      {cs.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {cs.summary}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {cs.keyMilestones.map((m) => (
                        <li
                          key={m}
                          className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                        >
                          <span className="text-sky-500 font-bold mt-0.5">•</span>
                          <span>{m}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        Geopolitical Outcome
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-200 mt-1">{cs.outcome}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        {/* TAB 5: Compare Countries (Side-by-Side for Model UN & Researchers) */}
        {activeTab === 'compare' && (() => {
          const countryA = countryByIso.get(compareIsoA) ?? ALL_COUNTRIES[0];
          const countryB = countryByIso.get(compareIsoB) ?? ALL_COUNTRIES[1];
          const blocsA = GLOBAL_BLOCS.filter((b) => b.membersIso3.includes(countryA.iso3));
          const blocsB = GLOBAL_BLOCS.filter((b) => b.membersIso3.includes(countryB.iso3));
          const sharedBlocs = blocsA.filter((b) => b.membersIso3.includes(countryB.iso3));

          const rows: { label: string; valA: string; valB: string }[] = [
            { label: 'Capital', valA: countryA.capital, valB: countryB.capital },
            { label: 'Continent', valA: countryA.continent, valB: countryB.continent },
            { label: 'Population', valA: countryA.population ?? '—', valB: countryB.population ?? '—' },
            { label: 'Area', valA: countryA.area ?? '—', valB: countryB.area ?? '—' },
            { label: 'GDP', valA: countryA.gdp ?? '—', valB: countryB.gdp ?? '—' },
            { label: 'Currency', valA: countryA.navigator.currency, valB: countryB.navigator.currency },
            {
              label: 'Languages',
              valA: countryA.navigator.languages.join(', '),
              valB: countryB.navigator.languages.join(', '),
            },
            { label: 'Time Zone', valA: countryA.utcOffset, valB: countryB.utcOffset },
            {
              label: 'UN Joined',
              valA: String(countryA.navigator.unJoinedYear),
              valB: String(countryB.navigator.unJoinedYear),
            },
          ];

          return (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      Side-by-Side Country Comparison
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Compare demographics, economic scale, time zones, and shared diplomatic blocs
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCompareIsoA(compareIsoB);
                      setCompareIsoB(compareIsoA);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Swap
                  </button>
                </div>

                {/* Country Selectors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {[
                    { label: 'Country A', value: compareIsoA, setter: setCompareIsoA, country: countryA },
                    { label: 'Country B', value: compareIsoB, setter: setCompareIsoB, country: countryB },
                  ].map((side) => (
                    <div
                      key={side.label}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center gap-3"
                    >
                      <img
                        src={`https://flagcdn.com/w80/${side.country.flagCode.toLowerCase()}.png`}
                        alt={side.country.name}
                        className="w-12 h-8 object-cover rounded-md border border-slate-200 dark:border-slate-700 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                          {side.label}
                        </label>
                        <select
                          value={side.value}
                          onChange={(e) => side.setter(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg text-sm font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        >
                          {ALL_COUNTRIES.map((c) => (
                            <option key={c.iso3} value={c.iso3}>
                              {c.name} ({c.iso3})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Comparison Table */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {rows.map((r) => (
                    <div
                      key={r.label}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2 px-4 py-2.5 text-xs bg-white dark:bg-slate-900"
                    >
                      <span className="font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        {r.label}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-white">{r.valA}</span>
                      <span className="font-semibold text-slate-900 dark:text-white">{r.valB}</span>
                    </div>
                  ))}
                </div>

                {/* Shared & Individual Alliances */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider mb-2">
                      Shared Blocs ({sharedBlocs.length})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {sharedBlocs.length > 0 ? (
                        sharedBlocs.map((b) => (
                          <span
                            key={b.id}
                            className="px-2.5 py-1 rounded-full text-xs font-bold bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200"
                          >
                            {b.shortName}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-500">No shared blocs in tracked list</span>
                      )}
                    </div>
                  </div>
                  {[
                    { name: countryA.name, blocs: blocsA },
                    { name: countryB.name, blocs: blocsB },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                    >
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-2">
                        {item.name} Blocs ({item.blocs.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.blocs.length > 0 ? (
                          item.blocs.map((b) => (
                            <span
                              key={b.id}
                              className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                            >
                              {b.shortName}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-slate-500">None in tracked list</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB 6: Diplomacy Drills (Global MCQs + Policy Briefs) */}
        {activeTab === 'drills' && (
          <div className="space-y-8">
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Global Geopolitics & Diplomacy Practice ({answeredCount}/{drillQuestions.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Score: <span className="font-bold text-sky-600">{correctCount}</span> /{' '}
                    {drillQuestions.length} • Questions &amp; options shuffle every round
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        'All',
                        'Blocs & Alliances',
                        'Chokepoints & Borders',
                        'International Law',
                        'Global History',
                      ] as const
                    ).map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => loadNewQuestions(topic)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                          drillTopic === topic
                            ? 'bg-sky-600 text-white border-sky-600'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => loadNewQuestions(drillTopic)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 shadow-xs"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    New Questions
                  </button>
                  {answeredCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setAnswers({})}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {drillQuestions.map((q, idx) => {
                  const chosen = answers[q.id];
                  const isAnswered = chosen !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                          Q{idx + 1} • {q.topic}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                        {q.question}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = chosen === optIdx;
                          const isRight = q.correctIndex === optIdx;
                          let style =
                            'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800';
                          if (isAnswered) {
                            if (isRight) {
                              style =
                                'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200';
                            } else if (isSelected) {
                              style =
                                'border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200';
                            }
                          }
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={isAnswered}
                              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                              className={`w-full text-left px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 transition-colors ${style}`}
                            >
                              <span>{opt}</span>
                              {isAnswered && isRight && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                              {isAnswered && isSelected && !isRight && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                          <span className="font-bold text-slate-900 dark:text-white">
                            Explanation:{' '}
                          </span>
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Policy Briefs */}
            <section>
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5 text-sky-600" />
                Global Policy & Briefing Cards
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {POLICY_BRIEFS.map((brief) => (
                  <div
                    key={brief.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs"
                  >
                    <span className="text-[11px] font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                      {brief.theme}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                      {brief.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {brief.summary}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {brief.pillars.map((p) => (
                        <li
                          key={p}
                          className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                        >
                          <span className="text-sky-500 font-bold">•</span>
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Full-Screen Photo Lightbox */}
      {lightboxOpen && pointPhotos[selectedPoint.id] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900"
              aria-label="Close photo lightbox"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={pointPhotos[selectedPoint.id]!.full}
              alt={selectedPoint.name}
              className="w-full max-h-[70vh] object-contain bg-slate-950"
            />
            <div className="p-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  {selectedPoint.name}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedPoint.region} • {selectedPoint.sovereignty}
                </p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
                {selectedPoint.kind}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
