export interface KidContinent {
  id: string;
  name: string;
  emoji: string;
  color: string;
  center: [number, number];
  zoom: number;
  bounds?: [[number, number], [number, number]];
  funFact: string;
}

export interface KidOcean {
  id: string;
  name: string;
  emoji: string;
  coordinates: [number, number];
  zoom: number;
  animalFriend: string;
  funFact: string;
}

export interface KidCountryHighlight {
  iso3: string;
  funFact: string;
}

export const KID_CONTINENTS: KidContinent[] = [
  {
    id: 'all',
    name: 'All 7 Continents',
    emoji: '🌍',
    color: '#6366f1',
    center: [15, 20],
    zoom: 0.9,
    funFact: 'Earth has 7 amazing continents and 5 big oceans!',
  },
  {
    id: 'Asia',
    name: 'Asia',
    emoji: '🐼',
    color: '#f59e0b',
    center: [90, 36],
    zoom: 1.5,
    bounds: [[25, -10], [180, 78]],
    funFact: 'Asia is the biggest continent and home to giant pandas and Bengal tigers!',
  },
  {
    id: 'Africa',
    name: 'Africa',
    emoji: '🦁',
    color: '#10b981',
    center: [20, 4],
    zoom: 2.3,
    bounds: [[-18, -36], [52, 38]],
    funFact: 'Africa has 54 countries—more than any other continent—and amazing lions and giraffes!',
  },
  {
    id: 'Europe',
    name: 'Europe',
    emoji: '🏰',
    color: '#ef4444',
    center: [14, 50],
    zoom: 2.8,
    bounds: [[-25, 35], [60, 72]],
    funFact: 'Europe is full of storybook castles, colorful trains, and over 40 countries!',
  },
  {
    id: 'North America',
    name: 'North America',
    emoji: '🦅',
    color: '#ec4899',
    center: [-98, 38],
    zoom: 2.1,
    bounds: [[-168, 8], [-52, 74]],
    funFact: 'North America stretches from snowy polar bears in the north to sunny beaches in the south!',
  },
  {
    id: 'South America',
    name: 'South America',
    emoji: '🦙',
    color: '#8b5cf6',
    center: [-60, -16],
    zoom: 2.2,
    bounds: [[-82, -56], [-34, 13]],
    funFact: 'South America is home to llamas, colorful macaws, and vibrant music!',
  },
  {
    id: 'Oceania',
    name: 'Oceania',
    emoji: '🦘',
    color: '#06b6d4',
    center: [142, -22],
    zoom: 2.5,
    bounds: [[110, -48], [180, 0]],
    funFact: 'Oceania is full of sunny islands, kangaroos, and kiwi birds!',
  },
  {
    id: 'Antarctica',
    name: 'Antarctica',
    emoji: '🐧',
    color: '#64748b',
    center: [0, -75],
    zoom: 2.0,
    bounds: [[-180, -84], [180, -60]],
    funFact: 'Antarctica is the icy home of emperor penguins and friendly science explorers!',
  },
];

export const KID_OCEANS: KidOcean[] = [
  {
    id: 'pacific',
    name: 'Pacific Ocean',
    emoji: '🐳',
    coordinates: [-155, 5],
    zoom: 1.5,
    animalFriend: 'Blue Whale & Sea Otter',
    funFact: 'The Pacific Ocean is the biggest and deepest ocean on Earth—it covers one-third of our planet!',
  },
  {
    id: 'atlantic',
    name: 'Atlantic Ocean',
    emoji: '🐬',
    coordinates: [-38, 20],
    zoom: 1.7,
    animalFriend: 'Bottlenose Dolphin & Atlantic Puffin',
    funFact: 'The Atlantic Ocean sits between the Americas, Europe, and Africa and is famous for playful dolphins!',
  },
  {
    id: 'indian',
    name: 'Indian Ocean',
    emoji: '🐢',
    coordinates: [78, -12],
    zoom: 2.0,
    animalFriend: 'Green Sea Turtle & Clownfish',
    funFact: 'The Indian Ocean is the warmest ocean in the world, full of colorful coral reefs and sea turtles!',
  },
  {
    id: 'southern',
    name: 'Southern Ocean',
    emoji: '🐧',
    coordinates: [25, -62],
    zoom: 1.8,
    animalFriend: 'Emperor Penguin & Orca',
    funFact: 'The Southern Ocean circles icy Antarctica and is home to emperor penguins and giant whales!',
  },
  {
    id: 'arctic',
    name: 'Arctic Ocean',
    emoji: '🐻‍❄️',
    coordinates: [0, 78],
    zoom: 2.0,
    animalFriend: 'Polar Bear & Narwhal',
    funFact: 'The Arctic Ocean is the smallest and coldest ocean at the top of the world, where polar bears live!',
  },
];

