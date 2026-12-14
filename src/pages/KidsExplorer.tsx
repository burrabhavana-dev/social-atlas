import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Sparkles,
  Volume2,
  Sun,
  Printer,
  Home,
  Globe2,
  Flag,
  Palette,
  Play,
  Pause,
  Waves,
  Orbit,
  Star,
  Eye,
  RotateCcw,
} from 'lucide-react';
import { ALL_COUNTRIES } from '../data/countries';
import {
  KID_CONTINENTS,
  KID_OCEANS,
  KID_COUNTRIES,
  SOLAR_SYSTEM_BODIES,
  KidContinent,
  KidOcean,
  SolarBody,
} from '../data/kidsData';
import { SolarSystem3D } from '../components/SolarSystem3D';
import { CountrySocialProfile } from '../types/atlas';

type KidsTab = 'globe' | 'solar' | 'animals' | 'coloring' | 'quiz';
type ColoringMode = 'countries' | 'flags' | 'flags-match' | 'planets';

interface KidCountryEntry {
  profile: CountrySocialProfile;
  funFact: string;
}

function worldGeometryTo2dSvgPath(geometry: GeoJSON.Geometry): string {
  const polygons: number[][][][] =
    geometry.type === 'Polygon'
      ? [geometry.coordinates]
      : geometry.type === 'MultiPolygon'
        ? geometry.coordinates
        : geometry.type === 'GeometryCollection'
          ? geometry.geometries.flatMap((g) =>
              g.type === 'Polygon'
                ? [g.coordinates]
                : g.type === 'MultiPolygon'
                  ? g.coordinates
                  : []
            )
          : [];

  return polygons
    .map((poly) =>
      poly
        .map((ring) => {
          if (ring.length === 0) return '';
          return (
            ring
              .map(([lon, lat], idx) => {
                const clampedLat = Math.max(-84, Math.min(84, lat));
                const x = (((lon + 180) / 360) * 720).toFixed(1);
                const y = (((84 - clampedLat) / 168) * 340 + 10).toFixed(1);
                return `${idx === 0 ? 'M' : 'L'}${x},${y}`;
              })
              .join(' ') + ' Z'
          );
        })
        .join(' ')
    )
    .join(' ');
}

function speakText(text: string, onEnd?: () => void) {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onEnd?.();
  };

  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) globalThis.setTimeout(finish, 900);
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.92;
    utter.pitch = 1.05;
    if (onEnd) {
      const safetyTimer = window.setTimeout(finish, 4500);
      const done = () => {
        window.clearTimeout(safetyTimer);
        finish();
      };
      utter.onend = done;
      utter.onerror = done;
    }
    window.speechSynthesis.speak(utter);
  } catch {
    if (onEnd) window.setTimeout(finish, 900);
  }
}

function normalizeLonRanges(startLon: number, endLon: number): [number, number][] {
  // Normalize [startLon, endLon] (width <= 180) into 1 or 2 ranges within [-180, 180]
  const wrap = (l: number) => {
    let x = ((l + 180) % 360 + 360) % 360 - 180;
    return x === -180 && l > 0 ? 180 : x;
  };
  const a = wrap(startLon);
  const b = wrap(endLon);
  if (a < b) return [[a, b]];
  return [
    [a, 180],
    [-180, b],
  ];
}

function makeBandFeature(lonMin: number, lonMax: number, kind: 'night' | 'twilight'): GeoJSON.Feature {
  return {
    type: 'Feature',
    properties: { kind },
    geometry: {
      type: 'Polygon',
      coordinates: [
        [
          [lonMin, -85.05],
          [lonMax, -85.05],
          [lonMax, 85.05],
          [lonMin, 85.05],
          [lonMin, -85.05],
        ],
      ],
    },
  };
}

function buildSolarTerminatorGeoJSON(hourUtc: number, overrideSunLon?: number): GeoJSON.FeatureCollection {
  // Subsolar longitude: 12:00 UTC -> 0°, 18:00 UTC -> -90°, 0:00 UTC -> 180°
  const sunLon = overrideSunLon !== undefined ? overrideSunLon : (12 - hourUtc) * 15;
  const nightStart = sunLon + 90;
  const nightEnd = sunLon + 270;

  const features: GeoJSON.Feature[] = [];
  normalizeLonRanges(nightStart, nightEnd).forEach(([a, b]) => {
    features.push(makeBandFeature(a, b, 'night'));
  });
  // Sunset & Sunrise twilight bands (14° wide along both terminators)
  normalizeLonRanges(sunLon + 83, sunLon + 97).forEach(([a, b]) => {
    features.push(makeBandFeature(a, b, 'twilight'));
  });
  normalizeLonRanges(sunLon - 97, sunLon - 83).forEach(([a, b]) => {
    features.push(makeBandFeature(a, b, 'twilight'));
  });

  return { type: 'FeatureCollection', features };
}

function getCountryFitBounds(
  profile: CountrySocialProfile,
  geom?: GeoJSON.Geometry
): [[number, number], [number, number]] {
  if (profile.bounds) {
    const [[w, s], [e, n]] = profile.bounds;
    if (e - w < 220) {
      return [
        [w, Math.max(-84, s)],
        [e, Math.min(84, n)],
      ];
    }
  }
  if (geom) {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    const visit = (coords: unknown) => {
      if (Array.isArray(coords) && typeof coords[0] === 'number') {
        const [lon, lat] = coords as [number, number];
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
      } else if (Array.isArray(coords)) {
        coords.forEach(visit);
      }
    };
    if ('coordinates' in geom) visit(geom.coordinates);
    else if (geom.type === 'GeometryCollection') geom.geometries.forEach((g) => 'coordinates' in g && visit(g.coordinates));
    if (isFinite(minLon) && maxLon - minLon < 220) {
      return [
        [minLon, Math.max(-84, minLat)],
        [maxLon, Math.min(84, maxLat)],
      ];
    }
  }
  const [clon, clat] = profile.coordinates;
  return [
    [clon - 12, Math.max(-84, clat - 8)],
    [clon + 12, Math.min(84, clat + 8)],
  ];
}

