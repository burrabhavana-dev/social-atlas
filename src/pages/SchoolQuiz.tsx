import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  User,
  Users,
  Map as MapIcon,
  Flag,
  Landmark,
  Languages,
  Play,
  ArrowLeft,
  Globe,
  Timer,
} from 'lucide-react';
import { SchoolNav } from '../components/SchoolNav';
import { QuizGlobe } from '../components/QuizGlobe';
import { SOVEREIGN_COUNTRIES } from '../data/countries';
import { SAMPLE_COUNTRIES } from '../data/sampleCountries';
import { CountrySocialProfile } from '../types/atlas';

type PlayerMode = 'solo' | 'couple' | 'group';
type QuizTopic =
  | 'globe_point'
  | 'map_name'
  | 'flag_name'
  | 'country_capital'
  | 'india_states'
  | 'language_symbols'
  | 'un_rules';

const UN_QUESTIONS: Omit<QuizQuestion, 'country'>[] = [
  {
    prompt: 'On which date was the United Nations (UN) officially founded?',
    subPrompt: 'UN History & Charter',
    correctLabel: '24 October 1945',
    options: ['24 October 1945', '15 August 1947', '4 July 1776', '10 December 1948'],
  },
  {
    prompt: 'Which UN organ gives every member country an equal 1-country, 1-vote voice?',
    subPrompt: '6 Main UN Organs',
    correctLabel: 'UN General Assembly (UNGA)',
    options: [
      'UN General Assembly (UNGA)',
      'UN Security Council (UNSC)',
      'International Court of Justice (ICJ)',
      'UN Secretariat',
    ],
  },
  {
    prompt: 'Where is the International Court of Justice (ICJ) headquartered?',
    subPrompt: 'UN Headquarters Cities',
    correctLabel: 'The Hague, Netherlands',
    options: ['The Hague, Netherlands', 'New York, USA', 'Geneva, Switzerland', 'Paris, France'],
  },
  {
    prompt: 'How many Permanent Members (P5) hold veto power in the UN Security Council?',
    subPrompt: 'UN Security Council',
    correctLabel: '5 Members (USA, UK, France, Russia, China)',
    options: [
      '5 Members (USA, UK, France, Russia, China)',
      '10 Members',
      '15 Members',
      '4 Members (G4)',
    ],
  },
  {
    prompt: 'Which UN specialized agency focuses on Education, Science & World Heritage Sites?',
    subPrompt: 'Specialized Agencies',
    correctLabel: 'UNESCO (Paris)',
    options: ['UNESCO (Paris)', 'FAO (Rome)', 'ICAO (Montreal)', 'WHO (Geneva)'],
  },
  {
    prompt: 'Which UN agency is headquartered in Nairobi, Kenya?',
    subPrompt: 'UN Environment & Global HQs',
    correctLabel: 'UNEP (Environment Programme)',
    options: [
      'UNEP (Environment Programme)',
      'UNICEF (Children’s Fund)',
      'ILO (Labour Organization)',
      'FAO (Food & Agriculture)',
    ],
  },
  {
    prompt: 'When does a UN treaty become legally binding on a country?',
    subPrompt: 'How Global Rules Work',
    correctLabel: 'After the country’s Parliament/government ratifies it',
    options: [
      'After the country’s Parliament/government ratifies it',
      'Immediately when any single country proposes it',
      'Only if approved by the Trusteeship Council',
      'Never—treaties are purely optional wishes',
    ],
  },
  {
    prompt: 'What is the G4 group (India, Brazil, Germany, Japan) advocating for at the UN?',
    subPrompt: 'India at the UN',
    correctLabel: 'Permanent seats & reform of the UN Security Council',
    options: [
      'Permanent seats & reform of the UN Security Council',
      'Moving UN Headquarters to Tokyo',
      'Replacing the UN General Assembly',
      'Creating a single world currency',
    ],
  },
  {
    prompt: 'Which UN organ suspended its operations in 1994 after completing its mission?',
    subPrompt: '6 Main UN Organs',
    correctLabel: 'Trusteeship Council',
    options: ['Trusteeship Council', 'ECOSOC', 'UN Secretariat', 'UN General Assembly'],
  },
  {
    prompt: 'Which UN agency sets global air-traffic, airport code, and passport standards?',
    subPrompt: 'Specialized Agencies',
    correctLabel: 'ICAO (Montreal)',
    options: ['ICAO (Montreal)', 'WHO (Geneva)', 'FAO (Rome)', 'UNICEF (New York)'],
  },
];