export const KID_COUNTRIES: KidCountryHighlight[] = [
  // Asia
  { iso3: 'IND', funFact: 'India is famous for colorful festivals, Bengal tigers, and peacocks!' },
  { iso3: 'JPN', funFact: 'Japan is known as the Land of the Rising Sun and has super-fast bullet trains!' },
  { iso3: 'CHN', funFact: 'China is home to adorable giant pandas that love eating bamboo!' },
  { iso3: 'KOR', funFact: 'South Korea is famous for taekwondo, robotics, and delicious food!' },
  { iso3: 'THA', funFact: 'Thailand is called the Land of Smiles and loves gentle Asian elephants!' },
  { iso3: 'IDN', funFact: 'Indonesia is made up of over 17,000 islands and is home to Komodo dragons!' },
  { iso3: 'SAU', funFact: 'Saudi Arabia has golden sand dunes and fast Arabian horses!' },

  // Africa
  { iso3: 'KEN', funFact: 'Kenya is famous for wildlife safaris with lions, elephants, and giraffes!' },
  { iso3: 'EGY', funFact: 'Egypt is home to ancient pyramids built thousands of years ago!' },
  { iso3: 'ZAF', funFact: 'South Africa has penguins on sunny beaches and majestic springboks!' },
  { iso3: 'MAR', funFact: 'Morocco has colorful markets, desert foxes, and blue-painted towns!' },
  { iso3: 'NGA', funFact: 'Nigeria is Africa’s most populated country and loves football and music!' },
  { iso3: 'MDG', funFact: 'Madagascar is an island famous for ring-tailed lemurs found nowhere else!' },

  // Europe
  { iso3: 'GBR', funFact: 'The United Kingdom has red double-decker buses, Big Ben, and royal castles!' },
  { iso3: 'FRA', funFact: 'France is home to the tall Eiffel Tower and yummy croissants!' },
  { iso3: 'DEU', funFact: 'Germany has over 20,000 fairy-tale castles and invented gummy bears!' },
  { iso3: 'ITA', funFact: 'Italy is shaped like a boot and invented pizza and gelato!' },
  { iso3: 'ESP', funFact: 'Spain loves soccer, flamenco dancing, and sunny festivals!' },
  { iso3: 'NOR', funFact: 'Norway has magical Northern Lights dancing in the winter sky!' },
  { iso3: 'GRC', funFact: 'Greece is where the Olympic Games began long ago!' },

  // North America
  { iso3: 'USA', funFact: 'The United States has 50 states, bald eagles, and space rockets!' },
  { iso3: 'CAN', funFact: 'Canada has maple leaves on its flag, beavers, and snowy mountains!' },
  { iso3: 'MEX', funFact: 'Mexico is famous for Monarch butterflies, pyramids, and tacos!' },
  { iso3: 'CRI', funFact: 'Costa Rica protects colorful toucans, sloths, and sea turtles!' },
  { iso3: 'JAM', funFact: 'Jamaica is a sunny Caribbean island famous for reggae music and fast runners!' },

  // South America
  { iso3: 'BRA', funFact: 'Brazil loves soccer, colorful carnivals, and bright macaw parrots!' },
  { iso3: 'ARG', funFact: 'Argentina is famous for tango dancing, soccer, and Andean condors!' },
  { iso3: 'PER', funFact: 'Peru is home to fluffy llamas and the ancient mountaintop city Machu Picchu!' },
  { iso3: 'COL', funFact: 'Colombia has more kinds of colorful birds than almost anywhere on Earth!' },
  { iso3: 'CHL', funFact: 'Chile is a super long, narrow country beside the Pacific Ocean!' },

  // Oceania
  { iso3: 'AUS', funFact: 'Australia is home to bouncy kangaroos, cuddly koalas, and coral reefs!' },
  { iso3: 'NZL', funFact: 'New Zealand is home to the cute, flightless kiwi bird!' },
  { iso3: 'FJI', funFact: 'Fiji is a friendly group of over 300 sunny Pacific islands!' },

  // Antarctica
  { iso3: 'ATA', funFact: 'Antarctica has no cities, just scientists and thousands of waddling penguins!' },
];

