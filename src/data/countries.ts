import generatedRaw from './generatedCountries.json';
import generatedStatesRaw from './generatedStates.json';
import generatedAllSymbolsRaw from './generatedAllSymbols.json';
import { GLOBAL_DIVISION_META } from './globalLandmarks';
import { GLOBAL_COUNTRY_ENRICHMENT } from './globalSymbols';
import { SAMPLE_COUNTRIES } from './sampleCountries';
import { AdminDivision, CountrySocialProfile, NationalSymbols } from '../types/atlas';

interface GeneratedCountryEntry {
  iso3: string;
  name: string;
  capital: string;
  coordinates: [number, number];
  bounds?: [[number, number], [number, number]];
  continent: string;
  flagCode: string;
  population: string;
  area: string;
  gdp: string;
  utcOffset: string;
  languages: string[];
  currency: string;
}

interface GeneratedStateEntry {
  name: string;
  type: string;
  coordinates?: number[];
}

interface GeneratedSymbolPair {
  name: string;
  image?: string;
}

interface GeneratedCountrySymbols {
  bird?: GeneratedSymbolPair;
  animal?: GeneratedSymbolPair;
  flower?: GeneratedSymbolPair;
  food?: GeneratedSymbolPair;
  emblem?: GeneratedSymbolPair;
  anthem?: string;
}

const generatedList = generatedRaw as GeneratedCountryEntry[];
const generatedStates = generatedStatesRaw as Record<string, GeneratedStateEntry[]>;
const generatedAllSymbols = generatedAllSymbolsRaw as Record<string, GeneratedCountrySymbols>;
const generatedByIso = new Map(generatedList.map((g) => [g.iso3, g]));
const curatedByIso = new Map(SAMPLE_COUNTRIES.map((c) => [c.iso3, c]));