interface Player {
  name: string;
  score: number;
}

interface QuizQuestion {
  country: CountrySocialProfile;
  prompt: string;
  subPrompt?: string;
  correctLabel: string;
  options: string[];
}

interface AnswerRecord {
  questionNumber: number;
  playerName: string;
  prompt: string;
  chosenAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  iso3: string;
  flagCode: string;
}

function geometryToSvgPath(
  geom: GeoJSON.Geometry,
  project: (lng: number, lat: number) => [number, number]
): string {
  const rings: number[][][] = [];
  if (geom.type === 'Polygon') {
    rings.push(geom.coordinates[0] ?? []);
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates) {
      if (poly[0]) rings.push(poly[0]);
    }
  }
  return rings
    .map((ring) =>
      ring
        .map(([x, y], idx) => {
          const [px, py] = project(x, y);
          return `${idx === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
        })
        .join(' ') + ' Z'
    )
    .join(' ');
}

/**
 * 2D World Review Map highlighting only the questioned countries (green = right, red = missed).
 */
function ReviewWorldMap({
  geoMap,
  records,
}: {
  geoMap: Record<string, GeoJSON.Geometry>;
  records: AnswerRecord[];
}) {
  const statusByIso = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const r of records) {
      map.set(r.iso3, r.isCorrect);
    }
    return map;
  }, [records]);

  const project = (lng: number, lat: number): [number, number] => [
    ((lng + 180) / 360) * 600,
    ((90 - lat) / 180) * 280,
  ];

  const entries = Object.entries(geoMap);
  if (entries.length === 0) return null;

  return (
    <div className="rounded-xl border border-sky-200 dark:border-slate-700 bg-sky-100/80 dark:bg-slate-950 p-2 overflow-hidden">
      <svg viewBox="0 0 600 280" className="w-full h-44 sm:h-52">
        {entries.map(([iso3, geom]) => {
          const status = statusByIso.get(iso3);
          const cls =
            status === true
              ? 'fill-emerald-500 stroke-emerald-900 dark:stroke-emerald-200'
              : status === false
              ? 'fill-rose-500 stroke-rose-900 dark:stroke-rose-200'
              : 'fill-slate-200/75 dark:fill-slate-800/80 stroke-slate-300 dark:stroke-slate-700';
          return (
            <path
              key={iso3}
              d={geometryToSvgPath(geom, project)}
              className={cls}
              strokeWidth={status !== undefined ? '1.1' : '0.4'}
            />
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Renders a clean 2D SVG silhouette of a country from its GeoJSON coordinates.
 */
function CountrySilhouette({
  iso3,
  geoMap,
  compact = false,
}: {
  iso3: string;
  geoMap: Record<string, GeoJSON.Geometry>;
  compact?: boolean;
}) {
  const geom = geoMap[iso3];
  if (!geom) {
    return compact ? null : (
      <div className="h-36 flex items-center justify-center text-xs text-slate-400">
        Loading map shape...
      </div>
    );
  }

  const rings: number[][][] = [];
  if (geom.type === 'Polygon') {
    rings.push(geom.coordinates[0] ?? []);
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of geom.coordinates) {
      if (poly[0]) rings.push(poly[0]);
    }
  }

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const ring of rings) {
    for (const [x, y] of ring) {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  const width = Math.max(maxX - minX, 0.1);
  const height = Math.max(maxY - minY, 0.1);
  const scale = Math.min(200 / width, 120 / height);
  const offsetX = (220 - width * scale) / 2;
  const offsetY = (140 - height * scale) / 2;

  const pathData = rings
    .map((ring) =>
      ring
        .map(([x, y], idx) => {
          const px = offsetX + (x - minX) * scale;
          const py = offsetY + (maxY - y) * scale;
          return `${idx === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`;
        })
        .join(' ') + ' Z'
    )
    .join(' ');

  if (compact) {
    return (
      <div className="w-14 h-10 bg-sky-50 dark:bg-slate-800 rounded-lg border border-sky-200 dark:border-slate-700 flex items-center justify-center p-1 shrink-0">
        <svg viewBox="0 0 220 140" className="w-full h-full">
          <path
            d={pathData}
            className="fill-emerald-500/85 dark:fill-emerald-400/85 stroke-emerald-900 dark:stroke-emerald-200"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className="h-40 bg-sky-50 dark:bg-slate-800 rounded-xl border border-sky-200 dark:border-slate-700 flex items-center justify-center p-3">
      <svg viewBox="0 0 220 140" className="w-full h-full">
        <path
          d={pathData}
          className="fill-emerald-500/80 dark:fill-emerald-400/80 stroke-emerald-900 dark:stroke-emerald-200"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function buildQuestions(topic: QuizTopic, total: number): QuizQuestion[] {
  if (topic === 'india_states') {
    const india = SAMPLE_COUNTRIES.find((c) => c.iso3 === 'IND') ?? SAMPLE_COUNTRIES[0];
    const divs = [...india.navigator.adminDivisions].sort(() => Math.random() - 0.5);
    const chosen = divs.slice(0, total);
    return chosen.map((div, idx) => {
      const others = divs.filter((d) => d.name !== div.name).slice(0, 3);
      if (idx % 2 === 0 || !div.famousPlace) {
        const correctLabel = div.capital;
        const options = Array.from(new Set([correctLabel, ...others.map((o) => o.capital)]))
          .slice(0, 4)
          .sort(() => Math.random() - 0.5);
        return {
          country: india,
          prompt: `What is the capital of ${div.name}?`,
          subPrompt: `India • ${div.type}`,
          correctLabel,
          options,
        };
      }
      const correctLabel = div.famousPlace;
      const options = Array.from(
        new Set([correctLabel, ...others.map((o) => o.famousPlace ?? o.capital)])
      )
        .slice(0, 4)
        .sort(() => Math.random() - 0.5);
      return {
        country: india,
        prompt: `Which famous landmark is in ${div.name}?`,
        subPrompt: `India • ${div.type} • Capital: ${div.capital}`,
        correctLabel,
        options,
      };
    });
  }

  if (topic === 'un_rules') {
    return [...UN_QUESTIONS]
      .sort(() => Math.random() - 0.5)
      .slice(0, total)
      .map((q) => ({
        ...q,
        options: [...q.options].sort(() => Math.random() - 0.5),
        country: SAMPLE_COUNTRIES[0],
      }));
  }

  const sourcePool =
    topic === 'language_symbols'
      ? SAMPLE_COUNTRIES
      : topic === 'map_name' || topic === 'globe_point'
      ? SOVEREIGN_COUNTRIES.filter((c) => c.bounds)
      : SOVEREIGN_COUNTRIES;
  const pool = [...sourcePool].sort(() => Math.random() - 0.5).slice(0, total);

  return pool.map((country, idx) => {
    const others = sourcePool
      .filter((c) => c.iso3 !== country.iso3)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);

    if (topic === 'globe_point') {
      return {
        country,
        prompt: `Point & Click on the Map: ${country.name}`,
        subPrompt: `Hint — Continent: ${country.continent}`,
        correctLabel: country.iso3,
        options: [],
      };
    }

    if (topic === 'map_name' || topic === 'flag_name') {
      const correctLabel = country.name;
      const options = [correctLabel, ...others.map((o) => o.name)].sort(() =>
        Math.random() - 0.5
      );
      return {
        country,
        prompt:
          topic === 'map_name'
            ? 'Which country is shown on this map?'
            : 'Which country does this flag belong to?',
        subPrompt: `Continent: ${country.continent}`,
        correctLabel,
        options,
      };
    }

    if (topic === 'country_capital') {
      const correctLabel = country.capital;
      const options = [correctLabel, ...others.map((o) => o.capital)].sort(() =>
        Math.random() - 0.5
      );
      return {
        country,
        prompt: `What is the capital of ${country.name}?`,
        subPrompt: `Continent: ${country.continent} • UTC: ${country.utcOffset}`,
        correctLabel,
        options,
      };
    }

    // language_symbols: rotates through Official Language, National Bird, National Animal, National Flower
    const subType = idx % 4;
    if (subType === 0) {
      const correctLabel = country.navigator.languages[0];
      const dist = Array.from(
        new Set(
          SAMPLE_COUNTRIES.filter((c) => c.navigator.languages[0] !== correctLabel).map(
            (c) => c.navigator.languages[0]
          )
        )
      )
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      return {
        country,
        prompt: `What is a primary official language of ${country.name}?`,
        subPrompt: `Capital: ${country.capital}`,
        correctLabel,
        options: [correctLabel, ...dist].sort(() => Math.random() - 0.5),
      };
    }
    if (subType === 1) {
      const correctLabel = country.navigator.symbols.bird.name;
      const dist = others.map((o) => o.navigator.symbols.bird.name);
      return {
        country,
        prompt: `What is the National Bird of ${country.name}?`,
        subPrompt: `Capital: ${country.capital}`,
        correctLabel,
        options: [correctLabel, ...dist].sort(() => Math.random() - 0.5),
      };
    }
    if (subType === 2) {
      const correctLabel = country.navigator.symbols.animal.name;
      const dist = others.map((o) => o.navigator.symbols.animal.name);
      return {
        country,
        prompt: `What is the National Animal of ${country.name}?`,
        subPrompt: `Capital: ${country.capital}`,
        correctLabel,
        options: [correctLabel, ...dist].sort(() => Math.random() - 0.5),
      };
    }
    const correctLabel = country.navigator.symbols.flower.name;
    const dist = others.map((o) => o.navigator.symbols.flower.name);
    return {
      country,
      prompt: `What is the National Flower of ${country.name}?`,
      subPrompt: `Capital: ${country.capital}`,
      correctLabel,
      options: [correctLabel, ...dist].sort(() => Math.random() - 0.5),
    };
  });
}

export function SchoolQuiz() {
  const [searchParams] = useSearchParams();
  const initialTopic = (searchParams.get('topic') as QuizTopic | null) ?? 'country_capital';

  const [phase, setPhase] = useState<'setup' | 'playing' | 'finished'>('setup');
  const [playerMode, setPlayerMode] = useState<PlayerMode>('solo');
  const [groupCount, setGroupCount] = useState<number>(3);
  const [playerNames, setPlayerNames] = useState<string[]>([
    'Player 1',
    'Player 2',
    'Player 3',
  ]);
  const [topic, setTopic] = useState<QuizTopic>(initialTopic);

  const [players, setPlayers] = useState<Player[]>([]);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [guessedName, setGuessedName] = useState<string | null>(null);
  const [answerHistory, setAnswerHistory] = useState<AnswerRecord[]>([]);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [geoMap, setGeoMap] = useState<Record<string, GeoJSON.Geometry>>({});

  const activePlayerCount = playerMode === 'solo' ? 1 : playerMode === 'couple' ? 2 : groupCount;
  const currentPlayerIndex = players.length > 0 ? questionIndex % players.length : 0;
  const currentQuestion = questions[questionIndex];

  // Live timer: runs ONLY while waiting for an answer (pauses during feedback/animation!)
  useEffect(() => {
    if (phase !== 'playing' || selectedOption !== null) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      setElapsedMs((prev) => prev + (now - last));
      last = now;
    }, 100);
    return () => clearInterval(timer);
  }, [phase, selectedOption]);

  // Auto-advance to the next question after showing feedback (longer on wrong globe answer so flyTo finishes)
  useEffect(() => {
    if (phase !== 'playing' || selectedOption === null || !currentQuestion) return;
    const isWrongGlobe =
      topic === 'globe_point' && selectedOption !== currentQuestion.correctLabel;
    const delay = isWrongGlobe ? 2500 : 1500;
    const timer = window.setTimeout(() => {
      if (questionIndex + 1 >= questions.length) {
        setPhase('finished');
      } else {
        setQuestionIndex((i) => i + 1);
        setSelectedOption(null);
        setGuessedName(null);
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phase, selectedOption, topic, currentQuestion, questionIndex, questions.length]);

  // Load country silhouettes once for "Country Map & Names" topic
  useEffect(() => {
    let active = true;
    async function loadGeo() {
      try {
        const [worldRes, indRes] = await Promise.all([
          fetch('/data/world_countries_50m.geojson'),
          fetch('/data/india_outer.geojson'),
        ]);
        const worldJson = (await worldRes.json()) as GeoJSON.FeatureCollection;
        const indJson = (await indRes.json()) as GeoJSON.FeatureCollection | GeoJSON.GeometryCollection;
        const map: Record<string, GeoJSON.Geometry> = {};
        for (const f of worldJson.features) {
          const iso3 = String(f.properties?.ADM0_A3 ?? f.properties?.ISO_A3 ?? f.id ?? '');
          if (iso3 && iso3 !== 'IND') {
            map[iso3] = f.geometry;
          }
        }
        if (indJson.type === 'FeatureCollection' && indJson.features?.[0]?.geometry) {
          map['IND'] = indJson.features[0].geometry;
        } else if (indJson.type === 'GeometryCollection' && indJson.geometries?.[0]) {
          map['IND'] = indJson.geometries[0];
        }
        if (active) setGeoMap(map);
      } catch {
        // ignore if offline
      }
    }
    loadGeo();
    return () => {
      active = false;
    };
  }, []);

  const startQuiz = () => {
    const count = activePlayerCount;
    const initialPlayers: Player[] = Array.from({ length: count }, (_, i) => ({
      name: playerNames[i]?.trim() || `Player ${i + 1}`,
      score: 0,
    }));
    const totalQuestions = 10;
    setPlayers(initialPlayers);
    setQuestions(buildQuestions(topic, totalQuestions));
    setQuestionIndex(0);
    setSelectedOption(null);
    setGuessedName(null);
    setAnswerHistory([]);
    setElapsedMs(0);
    setPhase('playing');
  };

  const handleSelectOption = (opt: string, displayName?: string) => {
    if (selectedOption || !currentQuestion) return;
    setSelectedOption(opt);
    const chosenText = displayName ?? opt;
    setGuessedName(chosenText);
    const isCorrect = opt === currentQuestion.correctLabel;
    const correctText =
      topic === 'globe_point' ? currentQuestion.country.name : currentQuestion.correctLabel;
    setAnswerHistory((prev) => [
      ...prev,
      {
        questionNumber: questionIndex + 1,
        playerName: players[currentPlayerIndex]?.name ?? 'Player 1',
        prompt: currentQuestion.prompt,
        chosenAnswer: chosenText,
        correctAnswer: correctText,
        isCorrect,
        iso3: currentQuestion.country.iso3,
        flagCode: currentQuestion.country.flagCode,
      },
    ]);
    if (isCorrect) {
      setPlayers((prev) =>
        prev.map((p, idx) => (idx === currentPlayerIndex ? { ...p, score: p.score + 1 } : p))
      );
    }
  };

  const formatTimer = (ms: number) => {
    const totalSec = ms / 1000;
    const mins = Math.floor(totalSec / 60);
    const secs = (totalSec % 60).toFixed(1).padStart(4, '0');
    return mins > 0 ? `${mins}:${secs}` : `${secs}s`;
  };

  const sortedPlayers = useMemo(
    () => [...players].sort((a, b) => b.score - a.score),
    [players]
  );

  const topics: { id: QuizTopic; title: string; desc: string; icon: typeof MapIcon }[] = [
    {
      id: 'globe_point',
      title: 'Point on the World Map (Timed)',
      desc: 'Find & click the country on the 2D World Map against the clock',
      icon: Globe,
    },
    {
      id: 'map_name',
      title: 'Country Map & Names',
      desc: 'Identify countries from their political map shape',
      icon: MapIcon,
    },
    {
      id: 'flag_name',
      title: 'Country Flags & Names',
      desc: 'Match national flags to their countries',
      icon: Flag,
    },
    {
      id: 'country_capital',
      title: 'Country & Capital Names',
      desc: 'Test your knowledge of world capitals',
      icon: Landmark,
    },
    {
      id: 'india_states',
      title: 'Indian States & UTs',
      desc: '28 Indian States & 8 UTs — capitals and famous landmarks',
      icon: Landmark,
    },
    {
      id: 'language_symbols',
      title: 'Language & National Symbols',
      desc: 'Languages, national birds, animals & flowers',
      icon: Languages,
    },
    {
      id: 'un_rules',
      title: 'United Nations & Global Rules',
      desc: 'UN organs, specialized agencies, treaties & India at the UN',
      icon: Landmark,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <SchoolNav />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-4 flex flex-col justify-center">
        {phase === 'setup' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Social Atlas Quiz
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Play solo, challenge a partner, or compete in a group!
              </p>
            </div>

            {/* Step 1: Player Mode */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Choose Players
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPlayerMode('solo')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    playerMode === 'solo'
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <User className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
                  <div className="font-bold text-slate-900 dark:text-white text-sm">Individual</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">1 Player Solo</div>
                </button>

                <button
                  type="button"
                  onClick={() => setPlayerMode('couple')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    playerMode === 'couple'
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <Users className="w-5 h-5 text-rose-500 mb-2" />
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    Couple / Duo
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    2 Players Turn-by-Turn
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPlayerMode('group')}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    playerMode === 'group'
                      ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40'
                      : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mb-2" />
                  <div className="font-bold text-slate-900 dark:text-white text-sm">
                    More Players
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Enter any number of players
                  </div>
                </button>
              </div>

              {playerMode === 'group' && (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <label
                    htmlFor="player-count-input"
                    className="text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    How many players?
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGroupCount((n) => Math.max(2, n - 1))}
                      className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100"
                    >
                      −
                    </button>
                    <input
                      id="player-count-input"
                      type="number"
                      min={2}
                      max={20}
                      value={groupCount}
                      onChange={(e) => {
                        const val = Math.max(2, Math.min(20, Number(e.target.value) || 2));
                        setGroupCount(val);
                      }}
                      className="w-16 text-center px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button
                      type="button"
                      onClick={() => setGroupCount((n) => Math.min(20, n + 1))}
                      className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Player Name Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 max-h-48 overflow-y-auto">
                {Array.from({ length: activePlayerCount }, (_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={playerNames[idx] ?? `Player ${idx + 1}`}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPlayerNames((prev) => {
                        const next = [...prev];
                        while (next.length <= idx) next.push(`Player ${next.length + 1}`);
                        next[idx] = val;
                        return next;
                      });
                    }}
                    placeholder={`Player ${idx + 1} Name`}
                    className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-800 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                ))}
              </div>
            </section>

            {/* Step 2: Quiz Topic */}
            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xs">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                2. Choose Quiz Topic
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {topics.map((t) => {
                  const Icon = t.icon;
                  const active = topic === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTopic(t.id)}
                      className={`p-4 rounded-xl border-2 text-left transition-all flex items-start gap-3 ${
                        active
                          ? 'border-emerald-600 bg-emerald-50/70 dark:bg-emerald-950/40'
                          : 'border-slate-200 dark:border-slate-700 hover:border-emerald-300'
                      }`}
                    >
                      <Icon className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white text-sm">
                          {t.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {t.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={startQuiz}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 shadow-md transition-colors"
              >
                <Play className="w-4 h-4" /> Start Quiz
              </button>
            </div>
          </div>
        )}

        {phase === 'playing' && currentQuestion && (
          <div className="space-y-3">
            {/* Compact Top Scoreboard & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Change Mode / Topic
              </button>
              <div className="flex flex-wrap items-center gap-2">
                {players.map((p, idx) => (
                  <div
                    key={idx}
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      idx === currentPlayerIndex
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {p.name}: {p.score}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-4 sm:p-5 space-y-3">
              {/* Header Bar with Prompt, Timer & Instant Next Button (Zero Scrolling!) */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>
                      Q{questionIndex + 1}/{questions.length}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 font-mono font-bold">
                      <Timer className="w-3 h-3" /> {formatTimer(elapsedMs)}
                    </span>
                    {players.length > 1 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                        {players[currentPlayerIndex]?.name}’s Turn
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mt-1">
                    {currentQuestion.prompt}
                  </h2>
                  {currentQuestion.subPrompt && (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {currentQuestion.subPrompt}
                    </p>
                  )}
                </div>
              </div>

              {/* Topic Visual */}
              {topic === 'globe_point' && (
                <QuizGlobe
                  targetIso3={currentQuestion.country.iso3}
                  targetName={currentQuestion.country.name}
                  targetCoordinates={currentQuestion.country.coordinates}
                  targetBounds={currentQuestion.country.bounds}
                  clickedIso3={selectedOption}
                  locked={selectedOption !== null}
                  onGuessCountry={(iso3, name) => handleSelectOption(iso3, name)}
                />
              )}
              {topic === 'map_name' && (
                <CountrySilhouette iso3={currentQuestion.country.iso3} geoMap={geoMap} />
              )}
              {topic === 'flag_name' && (
                <div className="h-32 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center p-3">
                  <img
                    src={`https://flagcdn.com/w320/${currentQuestion.country.flagCode.toLowerCase()}.png`}
                    alt="Mystery Flag"
                    className="max-h-24 w-auto rounded-lg shadow-sm border border-slate-200"
                  />
                </div>
              )}

              {topic === 'globe_point' ? (
                selectedOption && (
                  <div
                    className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 ${
                      selectedOption === currentQuestion.correctLabel
                        ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                        : 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {selectedOption === currentQuestion.correctLabel ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Correct! You found {currentQuestion.country.name} on the globe.</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                          <span>
                            You clicked {guessedName}. Rotating to {currentQuestion.country.name} (green)!
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-[11px] opacity-75 shrink-0">Advancing…</span>
                  </div>
                )
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {currentQuestion.options.map((opt) => {
                    const isPicked = selectedOption === opt;
                    const isCorrect = opt === currentQuestion.correctLabel;
                    let style =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-400 text-slate-800 dark:text-slate-100';
                    if (selectedOption) {
                      if (isCorrect) {
                        style =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200';
                      } else if (isPicked) {
                        style =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200';
                      } else {
                        style =
                          'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        onClick={() => handleSelectOption(opt)}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 font-semibold text-sm flex items-center justify-between transition-colors ${style}`}
                      >
                        <span>{opt}</span>
                        {selectedOption && isCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        )}
                        {selectedOption && isPicked && !isCorrect && (
                          <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {phase === 'finished' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-8 text-center space-y-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <Trophy className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Quiz Complete!
              </h2>
              <p className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 mt-1">
                Total Time: {formatTimer(elapsedMs)}
              </p>
              {players.length > 1 && sortedPlayers[0] && (
                <p className="text-sm text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                  Winner: {sortedPlayers[0].name} ({sortedPlayers[0].score} pts)
                </p>
              )}
            </div>

            <div className="max-w-sm mx-auto space-y-2">
              {sortedPlayers.map((p, idx) => (
                <div
                  key={idx}
                  className="px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-sm"
                >
                  <span className="font-bold text-slate-900 dark:text-white">
                    #{idx + 1} {p.name}
                  </span>
                  <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                    {p.score} pts
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={startQuiz}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700"
              >
                <RotateCcw className="w-4 h-4" /> Play Again
              </button>
              <button
                onClick={() => setPhase('setup')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                Change Mode / Topic
              </button>
            </div>

            {/* Answer Review List (with 2D Map Highlights & Flags) */}
            {answerHistory.length > 0 && (
              <div className="text-left pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Answer Review ({answerHistory.length} Questions)
                </h3>

                {(topic === 'globe_point' || topic === 'map_name') && (
                  <ReviewWorldMap geoMap={geoMap} records={answerHistory} />
                )}

                <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                  {answerHistory.map((item) => (
                    <div
                      key={item.questionNumber}
                      className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 ${
                        item.isCorrect
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60'
                          : 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {(topic === 'map_name' || topic === 'globe_point') && (
                          <CountrySilhouette iso3={item.iso3} geoMap={geoMap} compact />
                        )}
                        {topic !== 'un_rules' && (
                          <img
                            src={`https://flagcdn.com/w80/${item.flagCode.toLowerCase()}.png`}
                            alt={item.correctAnswer}
                            className="w-10 h-7 object-cover rounded border border-slate-200 dark:border-slate-700 shrink-0"
                          />
                        )}
                        <div className="space-y-0.5 min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white truncate">
                            Q{item.questionNumber}. {item.prompt}
                          </div>
                          <div className="text-slate-600 dark:text-slate-300">
                            {players.length > 1 && (
                              <span className="font-semibold mr-1.5">[{item.playerName}]</span>
                            )}
                            Your answer: <strong>{item.chosenAnswer}</strong>
                            {!item.isCorrect && (
                              <span className="ml-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                                • Correct: {item.correctAnswer}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      {item.isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