export interface SolarBody {
  id: string;
  name: string;
  emoji: string;
  kind: 'Star' | 'Rocky Planet' | 'Gas Giant' | 'Ice Giant' | 'Moon';
  color: string;
  accentColor: string;
  orbitRadius: number; // 0 for Sun, relative 3D orbital units
  radius: number; // relative visual size in px at zoom 1
  speed: number; // radians/sec
  hasRing?: boolean;
  moonsCount: string;
  yearLength: string;
  funFact: string;
}

export const SOLAR_SYSTEM_BODIES: SolarBody[] = [
  {
    id: 'sun',
    name: 'The Sun',
    emoji: '☀️',
    kind: 'Star',
    color: '#fbbf24',
    accentColor: '#f97316',
    orbitRadius: 0,
    radius: 26,
    speed: 0,
    moonsCount: '8 Planets orbit it',
    yearLength: 'Center of Solar System',
    funFact:
      'The Sun is a giant, glowing star at the center of our Solar System! It gives Earth light and warmth.',
  },
  {
    id: 'mercury',
    name: 'Mercury',
    emoji: '🪨',
    kind: 'Rocky Planet',
    color: '#a8a29e',
    accentColor: '#78716c',
    orbitRadius: 54,
    radius: 6,
    speed: 1.5,
    moonsCount: '0 moons',
    yearLength: '88 Earth days',
    funFact:
      'Mercury is the smallest planet and the closest one to the Sun—it zooms around the Sun super fast!',
  },
  {
    id: 'venus',
    name: 'Venus',
    emoji: '🌕',
    kind: 'Rocky Planet',
    color: '#fde047',
    accentColor: '#eab308',
    orbitRadius: 78,
    radius: 9,
    speed: 1.15,
    moonsCount: '0 moons',
    yearLength: '225 Earth days',
    funFact:
      'Venus is the brightest and hottest planet in our sky, wrapped in thick golden clouds!',
  },
  {
    id: 'earth',
    name: 'Earth',
    emoji: '🌍',
    kind: 'Rocky Planet',
    color: '#38bdf8',
    accentColor: '#22c55e',
    orbitRadius: 108,
    radius: 10,
    speed: 0.9,
    moonsCount: '1 moon',
    yearLength: '365 days (1 year)',
    funFact:
      'Earth is our home planet! It is the only known planet with liquid blue oceans, green forests, and life.',
  },
  {
    id: 'mars',
    name: 'Mars',
    emoji: '🔴',
    kind: 'Rocky Planet',
    color: '#ef4444',
    accentColor: '#b91c1c',
    orbitRadius: 138,
    radius: 8,
    speed: 0.72,
    moonsCount: '2 tiny moons',
    yearLength: '687 Earth days',
    funFact:
      'Mars is called the Red Planet because rusty red dust covers its ground, and robot rovers explore it!',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    emoji: '🟠',
    kind: 'Gas Giant',
    color: '#fb923c',
    accentColor: '#c2410c',
    orbitRadius: 180,
    radius: 19,
    speed: 0.45,
    moonsCount: '95 moons',
    yearLength: '12 Earth years',
    funFact:
      'Jupiter is the biggest planet in our Solar System! It has a giant swirling storm called the Great Red Spot.',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    emoji: '🪐',
    kind: 'Gas Giant',
    color: '#fcd34d',
    accentColor: '#d97706',
    orbitRadius: 228,
    radius: 16,
    speed: 0.34,
    hasRing: true,
    moonsCount: '146 moons',
    yearLength: '29 Earth years',
    funFact:
      'Saturn is famous for its dazzling, wide rings made of millions of shiny ice and rock pieces!',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    emoji: '❄️',
    kind: 'Ice Giant',
    color: '#67e8f9',
    accentColor: '#06b6d4',
    orbitRadius: 270,
    radius: 12,
    speed: 0.24,
    moonsCount: '28 moons',
    yearLength: '84 Earth years',
    funFact:
      'Uranus is a chilly, pale-blue ice giant that spins sideways like a rolling ball!',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    emoji: '🔵',
    kind: 'Ice Giant',
    color: '#3b82f6',
    accentColor: '#1d4ed8',
    orbitRadius: 310,
    radius: 12,
    speed: 0.18,
    moonsCount: '16 moons',
    yearLength: '165 Earth years',
    funFact:
      'Neptune is the farthest big planet from the Sun, with deep blue skies and the fastest winds!',
  },
];