const wm = (file: string) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=320`;

function buildContinentFallbackSymbols(continent: string): {
  bird: { name: string; image: string; emoji: string };
  animal: { name: string; image: string; emoji: string };
  flower: { name: string; image: string; emoji: string };
  food: { name: string; image: string; emoji: string };
  dressing: { name: string; image: string; emoji: string };
} {
  const c = continent.toLowerCase();
  if (c.includes('europe')) {
    return {
      bird: { name: 'Golden Eagle', image: wm('Golden_Eagle_in_flight_-_5.jpg'), emoji: '🦅' },
      animal: { name: 'European Red Fox', image: wm('Vulpes_vulpes_ssp_fulvus.jpg'), emoji: '🦊' },
      flower: { name: 'Wild Rose', image: wm('Rosa_canina_01.jpg'), emoji: '🌹' },
      food: { name: 'Artisan Bread & Roast', image: wm('Pain_de_campagne.jpg'), emoji: '🥖' },
      dressing: { name: 'Traditional Folk Costume', image: wm('Dirndl_und_Lederhose.jpg'), emoji: '👗' },
    };
  }
  if (c.includes('africa')) {
    return {
      bird: {
        name: 'African Fish Eagle',
        image:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/African_fish_eagle%2C_Haliaeetus_vocifer%2C_at_Chobe_National_Park%2C_Botswana_%2833516612831%29.jpg/330px-African_fish_eagle%2C_Haliaeetus_vocifer%2C_at_Chobe_National_Park%2C_Botswana_%2833516612831%29.jpg',
        emoji: '🦅',
      },
      animal: { name: 'African Lion', image: wm('Lion_waiting_in_Namibia.jpg'), emoji: '🦁' },
      flower: { name: 'African Lotus / Hibiscus', image: wm('Nelumbo_nucifera_flower.jpg'), emoji: '🌺' },
      food: { name: 'Spiced Rice & Stew', image: wm('Jollof_Rice_with_Stew.jpg'), emoji: '🍛' },
      dressing: { name: 'Kente & Flowing Tunic', image: wm('Kente_cloth.jpg'), emoji: '👘' },
    };
  }
  if (c.includes('south america')) {
    return {
      bird: { name: 'Andean Condor', image: wm('Vultur_gryphus_-Colca_Canyon,_Peru-8.jpg'), emoji: '🦅' },
      animal: { name: 'Jaguar', image: wm('Standing_jaguar.jpg'), emoji: '🐆' },
      flower: { name: 'Tropical Orchid', image: wm('Cattleya_labiata_Orchi_01.jpg'), emoji: '🌺' },
      food: { name: 'Empanadas & Grilled Meat', image: wm('Empanadas_saltenas.jpg'), emoji: '🥟' },
      dressing: { name: 'Woven Poncho & Pollera', image: wm('Poncho_Andino.jpg'), emoji: '🧥' },
    };
  }
  if (c.includes('north america')) {
    return {
      bird: { name: 'Red-tailed Hawk', image: wm('Buteo_jamaicensis_-_John_Heinz_NWR.jpg'), emoji: '🦅' },
      animal: { name: 'White-tailed Deer', image: wm('Odocoileus_virginianus_01.jpg'), emoji: '🦌' },
      flower: { name: 'Wild Sunflower', image: wm('Helianthus_annuus_01.jpg'), emoji: '🌻' },
      food: { name: 'Maize & Roasted Platter', image: wm('Corn_on_the_cob.jpg'), emoji: '🌽' },
      dressing: { name: 'Traditional Woven Attire', image: wm('Huipil.jpg'), emoji: '👘' },
    };
  }
  if (c.includes('oceania')) {
    return {
      bird: { name: 'Pacific Reef Heron', image: wm('Egretta_sacra_01.jpg'), emoji: '🦢' },
      animal: { name: 'Sea Turtle', image: wm('Green_sea_turtle_swimming_over_coral_reefs_in_Kona.jpg'), emoji: '🐢' },
      flower: { name: 'Frangipani (Plumeria)', image: wm('Plumeria_rubra_01.jpg'), emoji: '🌸' },
      food: { name: 'Grilled Fish & Taro', image: wm('Taro_roots.jpg'), emoji: '🐟' },
      dressing: { name: 'Island Floral Lava-Lava', image: wm('Lavalava.jpg'), emoji: '🌺' },
    };
  }
  if (c.includes('antarctica')) {
    return {
      bird: { name: 'Emperor Penguin', image: wm('Emperor_Penguin_Manchot_empereur.jpg'), emoji: '🐧' },
      animal: { name: 'Weddell Seal', image: wm('Weddell_seal_in_Antarctica.jpg'), emoji: '🦭' },
      flower: { name: 'Antarctic Hair Grass', image: wm('Deschampsia_antarctica.jpg'), emoji: '🌿' },
      food: { name: 'Polar Expedition Rations', image: wm('Pemmican.jpg'), emoji: '🍲' },
      dressing: { name: 'Polar Expedition Parka', image: wm('Polar_explorer_clothing.jpg'), emoji: '🧥' },
    };
  }
  return {
    bird: { name: 'Eurasian Eagle-Owl', image: wm('Bubo_bubo_winter_1.jpg'), emoji: '🦉' },
    animal: { name: 'Snow Leopard / Ibex', image: wm('Irbis4.JPG'), emoji: '🐆' },
    flower: { name: 'Mountain Lotus', image: wm('Nelumbo_nucifera_flower.jpg'), emoji: '🪷' },
    food: { name: 'Pilaf & Spiced Flatbread', image: wm('Plov.jpg'), emoji: '🍛' },
    dressing: { name: 'Embroidered Robe & Tunic', image: wm('Chapan.jpg'), emoji: '👘' },
  };
}

function resolveCountrySymbols(
  countryName: string,
  flagCode: string,
  continent: string,
  iso3: string
): NationalSymbols {
  const manual = GLOBAL_COUNTRY_ENRICHMENT[iso3]?.symbols;
  const wiki = generatedAllSymbols[iso3];
  const fb = buildContinentFallbackSymbols(continent);

  return {
    bird: manual?.bird ?? {
      name: wiki?.bird?.name ?? fb.bird.name,
      image: wiki?.bird?.image ?? fb.bird.image,
      emoji: '🐦',
    },
    animal: manual?.animal ?? {
      name: wiki?.animal?.name ?? fb.animal.name,
      image: wiki?.animal?.image ?? fb.animal.image,
      emoji: '🦁',
    },
    flower: manual?.flower ?? {
      name: wiki?.flower?.name ?? fb.flower.name,
      image: wiki?.flower?.image ?? fb.flower.image,
      emoji: '🌺',
    },
    food: manual?.food ?? {
      name: wiki?.food?.name ?? fb.food.name,
      image: wiki?.food?.image ?? fb.food.image,
      emoji: '🍲',
    },
    emblem: manual?.emblem ?? {
      name: wiki?.emblem?.name ?? `Coat of Arms of ${countryName}`,
      image:
        wiki?.emblem?.image ??
        `https://flagcdn.com/w160/${flagCode.toLowerCase()}.png`,
      emoji: '🛡️',
    },
    song: manual?.song ?? {
      title: wiki?.anthem ?? `National Anthem of ${countryName}`,
      note: `Official national anthem of ${countryName}`,
      emoji: '🎵',
    },
    dressing: manual?.dressing ?? {
      name: fb.dressing.name,
      image: fb.dressing.image,
      emoji: '👘',
    },
  };
}

function normalizeDivisionType(rawType?: string): AdminDivision['type'] {
  const t = (rawType ?? '').toLowerCase();
  if (t.includes('union territory')) return 'Union Territory';
  if (t.includes('territory')) return 'Territory';
  if (t.includes('province')) return 'Province';
  if (t.includes('prefecture')) return 'Prefecture';
  if (t.includes('state')) return 'State';
  return 'Region';
}