export function KidsExplorer() {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<KidsTab>('globe');
  const [coloringMode, setColoringMode] = useState<ColoringMode>('countries');
  const [flagSheetIndex, setFlagSheetIndex] = useState<number>(0);
  const [showAnswerKey, setShowAnswerKey] = useState<boolean>(false);
  const [selectedMatchFlagIso, setSelectedMatchFlagIso] = useState<string | null>(null);
  const [matchedFlagIsos, setMatchedFlagIsos] = useState<Record<string, boolean>>({});
  const [wrongMatchShake, setWrongMatchShake] = useState<string | null>(null);
  const [quizRoundSeed, setQuizRoundSeed] = useState<number>(0);
  const [quizIndex, setQuizIndex] = useState<number>(0);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [isEarthMapReady, setIsEarthMapReady] = useState<boolean>(false);
  const [is2dMapActive, setIs2dMapActive] = useState<boolean>(false);
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [selectedSolarBody, setSelectedSolarBody] = useState<SolarBody>(SOLAR_SYSTEM_BODIES[3]); // Earth
  const [selectedContinent, setSelectedContinent] = useState<KidContinent>(KID_CONTINENTS[0]);
  const [selectedOcean, setSelectedOcean] = useState<KidOcean | null>(null);
  const dayHour = 12;
  const [autoSunLock, setAutoSunLock] = useState<boolean>(true); // Lock sunlit side to fixed Sun on left
  const [isSpinning, setIsSpinning] = useState<boolean>(true);
  const [fastSpin, setFastSpin] = useState<boolean>(false);
  const [geoFeaturesByIso, setGeoFeaturesByIso] = useState<Record<string, GeoJSON.Geometry>>({});

  const isSpinningRef = useRef<boolean>(isSpinning);
  isSpinningRef.current = isSpinning;
  const fastSpinRef = useRef<boolean>(fastSpin);
  fastSpinRef.current = fastSpin;
  const autoSunLockRef = useRef<boolean>(autoSunLock);
  autoSunLockRef.current = autoSunLock;
  const orbitDotRef = useRef<SVGCircleElement | null>(null);

// 48 non-sovereign territories/dependencies excluded so Kids Explorer shows the 195 sovereign countries
const TERRITORY_ONLY_ISOS = new Set([
  'MNP', 'VIR', 'GUM', 'ASM', 'PRI', 'SGS', 'IOT', 'SHN', 'PCN', 'AIA',
  'FLK', 'CYM', 'BMU', 'VGB', 'TCA', 'MSR', 'JEY', 'GGY', 'IMN', 'TWN',
  'SOL', 'NIU', 'COK', 'ABW', 'CUW', 'SAH', 'KOS', 'PSX', 'SPM', 'WLF',
  'MAF', 'BLM', 'PYF', 'NCL', 'ATF', 'ALD', 'GRL', 'FRO', 'CYN', 'MAC',
  'HKG', 'IOA', 'HMD', 'NFK', 'ATC', 'KAS', 'ATA', 'SXM',
]);

// 10 distinct worksheet sets, each with 6 countries (1 per inhabited continent)
const FLAG_WORKSHEET_SETS: string[][] = [
  ['IND', 'BRA', 'KEN', 'FRA', 'USA', 'AUS'],
  ['JPN', 'ARG', 'EGY', 'DEU', 'CAN', 'NZL'],
  ['CHN', 'COL', 'ZAF', 'ITA', 'MEX', 'FJI'],
  ['KOR', 'PER', 'NGA', 'ESP', 'CUB', 'PNG'],
  ['THA', 'CHL', 'MAR', 'GBR', 'JAM', 'WSM'],
  ['IDN', 'ECU', 'ETH', 'NOR', 'PAN', 'TON'],
  ['VNM', 'BOL', 'GHA', 'SWE', 'CRI', 'VUT'],
  ['SAU', 'PRY', 'TZA', 'GRC', 'GTM', 'SLB'],
  ['TUR', 'URY', 'DZA', 'POL', 'DOM', 'PLW'],
  ['NPL', 'VEN', 'SEN', 'PRT', 'HTI', 'FSM'],
];

function renderFlagOutlineSvg(iso3: string) {
  switch (iso3) {
    // Vertical tricolors
    case 'FRA':
    case 'ITA':
    case 'NGA':
    case 'MEX':
    case 'PER':
    case 'GTM':
    case 'SEN':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="30" y1="0" x2="30" y2="60" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="60" y1="0" x2="60" y2="60" stroke="#0f172a" strokeWidth="1.8" />
          {(iso3 === 'MEX' || iso3 === 'PER' || iso3 === 'GTM') && (
            <circle cx="45" cy="30" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          )}
          {iso3 === 'SEN' && (
            <polygon
              points="45,22 47,28 53,28 48,32 50,38 45,34 40,38 42,32 37,28 43,28"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.4"
            />
          )}
        </svg>
      );
    // Horizontal bicolors
    case 'IDN':
    case 'POL':
    case 'HTI':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="0" y1="30" x2="90" y2="30" stroke="#0f172a" strokeWidth="1.8" />
          {iso3 === 'HTI' && (
            <rect x="35" y="21" width="20" height="18" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
          )}
        </svg>
      );
    // Horizontal tricolors with central emblem
    case 'IND':
    case 'ARG':
    case 'EGY':
    case 'ETH':
    case 'GHA':
    case 'BOL':
    case 'PRY':
    case 'VEN':
    case 'ECU':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="0" y1="20" x2="90" y2="20" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="0" y1="40" x2="90" y2="40" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="45" cy="30" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          {iso3 === 'IND' && <circle cx="45" cy="30" r="1.5" fill="#0f172a" />}
        </svg>
      );
    // Single centered circle / sun / crescent
    case 'JPN':
    case 'PLW':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <circle cx={iso3 === 'PLW' ? 38 : 45} cy="30" r="14" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    case 'KOR':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <circle cx="45" cy="30" r="13" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <path d="M32,30 A6.5,6.5 0 0,1 45,30 A6.5,6.5 0 0,0 58,30" fill="none" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="16" y1="14" x2="24" y2="22" stroke="#0f172a" strokeWidth="2" />
          <line x1="66" y1="22" x2="74" y2="14" stroke="#0f172a" strokeWidth="2" />
          <line x1="16" y1="46" x2="24" y2="38" stroke="#0f172a" strokeWidth="2" />
          <line x1="66" y1="38" x2="74" y2="46" stroke="#0f172a" strokeWidth="2" />
        </svg>
      );
    case 'BRA':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <polygon points="45,8 78,30 45,52 12,30" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="45" cy="30" r="10" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <path d="M35.5,28 Q45,33 54.5,28" fill="none" stroke="#0f172a" strokeWidth="1.4" />
        </svg>
      );
    case 'KEN':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="0" y1="18" x2="90" y2="18" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="0" y1="22" x2="90" y2="22" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="0" y1="38" x2="90" y2="38" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="0" y1="42" x2="90" y2="42" stroke="#0f172a" strokeWidth="1.6" />
          <ellipse cx="45" cy="30" rx="8" ry="15" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
        </svg>
      );
    // Canton + stars / Union flags
    case 'AUS':
    case 'NZL':
    case 'FJI':
    case 'USA':
    case 'CHL':
    case 'URY':
    case 'GRC':
    case 'TON':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          {(iso3 === 'USA' || iso3 === 'URY' || iso3 === 'GRC') && (
            <>
              <line x1="0" y1="12" x2="90" y2="12" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="0" y1="24" x2="90" y2="24" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="0" y1="36" x2="90" y2="36" stroke="#0f172a" strokeWidth="1.2" />
              <line x1="0" y1="48" x2="90" y2="48" stroke="#0f172a" strokeWidth="1.2" />
            </>
          )}
          <rect x="0" y="0" width="40" height="30" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          {(iso3 === 'AUS' || iso3 === 'NZL' || iso3 === 'FJI' || iso3 === 'GRC' || iso3 === 'TON') && (
            <>
              <line x1="20" y1="0" x2="20" y2="30" stroke="#0f172a" strokeWidth="2.2" />
              <line x1="0" y1="15" x2="40" y2="15" stroke="#0f172a" strokeWidth="2.2" />
            </>
          )}
          {(iso3 === 'CHL' || iso3 === 'USA') && (
            <circle cx="20" cy="15" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          )}
          {(iso3 === 'AUS' || iso3 === 'NZL') && (
            <>
              <circle cx="65" cy="18" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx="74" cy="30" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx="65" cy="44" r="3" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
            </>
          )}
        </svg>
      );
    // Nordic / Full Cross flags
    case 'NOR':
    case 'SWE':
    case 'GBR':
    case 'DOM':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1={iso3 === 'GBR' || iso3 === 'DOM' ? 45 : 32} y1="0" x2={iso3 === 'GBR' || iso3 === 'DOM' ? 45 : 32} y2="60" stroke="#0f172a" strokeWidth="5" />
          <line x1="0" y1="30" x2="90" y2="30" stroke="#0f172a" strokeWidth="5" />
          {iso3 === 'GBR' && (
            <>
              <line x1="0" y1="0" x2="90" y2="60" stroke="#0f172a" strokeWidth="2.2" />
              <line x1="90" y1="0" x2="0" y2="60" stroke="#0f172a" strokeWidth="2.2" />
            </>
          )}
        </svg>
      );
    // Triangle / Chevron flags
    case 'CUB':
    case 'ZAF':
    case 'JAM':
    case 'VUT':
    case 'NPL':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          {iso3 === 'JAM' ? (
            <>
              <line x1="0" y1="0" x2="90" y2="60" stroke="#0f172a" strokeWidth="3" />
              <line x1="90" y1="0" x2="0" y2="60" stroke="#0f172a" strokeWidth="3" />
            </>
          ) : (
            <>
              <line x1="0" y1="20" x2="90" y2="20" stroke="#0f172a" strokeWidth="1.5" />
              <line x1="0" y1="40" x2="90" y2="40" stroke="#0f172a" strokeWidth="1.5" />
              <polygon points="0,0 40,30 0,60" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
            </>
          )}
        </svg>
      );
    // Canada leaf band
    case 'CAN':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="22" y1="0" x2="22" y2="60" stroke="#0f172a" strokeWidth="1.8" />
          <line x1="68" y1="0" x2="68" y2="60" stroke="#0f172a" strokeWidth="1.8" />
          <polygon points="45,14 51,26 60,24 53,34 56,42 45,38 34,42 37,34 30,24 39,26" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    // Stars / Crescent / Diagonal / 5-stripe
    case 'CHN':
    case 'VNM':
    case 'MAR':
    case 'TUR':
    case 'DZA':
    case 'FSM':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          {(iso3 === 'TUR' || iso3 === 'DZA') ? (
            <>
              {iso3 === 'DZA' && <line x1="45" y1="0" x2="45" y2="60" stroke="#0f172a" strokeWidth="1.6" />}
              <circle cx="40" cy="30" r="12" fill="#ffffff" stroke="#0f172a" strokeWidth="1.8" />
              <circle cx="44" cy="30" r="9.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
            </>
          ) : (
            <polygon
              points="45,17 48.5,27 59,27 50.5,33 53.5,43 45,37 36.5,43 39.5,33 31,27 41.5,27"
              fill="#ffffff"
              stroke="#0f172a"
              strokeWidth="1.6"
            />
          )}
        </svg>
      );
    case 'THA':
    case 'CRI':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="0" y1="12" x2="90" y2="12" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="0" y1="22" x2="90" y2="22" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="0" y1="38" x2="90" y2="38" stroke="#0f172a" strokeWidth="1.5" />
          <line x1="0" y1="48" x2="90" y2="48" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    case 'TZA':
    case 'SLB':
    case 'PNG':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="0" y1="60" x2="90" y2="0" stroke="#0f172a" strokeWidth="3.5" />
        </svg>
      );
    case 'PAN':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="45" y1="0" x2="45" y2="60" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="0" y1="30" x2="90" y2="30" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="22.5" cy="15" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
          <circle cx="67.5" cy="45" r="5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
        </svg>
      );
    case 'PRT':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="34" y1="0" x2="34" y2="60" stroke="#0f172a" strokeWidth="1.8" />
          <circle cx="34" cy="30" r="9" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      );
    case 'SAU':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <rect x="20" y="18" width="50" height="10" rx="2" fill="#ffffff" stroke="#0f172a" strokeWidth="1.4" />
          <line x1="22" y1="40" x2="68" y2="40" stroke="#0f172a" strokeWidth="2.2" />
        </svg>
      );
    case 'WSM':
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <rect x="0" y="0" width="42" height="30" fill="#ffffff" stroke="#0f172a" strokeWidth="1.6" />
          <circle cx="21" cy="10" r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="14" cy="18" r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
          <circle cx="28" cy="18" r="2.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 90 60" className="w-24 h-16 border-2 border-slate-900 bg-white shrink-0">
          <line x1="0" y1="20" x2="90" y2="20" stroke="#0f172a" strokeWidth="1.6" />
          <line x1="0" y1="40" x2="90" y2="40" stroke="#0f172a" strokeWidth="1.6" />
        </svg>
      );
  }
}

  const kidEntries = useMemo<KidCountryEntry[]>(() => {
    const customByIso = new Map(KID_COUNTRIES.map((k) => [k.iso3, k.funFact]));
    return ALL_COUNTRIES.filter((profile) => !TERRITORY_ONLY_ISOS.has(profile.iso3)).map(
      (profile) => ({
        profile,
        funFact:
          customByIso.get(profile.iso3) ??
          `${profile.name} is in ${profile.continent}, and its capital city is ${profile.capital}!`,
      })
    );
  }, []);

  const filteredEntries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    return kidEntries.filter((e) => {
      const matchesCont =
        selectedContinent.id === 'all' || e.profile.continent === selectedContinent.id;
      const matchesQuery =
        !q ||
        e.profile.name.toLowerCase().includes(q) ||
        e.profile.capital.toLowerCase().includes(q);
      return matchesCont && matchesQuery;
    });
  }, [kidEntries, selectedContinent, countrySearch]);

  const [selectedCountryIso, setSelectedCountryIso] = useState<string>(
    () => searchParams.get('country')?.toUpperCase() ?? ''
  );
  useEffect(() => {
    const paramIso = searchParams.get('country')?.toUpperCase();
    if (paramIso && kidEntries.some((e) => e.profile.iso3 === paramIso)) {
      setSelectedCountryIso(paramIso);
      setActiveTab('globe');
    }
  }, [searchParams, kidEntries]);
  const selectedEntry = useMemo(
    () => kidEntries.find((e) => e.profile.iso3 === selectedCountryIso) ?? kidEntries[0],
    [kidEntries, selectedCountryIso]
  );

  const selectedOceanRef = useRef<KidOcean | null>(selectedOcean);
  selectedOceanRef.current = selectedOcean;

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const oceanMarkersRef = useRef<maplibregl.Marker[]>([]);

  // Globe always keeps crisp daytime ocean & land; Solar Terminator overlays Night & Sunset on one side
  const oceanColor = '#60a5fa';
  const landColor = '#fef3c7';
  const highlightColor = '#f43f5e';
  const borderColor = '#d97706';

  // Load GeoJSON geometries for coloring sheets once
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/data/world_countries_50m.geojson').then((r) => r.json()),
      fetch('/data/india_outer.geojson').then((r) => r.json()),
    ])
      .then(([worldGeo, indiaGeo]) => {
        if (cancelled) return;
        const map: Record<string, GeoJSON.Geometry> = {};
        (worldGeo.features || []).forEach((f: GeoJSON.Feature) => {
          const props = (f.properties || {}) as Record<string, unknown>;
          const iso3 = String(props.ADM0_A3 ?? props.ISO_A3 ?? f.id ?? '');
          if (iso3 && iso3 !== 'IND' && f.geometry) {
            map[iso3] = f.geometry;
          }
        });
        if (indiaGeo) {
          map.IND = indiaGeo.type === 'Feature' ? indiaGeo.geometry : indiaGeo;
        }
        setGeoFeaturesByIso(map);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Initialize 3D Kids Globe + Revolving Animation + Ocean Markers
  useEffect(() => {
    if (activeTab !== 'globe') {
      setIsEarthMapReady(false);
      oceanMarkersRef.current.forEach((m) => m.remove());
      oceanMarkersRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      return;
    }
    if (!mapContainerRef.current || mapRef.current) return;
    setIsEarthMapReady(false);

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        projection: { type: 'globe' },
        sky: {
          'sky-color': '#030712',
          'horizon-color': '#0f172a',
          'fog-color': '#030712',
          'sky-horizon-blend': 0.5,
          'horizon-fog-blend': 0.5,
          'fog-ground-blend': 0.5,
        },
        sources: {},
        layers: [
          {
            id: 'kids-ocean',
            type: 'background',
            paint: { 'background-color': oceanColor },
          },
        ],
      } as maplibregl.StyleSpecification,
      center: selectedContinent.center,
      zoom: selectedContinent.zoom,
      pitch: 23.5,
      bearing: -15,
      minZoom: 0.65,
      maxZoom: 10,
      attributionControl: false,
      renderWorldCopies: false,
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

    // Pause spinning when user interacts manually
    const stopSpin = () => setIsSpinning(false);
    map.on('dragstart', stopSpin);
    map.on('wheel', stopSpin);
    map.on('touchstart', stopSpin);

    let animFrameId: number | null = null;
    let orbitAngle = 0.6;
    const spinGlobe = () => {
      if (isSpinningRef.current && mapRef.current) {
        const c = mapRef.current.getCenter();
        const step = fastSpinRef.current ? 0.34 : 0.16;
        const nextLng = c.lng - step;
        // Earth rotates West -> East, so camera pans Westward (lng - step)
        mapRef.current.setCenter([nextLng, c.lat]);

        // Advance Earth's orbit around the fixed Sun in the mini-orbit indicator
        orbitAngle += fastSpinRef.current ? 0.024 : 0.012;
        if (orbitDotRef.current) {
          const ox = 28 + Math.cos(orbitAngle) * 19;
          const oy = 28 + Math.sin(orbitAngle) * 19;
          orbitDotRef.current.setAttribute('cx', ox.toFixed(1));
          orbitDotRef.current.setAttribute('cy', oy.toFixed(1));
        }

        // Keep the sunlit half locked toward the fixed Sun on the left side of the frame
        if (autoSunLockRef.current) {
          const termSource = mapRef.current.getSource('kids-terminator') as
            | maplibregl.GeoJSONSource
            | undefined;
          if (termSource) {
            termSource.setData(buildSolarTerminatorGeoJSON(12, nextLng - 75));
          }
        }
      }
      animFrameId = requestAnimationFrame(spinGlobe);
    };

    map.on('load', async () => {
      try {
        map.setProjection({ type: 'globe' });
        map.setSky({
          'sky-color': '#030712',
          'horizon-color': '#0f172a',
          'fog-color': '#030712',
          'sky-horizon-blend': 0.5,
          'horizon-fog-blend': 0.5,
          'fog-ground-blend': 0.5,
        });
      } catch {
        // Fallback cleanly if globe/sky isn't supported
      }

      try {
        const [worldRes, indiaRes] = await Promise.all([
          fetch('/data/world_countries_50m.geojson'),
          fetch('/data/india_outer.geojson'),
        ]);
        const worldGeo = await worldRes.json();
        const indiaGeo = await indiaRes.json();

        const worldFeatures: GeoJSON.Feature[] = [];
        (worldGeo.features || [])
          .filter((f: GeoJSON.Feature) => {
            const props = (f.properties || {}) as Record<string, unknown>;
            const adm0 = String(props.ADM0_A3 ?? props.ISO_A3 ?? f.id ?? '');
            return adm0 !== 'IND' && adm0 !== 'KAS';
          })
          .forEach((f: GeoJSON.Feature) => {
            const props = (f.properties || {}) as Record<string, unknown>;
            const iso3 = String(props.ADM0_A3 ?? props.ISO_A3 ?? f.id ?? '');
            const continent = iso3 === 'RUS' ? 'Asia' : String(props.CONTINENT ?? '');

            // Split French Guiana out of France MultiPolygon so South America highlights 100%
            if (iso3 === 'FRA' && f.geometry?.type === 'MultiPolygon') {
              const europePolys: number[][][][] = [];
              const southAmericaPolys: number[][][][] = [];
              f.geometry.coordinates.forEach((poly) => {
                const firstPt = poly[0]?.[0];
                if (firstPt && firstPt[0] < -30 && firstPt[1] < 15) {
                  southAmericaPolys.push(poly);
                } else {
                  europePolys.push(poly);
                }
              });
              if (europePolys.length > 0) {
                worldFeatures.push({
                  ...f,
                  geometry: { type: 'MultiPolygon', coordinates: europePolys },
                  properties: { ...props, iso3, continent: 'Europe' },
                });
              }
              if (southAmericaPolys.length > 0) {
                worldFeatures.push({
                  ...f,
                  geometry: { type: 'MultiPolygon', coordinates: southAmericaPolys },
                  properties: { ...props, iso3: 'GUF', continent: 'South America' },
                });
              }
              return;
            }

            worldFeatures.push({
              ...f,
              properties: { ...props, iso3, continent },
            });
          });

        const indiaFeatures: GeoJSON.Feature[] = [
          {
            type: 'Feature',
            geometry: indiaGeo.type === 'Feature' ? indiaGeo.geometry : indiaGeo,
            properties: { iso3: 'IND', continent: 'Asia', NAME: 'India' },
          },
        ];

        map.addSource('kids-world', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: worldFeatures },
        });
        map.addSource('kids-india', {
          type: 'geojson',
          data: { type: 'FeatureCollection', features: indiaFeatures },
        });

        map.addLayer({
          id: 'kids-land',
          type: 'fill',
          source: 'kids-world',
          paint: { 'fill-color': landColor, 'fill-opacity': 0.95 },
        });

        // Highlight entire selected continent (solid fill-opacity: 1 so no quadrant/overlap shading)
        map.addLayer({
          id: 'kids-continent-highlight',
          type: 'fill',
          source: 'kids-world',
          filter: ['==', ['get', 'continent'], selectedContinent.id],
          layout: {
            visibility: selectedContinent.id === 'all' ? 'none' : 'visible',
          },
          paint: {
            'fill-color': selectedContinent.color,
            'fill-opacity': 1,
          },
        });

        map.addLayer({
          id: 'kids-selected',
          type: 'fill',
          source: 'kids-world',
          filter: ['==', ['get', 'iso3'], selectedCountryIso],
          paint: { 'fill-color': highlightColor, 'fill-opacity': 0.9 },
        });

        map.addLayer({
          id: 'kids-borders',
          type: 'line',
          source: 'kids-world',
          filter: ['!=', ['get', 'iso3'], 'ATA'],
          paint: { 'line-color': borderColor, 'line-width': 0.9 },
        });

        // Official India outline rendered on top
        map.addLayer({
          id: 'kids-india-land',
          type: 'fill',
          source: 'kids-india',
          paint: {
            'fill-color':
              selectedCountryIso === 'IND'
                ? highlightColor
                : selectedContinent.id === 'Asia'
                  ? selectedContinent.color
                  : landColor,
            'fill-opacity': 1,
          },
        });
        map.addLayer({
          id: 'kids-india-border',
          type: 'line',
          source: 'kids-india',
          paint: { 'line-color': borderColor, 'line-width': 0.95 },
        });

        // Solar Terminator (one side Night, golden Sunset/Sunrise band, other side Day)
        map.addSource('kids-terminator', {
          type: 'geojson',
          data: buildSolarTerminatorGeoJSON(
            dayHour,
            autoSunLockRef.current ? selectedContinent.center[0] - 75 : undefined
          ),
        });
        map.addLayer({
          id: 'kids-night-shade',
          type: 'fill',
          source: 'kids-terminator',
          filter: ['==', ['get', 'kind'], 'night'],
          paint: {
            'fill-color': '#091026',
            'fill-opacity': 0.6,
          },
        });
        map.addLayer({
          id: 'kids-twilight-band',
          type: 'fill',
          source: 'kids-terminator',
          filter: ['==', ['get', 'kind'], 'twilight'],
          paint: {
            'fill-color': '#f97316',
            'fill-opacity': 0.34,
          },
        });

        // Add Ocean label only for the currently selected ocean (hidden when nothing is selected)
        const oceanEntries: { id: string; el: HTMLElement; coords: [number, number] }[] = [];
        KID_OCEANS.forEach((ocean) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className =
            'px-2.5 py-1 rounded-full bg-sky-900/85 text-white text-[11px] font-bold shadow-md border border-sky-300/70 backdrop-blur-xs whitespace-nowrap cursor-pointer';
          btn.textContent = `${ocean.emoji} ${ocean.name}`;
          btn.style.display = 'none';
          const marker = new maplibregl.Marker({ element: btn, anchor: 'center' })
            .setLngLat(ocean.coordinates)
            .addTo(map);
          oceanMarkersRef.current.push(marker);
          oceanEntries.push({ id: ocean.id, el: btn, coords: ocean.coordinates });
        });

        const updateOceanVisibility = () => {
          const activeId = selectedOceanRef.current?.id;
          const c = map.getCenter();
          const rad = Math.PI / 180;
          const lat1 = c.lat * rad;
          const lon1 = c.lng * rad;
          oceanEntries.forEach(({ id, el, coords }) => {
            if (activeId !== id) {
              el.style.display = 'none';
              return;
            }
            const lat2 = coords[1] * rad;
            const lon2 = coords[0] * rad;
            const cosAngle =
              Math.sin(lat1) * Math.sin(lat2) +
              Math.cos(lat1) * Math.cos(lat2) * Math.cos(lon1 - lon2);
            el.style.display = cosAngle > 0.05 ? 'inline-flex' : 'none';
          });
        };
        map.on('move', updateOceanVisibility);
        updateOceanVisibility();

        // Click any country on the globe
        ['kids-land', 'kids-continent-highlight', 'kids-selected', 'kids-india-land'].forEach(
          (layerId) => {
            map.on('click', layerId, (e) => {
              const iso3 = String(e.features?.[0]?.properties?.iso3 ?? '');
              const match = kidEntries.find((k) => k.profile.iso3 === iso3);
              if (match) {
                setIsSpinning(false);
                setSelectedOcean(null);
                setSelectedCountryIso(iso3);
                speakText(`${match.profile.name}! ${match.funFact}`);
              }
            });
            map.on('mousemove', layerId, () => {
              map.getCanvas().style.cursor = 'pointer';
            });
            map.on('mouseleave', layerId, () => {
              map.getCanvas().style.cursor = '';
            });
          }
        );

        animFrameId = requestAnimationFrame(spinGlobe);
        setIsEarthMapReady(true);
      } catch (err) {
        console.error('Kids globe load error:', err);
        setIsEarthMapReady(true);
      }
    });

    mapRef.current = map;

    return () => {
      if (animFrameId !== null) cancelAnimationFrame(animFrameId);
      oceanMarkersRef.current.forEach((m) => m.remove());
      oceanMarkersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [activeTab]);

  const is2dExploreMode =
    is2dMapActive &&
    (selectedContinent.id !== 'all' || selectedOcean !== null || selectedCountryIso !== '');

  // Sync 2D/3D projection, Day/Night terminator, selected continent highlight, & selected country on map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    try {
      map.setProjection({ type: is2dExploreMode ? 'mercator' : 'globe' });
      map.setRenderWorldCopies(is2dExploreMode);
    } catch {
      // Ignore if projection unsupported
    }
    if (map.getLayer('kids-ocean')) map.setPaintProperty('kids-ocean', 'background-color', oceanColor);
    if (map.getLayer('kids-land')) map.setPaintProperty('kids-land', 'fill-color', landColor);
    if (map.getLayer('kids-borders')) map.setPaintProperty('kids-borders', 'line-color', borderColor);
    if (map.getLayer('kids-continent-highlight')) {
      map.setFilter('kids-continent-highlight', ['==', ['get', 'continent'], selectedContinent.id]);
      map.setPaintProperty('kids-continent-highlight', 'fill-color', selectedContinent.color);
      map.setLayoutProperty(
        'kids-continent-highlight',
        'visibility',
        selectedContinent.id === 'all' ? 'none' : 'visible'
      );
    }
    if (map.getLayer('kids-selected')) {
      map.setFilter('kids-selected', ['==', ['get', 'iso3'], selectedCountryIso]);
      map.setPaintProperty('kids-selected', 'fill-color', highlightColor);
    }
    if (map.getLayer('kids-india-land')) {
      map.setPaintProperty(
        'kids-india-land',
        'fill-color',
        selectedCountryIso === 'IND'
          ? highlightColor
          : selectedContinent.id === 'Asia'
            ? selectedContinent.color
            : landColor
      );
    }
    if (map.getLayer('kids-india-border')) {
      map.setPaintProperty('kids-india-border', 'line-color', borderColor);
    }
    if (map.getLayer('kids-night-shade')) {
      map.setLayoutProperty('kids-night-shade', 'visibility', is2dExploreMode ? 'none' : 'visible');
    }
    if (map.getLayer('kids-twilight-band')) {
      map.setLayoutProperty('kids-twilight-band', 'visibility', is2dExploreMode ? 'none' : 'visible');
    }
    // Trigger move event so ocean tag visibility updates immediately on selection change
    map.fire('move');
  }, [is2dExploreMode, oceanColor, landColor, borderColor, highlightColor, selectedCountryIso, selectedContinent, selectedOcean]);

  const worldOutlinePaths = useMemo(() => {
    return Object.entries(geoFeaturesByIso).map(([iso3, geom]) => ({
      iso3,
      d: worldGeometryTo2dSvgPath(geom),
    }));
  }, [geoFeaturesByIso]);

  const flagSheetItems = useMemo(() => {
    const sampleIsos = FLAG_WORKSHEET_SETS[flagSheetIndex % FLAG_WORKSHEET_SETS.length];
    const list = sampleIsos
      .map((iso) => kidEntries.find((k) => k.profile.iso3 === iso))
      .filter((x): x is KidCountryEntry => x !== undefined);
    // Deterministic shuffles that vary per sheet index
    const nameOrders = [
      [2, 4, 0, 5, 1, 3],
      [3, 0, 5, 2, 4, 1],
      [1, 5, 3, 0, 2, 4],
      [4, 2, 1, 3, 5, 0],
      [5, 1, 4, 2, 0, 3],
    ];
    const order = nameOrders[flagSheetIndex % nameOrders.length];
    const shuffledNames = order.map((i) => list[i]).filter(Boolean);
    const continentOrders = [
      [3, 5, 0, 4, 2, 1],
      [1, 4, 2, 5, 0, 3],
      [4, 0, 5, 1, 3, 2],
      [2, 3, 1, 0, 5, 4],
      [5, 2, 3, 4, 1, 0],
    ];
    const cOrder = continentOrders[flagSheetIndex % continentOrders.length];
    const shuffledContinents = cOrder.map((i) => list[i]).filter(Boolean);
    return { flags: list, names: shuffledNames, continents: shuffledContinents };
  }, [kidEntries, flagSheetIndex]);

  const miniQuizQuestions = useMemo(() => {
    const pool = kidEntries.filter((e) => e.profile.continent && e.profile.continent !== 'Antarctica');
    const step = Math.max(1, Math.floor(pool.length / 5));
    const offset = (quizRoundSeed * 7) % Math.max(1, pool.length);
    const chosen: KidCountryEntry[] = [];
    for (let i = 0; i < 5 && pool.length > 0; i++) {
      chosen.push(pool[(offset + i * step) % pool.length]);
    }
    return chosen.map((target, qIdx) => {
      const isContinentQ = qIdx % 2 === 1;
      if (isContinentQ) {
        const allContinents = ['Asia', 'Africa', 'Europe', 'North America', 'South America', 'Oceania'];
        const distractors = allContinents.filter((c) => c !== target.profile.continent).slice(0, 3);
        const options = [...distractors, target.profile.continent].sort(
          (a, b) => a.charCodeAt(0) - b.charCodeAt(0)
        );
        return {
          prompt: `Which continent is ${target.profile.name} in?`,
          flagCode: target.profile.flagCode,
          correct: target.profile.continent,
          options,
        };
      }
      const distractors = pool
        .filter((c) => c.profile.iso3 !== target.profile.iso3)
        .slice(qIdx * 3, qIdx * 3 + 3)
        .map((c) => c.profile.name);
      const options = [...distractors, target.profile.name].sort((a, b) => a.localeCompare(b));
      return {
        prompt: 'Which country does this flag belong to?',
        flagCode: target.profile.flagCode,
        correct: target.profile.name,
        options,
      };
    });
  }, [kidEntries, quizRoundSeed]);

  const planetSheetItems = useMemo(() => {
    const planets = SOLAR_SYSTEM_BODIES.filter((b) => b.kind !== 'Star').map((b, idx) => ({
      body: b,
      positionLabel: `${idx + 1}${idx === 0 ? 'st' : idx === 1 ? 'nd' : idx === 2 ? 'rd' : 'th'} from the Sun`,
    }));
    // Deterministic shuffled order on the right side for Draw-the-Line matching
    const order = [3, 6, 0, 7, 1, 4, 2, 5];
    const shuffledPositions = order.map((i) => planets[i]).filter(Boolean);
    return { planets, shuffledPositions };
  }, []);

  return (
    <div className="min-h-screen bg-amber-50/50 text-slate-900 flex flex-col">
      {/* Dedicated Kids Explorer Header */}
      <header className="no-print h-14 bg-white border-b border-amber-200 px-4 flex items-center justify-between shrink-0 z-20">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-slate-900">
          <span className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
            <Sparkles className="w-4 h-4" />
          </span>
          <span className="hidden sm:inline">Social Atlas</span>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            Kids Explorer (Ages 4–8)
          </span>
        </Link>

        <Link
          to="/"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition-colors"
        >
          <Home className="w-3.5 h-3.5" />
          Switch Mode
        </Link>
      </header>

      {/* Sub-header Tabs */}
      <div className="no-print bg-white border-b border-amber-100 px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Explore Our Big, Friendly World! 🌎
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Explore the 3D Solar System, 7 continents &amp; 5 oceans, learn countries &amp; flags, and print A4 coloring sheets!
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'solar', label: 'Solar System 3D', icon: Orbit },
                { id: 'globe', label: 'Earth', icon: Globe2 },
                { id: 'animals', label: 'Countries & Flags', icon: Flag },
                { id: 'quiz', label: 'Flag Quiz', icon: Star },
                { id: 'coloring', label: 'A4 Coloring Sheets', icon: Palette },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    if (tab.id === 'globe') {
                      setIs2dMapActive(false);
                      setSelectedOcean(null);
                      setSelectedCountryIso('');
                      setSelectedContinent(KID_CONTINENTS[0]);
                      setAutoSunLock(true);
                      setIsSpinning(true);
                    }
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                      : 'bg-amber-50/70 text-slate-700 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {/* TAB 1: 7 Continents, 5 Oceans & Revolving Day/Night Globe */}
        {activeTab === 'globe' && (
          <div className="space-y-4">
            {/* 7 Continents Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                7 Continents:
              </span>
              {KID_CONTINENTS.map((cont) => {
                const active = selectedContinent.id === cont.id && !selectedOcean;
                return (
                  <button
                    key={cont.id}
                    type="button"
                    onClick={() => {
                      setSelectedOcean(null);
                      setSelectedCountryIso('');
                      setSelectedContinent(cont);
                      speakText(`${cont.name}! ${cont.funFact}`);
                      if (cont.id === 'all') {
                        setIs2dMapActive(false);
                        mapRef.current?.setProjection({ type: 'globe' });
                        mapRef.current?.setRenderWorldCopies(false);
                        mapRef.current?.jumpTo({
                          center: cont.center,
                          zoom: cont.zoom,
                          pitch: 23.5,
                          bearing: -15,
                        });
                        setAutoSunLock(true);
                        setIsSpinning(true);
                      } else {
                        setIs2dMapActive(true);
                        setIsSpinning(false);
                        mapRef.current?.setProjection({ type: 'mercator' });
                        mapRef.current?.setRenderWorldCopies(true);
                        if (cont.bounds) {
                          mapRef.current?.fitBounds(cont.bounds, {
                            padding: 36,
                            pitch: 0,
                            bearing: 0,
                            duration: 0,
                          });
                        } else {
                          mapRef.current?.jumpTo({
                            center: cont.center,
                            zoom: cont.zoom,
                            pitch: 0,
                            bearing: 0,
                          });
                        }
                      }
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      active
                        ? 'text-white shadow-sm scale-105'
                        : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                    }`}
                    style={active ? { backgroundColor: cont.color, borderColor: cont.color } : undefined}
                  >
                    <span>{cont.emoji}</span>
                    <span>{cont.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 5 Oceans Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-700 mr-1 flex items-center gap-1">
                <Waves className="w-3.5 h-3.5" /> 5 Oceans:
              </span>
              {KID_OCEANS.map((ocean) => {
                const active = selectedOcean?.id === ocean.id;
                return (
                  <button
                    key={ocean.id}
                    type="button"
                    onClick={() => {
                      setIs2dMapActive(true);
                      setIsSpinning(false);
                      setSelectedOcean(ocean);
                      speakText(`${ocean.name}! ${ocean.funFact}`);
                      mapRef.current?.setProjection({ type: 'mercator' });
                      mapRef.current?.setRenderWorldCopies(true);
                      mapRef.current?.jumpTo({
                        center: ocean.coordinates,
                        zoom: ocean.zoom,
                        pitch: 0,
                        bearing: 0,
                      });
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      active
                        ? 'bg-sky-600 text-white border-sky-600 shadow-sm scale-105'
                        : 'bg-sky-50 text-sky-900 border-sky-200 hover:bg-sky-100'
                    }`}
                  >
                    <span>{ocean.emoji}</span>
                    <span>{ocean.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              {/* Globe + Sun & Earth Animation Controls */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <div
                  className="relative h-[430px] lg:h-[490px] rounded-3xl overflow-hidden border-2 border-slate-800 shadow-lg"
                  style={
                    is2dExploreMode
                      ? { backgroundColor: '#60a5fa' }
                      : {
                          backgroundColor: '#030712',
                          backgroundImage:
                            'radial-gradient(1.5px 1.5px at 20px 30px, #ffffff, transparent), radial-gradient(1px 1px at 90px 140px, #e2e8f0, transparent), radial-gradient(1.5px 1.5px at 180px 70px, #fde68a, transparent), radial-gradient(1px 1px at 260px 190px, #ffffff, transparent), radial-gradient(1.5px 1.5px at 340px 50px, #bae6fd, transparent)',
                          backgroundSize: '380px 240px',
                        }
                  }
                >
                  <style>{`
                    @keyframes sunrayPulse {
                      0%, 100% { transform: scaleX(0.85); opacity: 0.45; }
                      50% { transform: scaleX(1.3); opacity: 1; }
                    }
                  `}</style>
                  <div
                    ref={mapContainerRef}
                    className={`w-full h-full transition-opacity duration-300 ${
                      isEarthMapReady ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  {/* Single Glowing Sun on the Left with 360° Animated Sunrays (visible on 3D Globe view) */}
                  {!is2dExploreMode && (
                    <div
                      className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 z-10 flex items-center justify-center w-24 h-24"
                      aria-hidden="true"
                    >
                      {Array.from({ length: 12 }, (_, i) => (
                        <div
                          key={i}
                          className="absolute inset-0 flex items-center justify-end"
                          style={{ transform: `rotate(${i * 30}deg)` }}
                        >
                          <span
                            className="w-5 h-0.5 rounded-full bg-gradient-to-r from-yellow-200 via-amber-400 to-transparent origin-left"
                            style={{
                              animation: `sunrayPulse 1.6s ease-in-out ${(i % 3) * 0.25}s infinite`,
                            }}
                          />
                        </div>
                      ))}
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-100 via-amber-400 to-orange-500 shadow-[0_0_40px_14px_rgba(251,191,36,0.65)] border-2 border-yellow-100 animate-pulse" />
                    </div>
                  )}

                  {/* Mini Earth-Revolving-Around-Sun Orbit Indicator (Bottom-Left on 3D Globe view) */}
                  {!is2dExploreMode && (
                    <div
                      className="pointer-events-none absolute bottom-3 left-3 z-10 bg-slate-900/80 backdrop-blur px-2.5 py-2 rounded-2xl border border-slate-700/80 flex items-center gap-2"
                      title="Earth spins on its axis and revolves around the Sun"
                    >
                      <svg width="56" height="56" viewBox="0 0 56 56" className="shrink-0">
                        <circle
                          cx="28"
                          cy="28"
                          r="19"
                          fill="none"
                          stroke="rgba(148,163,184,0.45)"
                          strokeWidth="1.2"
                          strokeDasharray="3 3"
                        />
                        <circle cx="28" cy="28" r="6.5" fill="#fbbf24" />
                        <circle
                          ref={orbitDotRef}
                          cx="43"
                          cy="39"
                          r="4"
                          fill="#38bdf8"
                          stroke="#ffffff"
                          strokeWidth="1"
                        />
                      </svg>
                      <div className="hidden sm:block pr-1">
                        <p className="text-[10px] font-extrabold text-amber-300 uppercase tracking-wider">
                          Earth’s Orbit
                        </p>
                        <p className="text-[10px] text-slate-300 leading-tight">
                          Spinning &amp; revolving<br />around the Sun
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Top Banner: Continent or Ocean Fun Fact */}
                  <div className="absolute top-3 left-3 right-28 z-10 bg-white/95 backdrop-blur px-3.5 py-2 rounded-2xl border border-amber-200 shadow-sm">
                    <span className="text-xs font-bold text-slate-800">
                      {selectedOcean
                        ? `${selectedOcean.emoji} ${selectedOcean.name}: ${selectedOcean.funFact}`
                        : `${selectedContinent.emoji} ${selectedContinent.funFact}`}
                    </span>
                  </div>

                  {/* Spin / Pause Globe Button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isSpinning) {
                        setIsSpinning(false);
                      } else {
                        setSelectedOcean(null);
                        setSelectedCountryIso('');
                        setSelectedContinent(KID_CONTINENTS[0]);
                        mapRef.current?.jumpTo({
                          center: [15, 20],
                          zoom: 0.9,
                          pitch: 23.5,
                          bearing: -15,
                        });
                        setAutoSunLock(true);
                        setIsSpinning(true);
                      }
                    }}
                    className="absolute top-3 right-3 z-10 flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 hover:bg-white text-slate-900 text-xs font-extrabold border border-amber-200 shadow-sm"
                    title={isSpinning ? 'Pause Globe Spin' : 'Reset & Spin the Globe'}
                  >
                    {isSpinning ? (
                      <>
                        <Pause className="w-3.5 h-3.5 text-amber-600" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-emerald-600" />
                        Spin
                      </>
                    )}
                  </button>
                </div>

                {/* Sun & Earth Animation Controls (no slider) */}
                <div className="bg-white rounded-2xl border border-amber-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sun className="w-5 h-5 text-amber-500" />
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">
                        Sun &amp; Earth Animation
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {is2dExploreMode
                          ? '2D Flat Map for exploring continents & oceans • Click 3D Spin to return to space'
                          : 'Facing Sun = Daytime • Orange band = Sunrise/Sunset • Back side = Nighttime'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIs2dMapActive(false);
                        setSelectedOcean(null);
                        setSelectedCountryIso('');
                        setSelectedContinent(KID_CONTINENTS[0]);
                        mapRef.current?.setProjection({ type: 'globe' });
                        mapRef.current?.setRenderWorldCopies(false);
                        mapRef.current?.jumpTo({
                          center: [15, 20],
                          zoom: 0.9,
                          pitch: 23.5,
                          bearing: -15,
                        });
                        setAutoSunLock(true);
                        setIsSpinning(true);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        !is2dExploreMode && autoSunLock && isSpinning
                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                          : 'bg-amber-50/70 text-slate-700 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      ☀️ 3D Sun &amp; Spin
                    </button>
                    <button
                      type="button"
                      onClick={() => setFastSpin((v) => !v)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        fastSpin
                          ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                          : 'bg-amber-50/70 text-slate-700 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {fastSpin ? '⚡ Fast Spin' : '🐢 Normal Spin'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Ocean or Country Spotlight & Tap-to-Listen List */}
              <div className="lg:col-span-5 flex flex-col gap-4">
                {selectedOcean ? (
                  <div className="bg-sky-50 rounded-3xl border-2 border-sky-300 p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-12 h-12 rounded-2xl bg-sky-600 text-white text-2xl flex items-center justify-center shadow-xs">
                          {selectedOcean.emoji}
                        </span>
                        <div>
                          <span className="text-[11px] font-bold text-sky-700 uppercase">
                            Earth’s 5 Oceans
                          </span>
                          <h2 className="text-lg font-extrabold text-slate-900">
                            {selectedOcean.name}
                          </h2>
                          <p className="text-xs text-slate-600">
                            Ocean Friends: <span className="font-bold">{selectedOcean.animalFriend}</span>
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${selectedOcean.name}! ${selectedOcean.funFact} Ocean friends include ${selectedOcean.animalFriend}.`
                          )
                        }
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 shadow-xs shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                        Listen
                      </button>
                    </div>
                    <p className="text-xs text-slate-700 mt-3 bg-white p-3 rounded-xl border border-sky-200 leading-relaxed">
                      {selectedOcean.funFact}
                    </p>
                  </div>
                ) : (
                  selectedEntry && (
                    <div className="bg-white rounded-3xl border-2 border-amber-300 p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={`https://flagcdn.com/w80/${selectedEntry.profile.flagCode.toLowerCase()}.png`}
                            alt={selectedEntry.profile.name}
                            className="w-14 h-10 object-cover rounded-lg border border-slate-200 shadow-xs"
                          />
                          <div>
                            <span className="text-[11px] font-bold text-amber-700 uppercase">
                              {selectedEntry.profile.continent}
                            </span>
                            <h2 className="text-lg font-extrabold text-slate-900">
                              {selectedEntry.profile.name}
                            </h2>
                            <p className="text-xs text-slate-500">
                              Capital:{' '}
                              <span className="font-bold text-slate-700">
                                {selectedEntry.profile.capital}
                              </span>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            speakText(
                              `${selectedEntry.profile.name}. Capital city is ${selectedEntry.profile.capital}. ${selectedEntry.funFact}`
                            )
                          }
                          className="flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 shadow-xs shrink-0"
                          title="Listen to country name and fun fact"
                        >
                          <Volume2 className="w-4 h-4" />
                          Listen
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 mt-3 bg-amber-50/80 p-3 rounded-xl border border-amber-100 leading-relaxed">
                        {selectedEntry.funFact}
                      </p>
                      <div className="mt-3 flex items-center gap-2 text-xs">
                        <span className="text-lg">
                          {selectedEntry.profile.navigator.symbols.animal.emoji}
                        </span>
                        <span className="font-bold text-slate-800">
                          Animal Friend: {selectedEntry.profile.navigator.symbols.animal.name}
                        </span>
                      </div>
                    </div>
                  )
                )}

                {/* Kid-Friendly Country Picker (All 243 Countries) */}
                <div className="bg-white rounded-3xl border border-amber-200 p-4 shadow-xs flex-1 flex flex-col max-h-[340px]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                      Pick a Country ({filteredEntries.length})
                    </h3>
                    <input
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder="Search country..."
                      className="px-2.5 py-1 rounded-lg text-xs bg-amber-50/70 border border-amber-200 text-slate-800 placeholder:text-slate-400 w-36 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 overflow-y-auto pr-1">
                    {filteredEntries.map((item) => {
                      const active =
                        !selectedOcean && item.profile.iso3 === selectedEntry?.profile.iso3;
                      return (
                        <button
                          key={item.profile.iso3}
                          type="button"
                          onClick={() => {
                            setIs2dMapActive(true);
                            setIsSpinning(false);
                            setSelectedOcean(null);
                            setSelectedCountryIso(item.profile.iso3);
                            speakText(`${item.profile.name}! ${item.funFact}`);
                            const map = mapRef.current;
                            if (map) {
                              map.setProjection({ type: 'mercator' });
                              map.setRenderWorldCopies(true);
                              const bounds = getCountryFitBounds(
                                item.profile,
                                geoFeaturesByIso[item.profile.iso3]
                              );
                              map.fitBounds(bounds, {
                                padding: 55,
                                maxZoom: 8.5,
                                pitch: 0,
                                bearing: 0,
                                duration: 0,
                              });
                            }
                          }}
                          className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all ${
                            active
                              ? 'bg-amber-100 border-amber-500 shadow-xs'
                              : 'bg-amber-50/40 border-amber-100 hover:bg-amber-50'
                          }`}
                        >
                          <img
                            src={`https://flagcdn.com/w40/${item.profile.flagCode.toLowerCase()}.png`}
                            alt={item.profile.name}
                            className="w-6 h-4 object-cover rounded-[3px] shrink-0"
                          />
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {item.profile.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Interactive 3D Solar System */}
        {activeTab === 'solar' && (
          <div className="space-y-4">
            {/* Planet Selector Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                Solar System:
              </span>
              {SOLAR_SYSTEM_BODIES.map((body) => {
                const active = selectedSolarBody.id === body.id;
                return (
                  <button
                    key={body.id}
                    type="button"
                    onClick={() => {
                      setSelectedSolarBody(body);
                      speakText(`${body.name}! ${body.funFact}`);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${
                      active
                        ? 'bg-slate-900 text-amber-300 border-amber-400 shadow-sm scale-105'
                        : 'bg-white text-slate-700 border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    <span>{body.emoji}</span>
                    <span>{body.name.replace('The ', '')}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-8">
                <SolarSystem3D
                  selectedBody={selectedSolarBody}
                  onSelectBody={(body) => {
                    setSelectedSolarBody(body);
                    speakText(`${body.name}! ${body.funFact}`);
                  }}
                />
              </div>

              {/* Planet Spotlight Card */}
              <div className="lg:col-span-4 flex flex-col gap-4">
                <div className="bg-white rounded-3xl border-2 border-amber-300 p-5 shadow-sm flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-200"
                          style={{
                            background: `radial-gradient(circle at 35% 35%, #ffffff, ${selectedSolarBody.color}, ${selectedSolarBody.accentColor})`,
                          }}
                        >
                          {selectedSolarBody.emoji}
                        </span>
                        <div>
                          <span className="text-[11px] font-bold text-amber-700 uppercase">
                            {selectedSolarBody.kind}
                          </span>
                          <h2 className="text-xl font-extrabold text-slate-900">
                            {selectedSolarBody.name}
                          </h2>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(`${selectedSolarBody.name}! ${selectedSolarBody.funFact}`)
                        }
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 shadow-xs shrink-0"
                      >
                        <Volume2 className="w-4 h-4" />
                        Listen
                      </button>
                    </div>

                    <p className="text-sm text-slate-700 mt-4 bg-amber-50/80 p-3.5 rounded-2xl border border-amber-100 leading-relaxed">
                      {selectedSolarBody.funFact}
                    </p>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Moons / Orbit
                      </p>
                      <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                        {selectedSolarBody.moonsCount}
                      </p>
                    </div>
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Trip Around Sun
                      </p>
                      <p className="text-xs font-extrabold text-slate-900 mt-0.5">
                        {selectedSolarBody.yearLength}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Countries & Flags Gallery (All 243 Countries — Flags + Names only) */}
        {activeTab === 'animals' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-amber-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {KID_CONTINENTS.map((cont) => {
                  const active = selectedContinent.id === cont.id;
                  return (
                    <button
                      key={cont.id}
                      type="button"
                      onClick={() => setSelectedContinent(cont)}
                      className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                        active
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-amber-50/70 text-slate-700 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {cont.emoji} {cont.name}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-500">
                  {filteredEntries.length} countries
                </span>
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Search country or capital..."
                  className="px-3 py-1.5 rounded-xl text-xs bg-amber-50/70 border border-amber-200 text-slate-900 placeholder:text-slate-400 w-48 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEntries.map((item) => (
                <div
                  key={item.profile.iso3}
                  className="bg-white rounded-3xl border-2 border-amber-200 p-4 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="h-36 rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 mb-3 flex items-center justify-center p-3">
                      <img
                        src={`https://flagcdn.com/w320/${item.profile.flagCode.toLowerCase()}.png`}
                        alt={`${item.profile.name} flag`}
                        className="max-h-full max-w-full object-contain rounded-lg shadow-xs"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">
                          {item.profile.name}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {item.profile.continent} • Capital: {item.profile.capital}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakText(
                            `${item.profile.name}. Capital is ${item.profile.capital}. ${item.funFact}`
                          )
                        }
                        className="p-2.5 rounded-xl bg-amber-100 text-amber-800 hover:bg-amber-200 shrink-0"
                        title="Tap to listen"
                        aria-label={`Listen to ${item.profile.name}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-2.5 leading-relaxed">{item.funFact}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3B: Flag & Continent Quiz Mini-Game */}
        {activeTab === 'quiz' && (
          <div className="max-w-2xl mx-auto bg-white rounded-3xl border-2 border-amber-200 p-6 sm:p-8 shadow-sm">
            {quizIndex < miniQuizQuestions.length ? (
              (() => {
                const q = miniQuizQuestions[quizIndex];
                return (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                        Question {quizIndex + 1} of {miniQuizQuestions.length}
                      </span>
                      <span className="text-sm font-black text-amber-600">
                        ⭐ {quizScore} Stars
                      </span>
                    </div>

                    <div className="h-40 rounded-2xl bg-slate-50 border-2 border-amber-100 flex items-center justify-center p-4">
                      <img
                        src={`https://flagcdn.com/w320/${q.flagCode.toLowerCase()}.png`}
                        alt="Quiz flag"
                        className="max-h-full max-w-full object-contain rounded-lg shadow-sm"
                      />
                    </div>

                    <h2 className="text-xl font-black text-slate-900 text-center">{q.prompt}</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt) => {
                        const isPicked = quizPicked === opt;
                        const isCorrect = opt === q.correct;
                        let btnStyle =
                          'bg-amber-50/70 border-amber-200 text-slate-800 hover:bg-amber-100';
                        if (quizPicked) {
                          if (isCorrect) {
                            btnStyle = 'bg-emerald-500 border-emerald-600 text-white';
                          } else if (isPicked) {
                            btnStyle = 'bg-rose-500 border-rose-600 text-white';
                          } else {
                            btnStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                          }
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={Boolean(quizPicked)}
                            onClick={() => {
                              setQuizPicked(opt);
                              const ok = opt === q.correct;
                              if (ok) {
                                setQuizScore((s) => s + 1);
                              }
                              const phrase = ok
                                ? `Awesome! ${q.correct}!`
                                : `Nice try! The answer is ${q.correct}.`;
                              speakText(phrase, () => {
                                setQuizPicked(null);
                                setQuizIndex((i) => i + 1);
                              });
                            }}
                            className={`px-4 py-3.5 rounded-2xl border-2 text-sm font-extrabold transition-all ${btnStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="text-center space-y-4 py-6">
                <div className="text-5xl">🌟</div>
                <h2 className="text-2xl font-black text-slate-900">
                  Great Job, Explorer!
                </h2>
                <p className="text-base font-bold text-amber-700">
                  You earned {quizScore} out of {miniQuizQuestions.length} Stars!
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuizRoundSeed((s) => s + 1);
                    setQuizIndex(0);
                    setQuizScore(0);
                    setQuizPicked(null);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-amber-500 text-white font-extrabold text-sm hover:bg-amber-600 shadow-sm"
                >
                  <RotateCcw className="w-4 h-4" />
                  Play Again
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: A4 Printable Coloring & Activity Sheets (Countries 2D Map / Flags / Planets) */}
        {activeTab === 'coloring' && (
          <div className="space-y-4">
            <div className="no-print bg-white rounded-2xl border border-amber-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                    Sheet Type:
                  </span>
                  {(
                    [
                      { id: 'countries', label: '🗺️ Countries (2D World Map)' },
                      { id: 'flags', label: '🏁 Flags & Continents (Color & Match)' },
                      { id: 'flags-match', label: '🎯 Flags & Countries (Match)' },
                      { id: 'planets', label: '🪐 Planets (Match & Color)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setColoringMode(opt.id);
                        setSelectedMatchFlagIso(null);
                        setMatchedFlagIsos({});
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                        coloringMode === opt.id
                          ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                          : 'bg-amber-50/70 text-slate-700 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 shadow-xs"
                >
                  <Printer className="w-4 h-4" />
                  Print A4 Sheet
                </button>
              </div>

              {(coloringMode === 'flags' || coloringMode === 'flags-match') && (
                <div className="pt-2 border-t border-amber-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mr-1">
                      Worksheet (1–10):
                    </span>
                    {FLAG_WORKSHEET_SETS.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setFlagSheetIndex(idx);
                          setSelectedMatchFlagIso(null);
                          setMatchedFlagIsos({});
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors ${
                          flagSheetIndex === idx
                            ? 'bg-sky-600 text-white border-sky-600 shadow-xs'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                        }`}
                      >
                        Sheet {idx + 1}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAnswerKey((v) => !v)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors ${
                        showAnswerKey
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {showAnswerKey ? 'Hide Answer Key' : 'Show Answer Key'}
                    </button>
                    {coloringMode === 'flags-match' && (
                      <>
                        <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                          Matched: {Object.keys(matchedFlagIsos).length} / {flagSheetItems.flags.length}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMatchFlagIso(null);
                            setMatchedFlagIsos({});
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200"
                        >
                          Reset
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Option 1: 2D World Map with Countries Outline */}
            {coloringMode === 'countries' && (
              <div className="bg-white max-w-[794px] mx-auto p-8 rounded-2xl border-2 border-dashed border-slate-400 print:border-0 print:p-4 shadow-sm">
                <div className="border-b-2 border-slate-900 pb-4 mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Social Atlas • Kids A4 Coloring Worksheet
                    </p>
                    <h2 className="text-2xl font-black tracking-wide text-slate-900 mt-1">
                      2D WORLD MAP — COLOR THE COUNTRIES &amp; CONTINENTS
                    </h2>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-600">
                    Name: ___________________
                  </div>
                </div>

                <div className="border-2 border-slate-900 rounded-2xl p-3 bg-white mb-5">
                  {worldOutlinePaths.length > 0 ? (
                    <svg viewBox="0 0 720 360" className="w-full h-auto">
                      {worldOutlinePaths.map((p) => (
                        <path
                          key={p.iso3}
                          d={p.d}
                          fill="#ffffff"
                          stroke="#0f172a"
                          strokeWidth={0.75}
                          strokeLinejoin="round"
                        />
                      ))}
                    </svg>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-xs text-slate-400">
                      Loading 2D world outlines...
                    </div>
                  )}
                </div>

                <div className="border-2 border-slate-900 rounded-2xl p-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                    Coloring Guide — Color Each Continent &amp; Trace Its Name:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-bold text-slate-900">
                    <div>☐ Asia (Yellow / Orange)</div>
                    <div>☐ Africa (Green)</div>
                    <div>☐ Europe (Red)</div>
                    <div>☐ North America (Pink)</div>
                    <div>☐ South America (Purple)</div>
                    <div>☐ Oceania (Teal)</div>
                    <div>☐ Antarctica (Light Blue)</div>
                    <div>☐ 5 Oceans (Sky Blue)</div>
                  </div>
                </div>
              </div>
            )}

            {/* Option 2: Flags & Continents Coloring & Draw-the-Line Matching */}
            {coloringMode === 'flags' && (
              <div className="bg-white max-w-[794px] mx-auto p-8 rounded-2xl border-2 border-dashed border-slate-400 print:border-0 print:p-4 shadow-sm">
                <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Social Atlas • Kids A4 Flag &amp; Continent Sheet {flagSheetIndex + 1} of{' '}
                      {FLAG_WORKSHEET_SETS.length}
                    </p>
                    <h2 className="text-2xl font-black tracking-wide text-slate-900 mt-1">
                      COLOR THE FLAGS &amp; MATCH TO CONTINENTS!
                    </h2>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-600">
                    Name: ___________________
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 items-center">
                  {/* Left: Flags to Color + Country Name */}
                  <div className="space-y-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      1. Color Each Flag:
                    </p>
                    {flagSheetItems.flags.map((item) => (
                      <div
                        key={item.profile.iso3}
                        className="flex items-center justify-between gap-3 border-2 border-slate-900 rounded-xl p-2.5 h-[84px]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {renderFlagOutlineSvg(item.profile.iso3)}
                          <p className="text-sm font-black text-slate-900 truncate">
                            {item.profile.name}
                          </p>
                        </div>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-900 shrink-0" />
                      </div>
                    ))}
                  </div>

                  {/* Right: Shuffled Continents (Right-Aligned) */}
                  <div className="space-y-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 text-right">
                      2. Draw a Line to the Continent:
                    </p>
                    {flagSheetItems.continents.map((item) => (
                      <div
                        key={item.profile.iso3}
                        className="flex items-center justify-between gap-3 border-2 border-slate-900 rounded-xl p-4 h-[84px]"
                      >
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-900 shrink-0" />
                        <div className="text-right">
                          <p className="text-base font-black text-slate-900">
                            {item.profile.continent}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                {showAnswerKey && (
                  <div className="mt-6 pt-4 border-t-2 border-dashed border-slate-300">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-2">
                      Answer Key (Sheet {flagSheetIndex + 1}):
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-800">
                      {flagSheetItems.flags.map((item, idx) => (
                        <div key={item.profile.iso3} className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                          {idx + 1}. {item.profile.name} → {item.profile.continent}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Option 3: Flags & Country Names Matching (Full Color / Interactive & Printable) */}
            {coloringMode === 'flags-match' && (
              <div className="bg-white max-w-[794px] mx-auto p-8 rounded-2xl border-2 border-dashed border-slate-400 print:border-0 print:p-4 shadow-sm">
                <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Social Atlas • Kids A4 Flag Matching Game • Sheet {flagSheetIndex + 1} of{' '}
                      {FLAG_WORKSHEET_SETS.length}
                    </p>
                    <h2 className="text-2xl font-black tracking-wide text-slate-900 mt-1">
                      MATCH EACH FLAG TO ITS COUNTRY NAME!
                    </h2>
                    <p className="no-print text-xs text-slate-500 mt-1">
                      Tap a flag on the left, then tap its matching country on the right (or print to draw lines!).
                    </p>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-600">
                    Name: ___________________
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 items-center">
                  {/* Left: Full-Color Flags (No Country Name) */}
                  <div className="space-y-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      1. Look at Each Flag:
                    </p>
                    {flagSheetItems.flags.map((item) => {
                      const iso = item.profile.iso3;
                      const isMatched = Boolean(matchedFlagIsos[iso]);
                      const isSelected = selectedMatchFlagIso === iso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => {
                            if (!isMatched) setSelectedMatchFlagIso(iso);
                          }}
                          className={`w-full flex items-center justify-between gap-3 border-2 rounded-xl p-2.5 h-[84px] transition-all text-left ${
                            isMatched
                              ? 'border-emerald-500 bg-emerald-50/70 print:border-slate-900 print:bg-white'
                              : isSelected
                                ? 'border-sky-500 bg-sky-50 ring-2 ring-sky-300 print:border-slate-900 print:bg-white'
                                : 'border-slate-900 hover:bg-amber-50/40'
                          }`}
                        >
                          <img
                            src={`https://flagcdn.com/w320/${item.profile.flagCode.toLowerCase()}.png`}
                            alt="Country flag to match"
                            className="w-24 h-16 object-contain rounded border border-slate-300 bg-white"
                          />
                          <div className="flex items-center gap-2">
                            {isMatched && (
                              <span className="no-print text-xs font-bold text-emerald-700">✓ Matched</span>
                            )}
                            <span
                              className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                                isMatched
                                  ? 'border-emerald-600 bg-emerald-500 print:border-slate-900 print:bg-white'
                                  : isSelected
                                    ? 'border-sky-600 bg-sky-500 print:border-slate-900 print:bg-white'
                                    : 'border-slate-900'
                              }`}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Right: Shuffled Country Names (Right-Aligned) */}
                  <div className="space-y-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 text-right">
                      2. Draw a Line / Tap the Country:
                    </p>
                    {flagSheetItems.names.map((item) => {
                      const iso = item.profile.iso3;
                      const isMatched = Boolean(matchedFlagIsos[iso]);
                      const isWrong = wrongMatchShake === iso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => {
                            if (!selectedMatchFlagIso || isMatched) return;
                            if (selectedMatchFlagIso === iso) {
                              setMatchedFlagIsos((prev) => ({ ...prev, [iso]: true }));
                              setSelectedMatchFlagIso(null);
                            } else {
                              setWrongMatchShake(iso);
                              setTimeout(() => setWrongMatchShake(null), 500);
                            }
                          }}
                          className={`w-full flex items-center justify-between gap-3 border-2 rounded-xl p-4 h-[84px] transition-all ${
                            isMatched
                              ? 'border-emerald-500 bg-emerald-50/70 print:border-slate-900 print:bg-white'
                              : isWrong
                                ? 'border-rose-500 bg-rose-50'
                                : 'border-slate-900 hover:bg-amber-50/40'
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded-full border-2 shrink-0 ${
                              isMatched
                                ? 'border-emerald-600 bg-emerald-500 print:border-slate-900 print:bg-white'
                                : 'border-slate-900'
                            }`}
                          />
                          <div className="text-right">
                            <p className="text-base font-black text-slate-900">{item.profile.name}</p>
                            <p className="text-[11px] font-semibold text-slate-500">
                              {item.profile.continent}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
                {showAnswerKey && (
                  <div className="mt-6 pt-4 border-t-2 border-dashed border-slate-300">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-2">
                      Answer Key (Sheet {flagSheetIndex + 1}):
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-800">
                      {flagSheetItems.flags.map((item, idx) => (
                        <div key={item.profile.iso3} className="bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
                          Flag #{idx + 1} → {item.profile.name} ({item.profile.continent})
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Option 3: Planets Draw-the-Line Matching & Coloring */}
            {coloringMode === 'planets' && (
              <div className="bg-white max-w-[794px] mx-auto p-8 rounded-2xl border-2 border-dashed border-slate-400 print:border-0 print:p-4 shadow-sm">
                <div className="border-b-2 border-slate-900 pb-4 mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-500">
                      Social Atlas • Kids A4 Solar System Worksheet
                    </p>
                    <h2 className="text-2xl font-black tracking-wide text-slate-900 mt-1">
                      COLOR THE PLANETS &amp; DRAW A LINE TO THEIR POSITION!
                    </h2>
                  </div>
                  <div className="text-right text-xs font-bold text-slate-600">
                    Name: ___________________
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 items-center">
                  {/* Left: 8 Planets Outline to Color */}
                  <div className="space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      1. Color Each Planet:
                    </p>
                    {planetSheetItems.planets.map(({ body }) => (
                      <div
                        key={body.id}
                        className="flex items-center justify-between gap-3 border-2 border-slate-900 rounded-xl px-3 py-2 h-14"
                      >
                        <div className="flex items-center gap-3">
                          <svg width="42" height="36" viewBox="0 0 42 36" className="shrink-0">
                            {body.hasRing && (
                              <ellipse
                                cx="21"
                                cy="18"
                                rx="19"
                                ry="6"
                                fill="none"
                                stroke="#0f172a"
                                strokeWidth="1.8"
                                transform="rotate(-15 21 18)"
                              />
                            )}
                            <circle
                              cx="21"
                              cy="18"
                              r={Math.max(6, Math.min(13, Math.round(body.radius * 0.7)))}
                              fill="#ffffff"
                              stroke="#0f172a"
                              strokeWidth="2"
                            />
                          </svg>
                          <span className="text-sm font-black text-slate-900">{body.name}</span>
                        </div>
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-900 shrink-0" />
                      </div>
                    ))}
                  </div>

                  {/* Right: Shuffled Solar System Positions (Right-Aligned) */}
                  <div className="space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700 text-right">
                      2. Draw a Line to Its Order from the Sun:
                    </p>
                    {planetSheetItems.shuffledPositions.map(({ body, positionLabel }) => (
                      <div
                        key={body.id}
                        className="flex items-center justify-between gap-3 border-2 border-slate-900 rounded-xl px-3 py-2 h-14"
                      >
                        <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-900 shrink-0" />
                        <span className="text-sm font-extrabold text-slate-900 text-right">
                          {positionLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