function getContinentLandmarkFallback(
  continent: string,
  stateName: string,
  index: number
): { place: string; emoji: string } {
  const c = continent.toLowerCase();
  const pick = <T,>(arr: T[]): T => arr[index % arr.length];

  if (c.includes('europe')) {
    const item = pick([
      { suffix: 'Old Town & Castle', emoji: '🏰' },
      { suffix: 'Historic Cathedral', emoji: '⛪' },
      { suffix: 'Grand Square & Museum', emoji: '🏛️' },
      { suffix: 'Clock Tower & Old Bridge', emoji: '🌉' },
      { suffix: 'Royal Palace Gardens', emoji: '👑' },
    ]);
    return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
  }
  if (c.includes('asia')) {
    const item = pick([
      { suffix: 'Heritage Temple', emoji: '🛕' },
      { suffix: 'Historic Pagoda & Palace', emoji: '🏯' },
      { suffix: 'Grand Mosque & Bazaar', emoji: '🕌' },
      { suffix: 'Old Fort & Cultural Gate', emoji: '⛩️' },
      { suffix: 'National Museum & Square', emoji: '🏛️' },
    ]);
    return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
  }
  if (c.includes('africa')) {
    const item = pick([
      { suffix: 'National Heritage Park', emoji: '🦁' },
      { suffix: 'Historic Mosque & Old Quarter', emoji: '🕌' },
      { suffix: 'Cultural Monument & Museum', emoji: '🗿' },
      { suffix: 'Scenic Coast & Harbour', emoji: '⛵' },
      { suffix: 'Royal Palace & Craft Market', emoji: '🏛️' },
    ]);
    return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
  }
  if (c.includes('south america')) {
    const item = pick([
      { suffix: 'Plaza Mayor & Cathedral', emoji: '⛪' },
      { suffix: 'Historic Colonial Quarter', emoji: '🏛️' },
      { suffix: 'Andean Peak & National Park', emoji: '🏔️' },
      { suffix: 'Coastal Bay & Lighthouse', emoji: '🗼' },
      { suffix: 'Botanical Reserve & Falls', emoji: '🌴' },
    ]);
    return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
  }
  if (c.includes('north america')) {
    const item = pick([
      { suffix: 'State Capitol & Heritage Plaza', emoji: '🏛️' },
      { suffix: 'Historic Harbour & Lighthouse', emoji: '🗼' },
      { suffix: 'National Park & Scenic Canyon', emoji: '🏔️' },
      { suffix: 'Botanical Gardens & Museum', emoji: '🌺' },
      { suffix: 'Old Fort & Waterfront', emoji: '🏰' },
    ]);
    return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
  }
  if (c.includes('oceania')) {
    const item = pick([
      { suffix: 'Coral Lagoon & Harbour', emoji: '⛵' },
      { suffix: 'Island Botanical Reserve', emoji: '🌺' },
      { suffix: 'Cultural Heritage Village', emoji: '🏛️' },
      { suffix: 'Coastal Lighthouse & Bay', emoji: '🗼' },
    ]);
    return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
  }
  const item = pick([
    { suffix: 'Historic Monument', emoji: '🗿' },
    { suffix: 'Heritage Square', emoji: '🏛️' },
    { suffix: 'Old Fort', emoji: '🏰' },
  ]);
  return { place: `${stateName} ${item.suffix}`, emoji: item.emoji };
}

function buildDivisionsForCountry(
  iso3: string,
  flagCode: string,
  countryCapital: string,
  continent: string,
  existing: AdminDivision[]
): AdminDivision[] {
  // Keep India's richly-curated 28 States & 8 UTs with landmark emojis & capitals
  if (iso3 === 'IND') return existing;

  const rawStates = generatedStates[flagCode];
  if (!rawStates || rawStates.length === 0) return existing;

  const existingByName = new Map(existing.map((d) => [d.name.toLowerCase(), d]));
  return rawStates.map((s, idx) => {
    const key = s.name.toLowerCase();
    const match = existingByName.get(key);
    const meta = GLOBAL_DIVISION_META[key];
    const fallback = getContinentLandmarkFallback(continent, s.name, idx);
    return {
      name: s.name,
      capital: match?.capital || meta?.capital || s.name,
      type: match?.type ?? normalizeDivisionType(s.type),
      coordinates:
        match?.coordinates ??
        (s.coordinates && s.coordinates.length >= 2
          ? ([s.coordinates[0], s.coordinates[1]] as [number, number])
          : undefined),
      famousPlace:
        match?.famousPlace ??
        meta?.famousPlace ??
        (s.name.toLowerCase() === countryCapital.toLowerCase()
          ? `${countryCapital} National Monuments`
          : fallback.place),
      landmarkEmoji: match?.landmarkEmoji ?? meta?.emoji ?? fallback.emoji,
    };
  });
}

// Merge curated profiles (enriching with Population, Area, GDP & full state lists) + all remaining 180 countries
const enrichedCurated: CountrySocialProfile[] = SAMPLE_COUNTRIES.map((c) => {
  const g = generatedByIso.get(c.iso3);
  const fullDivisions = buildDivisionsForCountry(
    c.iso3,
    c.flagCode,
    c.capital,
    c.continent,
    c.navigator.adminDivisions
  );
  return {
    ...c,
    population: c.population ?? g?.population,
    area: c.area ?? g?.area,
    gdp: c.gdp ?? g?.gdp,
    navigator: {
      ...c.navigator,
      adminDivisionsTitle:
        c.iso3 === 'IND'
          ? c.navigator.adminDivisionsTitle
          : `${fullDivisions.length} Administrative Divisions`,
      adminDivisions: fullDivisions,
    },
  };
});

const remainingCountries: CountrySocialProfile[] = generatedList
  .filter((g) => !curatedByIso.has(g.iso3))
  .map((g) => {
    const rawStates = generatedStates[g.flagCode] ?? [];
    const enriched = GLOBAL_COUNTRY_ENRICHMENT[g.iso3];
    const divisions: AdminDivision[] =
      rawStates.length > 0
        ? rawStates.map((s, idx) => {
            const meta = GLOBAL_DIVISION_META[s.name.toLowerCase()];
            const fallback = getContinentLandmarkFallback(g.continent, s.name, idx);
            return {
              name: s.name,
              capital: meta?.capital ?? s.name,
              type: normalizeDivisionType(s.type),
              coordinates:
                s.coordinates && s.coordinates.length >= 2
                  ? ([s.coordinates[0], s.coordinates[1]] as [number, number])
                  : undefined,
              famousPlace: meta?.famousPlace ?? fallback.place,
              landmarkEmoji: meta?.emoji ?? fallback.emoji,
            };
          })
        : [
            {
              name: g.capital,
              capital: g.capital,
              type: 'Region',
              coordinates: g.coordinates,
              famousPlace: enriched?.famousLandmark?.name ?? `${g.capital} Historic Quarter`,
              landmarkEmoji: enriched?.famousLandmark?.emoji ?? '🏛️',
            },
          ];

    return {
      iso3: g.iso3,
      name: g.name,
      capital: g.capital,
      coordinates: g.coordinates,
      bounds: g.bounds,
      continent: g.continent,
      flagCode: g.flagCode,
      population: g.population,
      area: g.area,
      gdp: g.gdp,
      timezones: ['UTC'],
      utcOffset: g.utcOffset,
      navigator: {
        independenceDate: enriched?.independenceDate ?? 'Sovereign Nation',
        formerRule: enriched?.formerRule ?? 'Historical Sovereign State',
        independenceSummary: `${g.name} is a sovereign nation in ${g.continent} with its capital at ${g.capital}. It covers ${g.area} with a population of ${g.population}.`,
        adminDivisionsTitle: `${divisions.length} Administrative Divisions`,
        adminDivisions: divisions,
        languages: g.languages,
        currency: g.currency,
        unJoinedYear: enriched?.unJoinedYear ?? 1945,
        globalRulesNote: `${g.name} participates in international diplomacy, treaties, and United Nations specialized agencies.`,
        symbols: resolveCountrySymbols(g.name, g.flagCode, g.continent, g.iso3),
      },
    };
  });

export const ALL_COUNTRIES: CountrySocialProfile[] = [
  ...enrichedCurated,
  ...remainingCountries,
].sort((a, b) => a.name.localeCompare(b.name));

export const TERRITORY_ONLY_ISOS = new Set([
  'MNP', 'VIR', 'GUM', 'ASM', 'PRI', 'SGS', 'IOT', 'SHN', 'PCN', 'AIA',
  'FLK', 'CYM', 'BMU', 'VGB', 'TCA', 'MSR', 'JEY', 'GGY', 'IMN', 'TWN',
  'SOL', 'NIU', 'COK', 'ABW', 'CUW', 'SAH', 'KOS', 'PSX', 'SPM', 'WLF',
  'MAF', 'BLM', 'PYF', 'NCL', 'ATF', 'ALD', 'GRL', 'FRO', 'CYN', 'MAC',
  'HKG', 'IOA', 'HMD', 'NFK', 'ATC', 'KAS', 'ATA', 'SXM',
]);

export const SOVEREIGN_COUNTRIES: CountrySocialProfile[] = ALL_COUNTRIES.filter(
  (c) => !TERRITORY_ONLY_ISOS.has(c.iso3)
);
