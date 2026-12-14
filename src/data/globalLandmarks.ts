export interface GlobalDivisionMeta {
  capital: string;
  famousPlace: string;
  emoji: string;
}

/**
 * Curated Capitals, Famous Places & Landmark Emojis for major global states,
 * provinces, prefectures, and regions (keyed by lowercase division name).
 */
export const GLOBAL_DIVISION_META: Record<string, GlobalDivisionMeta> = {
  // United States
  alabama: { capital: 'Montgomery', famousPlace: 'U.S. Space & Rocket Center', emoji: '🚀' },
  alaska: { capital: 'Juneau', famousPlace: 'Mendenhall Glacier & Denali', emoji: '🏔️' },
  arizona: { capital: 'Phoenix', famousPlace: 'Grand Canyon National Park', emoji: '🏜️' },
  arkansas: { capital: 'Little Rock', famousPlace: 'Hot Springs National Park', emoji: '♨️' },
  california: { capital: 'Sacramento', famousPlace: 'Golden Gate Bridge', emoji: '🌉' },
  colorado: { capital: 'Denver', famousPlace: 'Red Rocks & Rocky Mountains', emoji: '🏔️' },
  connecticut: { capital: 'Hartford', famousPlace: 'Yale University & Mystic Seaport', emoji: '🎓' },
  delaware: { capital: 'Dover', famousPlace: 'First State National Historical Park', emoji: '🏛️' },
  'district of columbia': { capital: 'Washington, D.C.', famousPlace: 'White House & Lincoln Memorial', emoji: '🏛️' },
  florida: { capital: 'Tallahassee', famousPlace: 'Kennedy Space Center', emoji: '🚀' },
  georgia: { capital: 'Atlanta', famousPlace: 'Martin Luther King Jr. National Park', emoji: '🍑' },
  hawaii: { capital: 'Honolulu', famousPlace: 'Waikiki & Pearl Harbor', emoji: '🌺' },
  idaho: { capital: 'Boise', famousPlace: 'Shoshone Falls', emoji: '💧' },
  illinois: { capital: 'Springfield', famousPlace: 'Willis Tower & Millennium Park', emoji: '🏙️' },
  indiana: { capital: 'Indianapolis', famousPlace: 'Indianapolis Motor Speedway', emoji: '🏎️' },
  iowa: { capital: 'Des Moines', famousPlace: 'Iowa State Capitol', emoji: '🏛️' },
  kansas: { capital: 'Topeka', famousPlace: 'Monument Rocks', emoji: '🌾' },
  kentucky: { capital: 'Frankfort', famousPlace: 'Mammoth Cave & Churchill Downs', emoji: '🐎' },
  louisiana: { capital: 'Baton Rouge', famousPlace: 'French Quarter (New Orleans)', emoji: '🎺' },
  maine: { capital: 'Augusta', famousPlace: 'Acadia National Park & Portland Head Light', emoji: '🗼' },
  maryland: { capital: 'Annapolis', famousPlace: 'U.S. Naval Academy & Inner Harbor', emoji: '⚓' },
  massachusetts: { capital: 'Boston', famousPlace: 'Freedom Trail & Harvard', emoji: '🎓' },
  michigan: { capital: 'Lansing', famousPlace: 'Mackinac Bridge & Great Lakes', emoji: '🌉' },
  minnesota: { capital: 'Saint Paul', famousPlace: 'Mall of America & Boundary Waters', emoji: '🛶' },
  mississippi: { capital: 'Jackson', famousPlace: 'Vicksburg National Military Park', emoji: '🏛️' },
  missouri: { capital: 'Jefferson City', famousPlace: 'Gateway Arch (St. Louis)', emoji: '⛩️' },
  montana: { capital: 'Helena', famousPlace: 'Glacier National Park', emoji: '🏔️' },
  nebraska: { capital: 'Lincoln', famousPlace: 'Chimney Rock', emoji: '🌾' },
  nevada: { capital: 'Carson City', famousPlace: 'Hoover Dam & Las Vegas Strip', emoji: '🎰' },
  'new hampshire': { capital: 'Concord', famousPlace: 'White Mountains & Mount Washington', emoji: '🏔️' },
  'new jersey': { capital: 'Trenton', famousPlace: 'Atlantic City Boardwalk', emoji: '🎡' },
  'new mexico': { capital: 'Santa Fe', famousPlace: 'Carlsbad Caverns & White Sands', emoji: '🏜️' },
  'new york': { capital: 'Albany', famousPlace: 'Statue of Liberty & Times Square', emoji: '🗽' },
  'north carolina': { capital: 'Raleigh', famousPlace: 'Biltmore Estate & Outer Banks', emoji: '🏰' },
  'north dakota': { capital: 'Bismarck', famousPlace: 'Theodore Roosevelt National Park', emoji: '🦬' },
  ohio: { capital: 'Columbus', famousPlace: 'Rock & Roll Hall of Fame', emoji: '🎸' },
  oklahoma: { capital: 'Oklahoma City', famousPlace: 'National Cowboy Museum', emoji: '🤠' },
  oregon: { capital: 'Salem', famousPlace: 'Crater Lake National Park', emoji: '🌋' },
  pennsylvania: { capital: 'Harrisburg', famousPlace: 'Liberty Bell & Independence Hall', emoji: '🔔' },
  'rhode island': { capital: 'Providence', famousPlace: 'The Breakers (Newport)', emoji: '⛵' },
  'south carolina': { capital: 'Columbia', famousPlace: 'Fort Sumter & Charleston', emoji: '🏰' },
  'south dakota': { capital: 'Pierre', famousPlace: 'Mount Rushmore', emoji: '🗿' },
  tennessee: { capital: 'Nashville', famousPlace: 'Great Smoky Mountains & Graceland', emoji: '🎸' },
  texas: { capital: 'Austin', famousPlace: 'Space Center Houston & The Alamo', emoji: '🤠' },
  utah: { capital: 'Salt Lake City', famousPlace: 'Zion & Arches National Park', emoji: '🏜️' },
  vermont: { capital: 'Montpelier', famousPlace: 'Green Mountains & Lake Champlain', emoji: '🍁' },
  virginia: { capital: 'Richmond', famousPlace: 'Mount Vernon & Colonial Williamsburg', emoji: '🏛️' },
  washington: { capital: 'Olympia', famousPlace: 'Space Needle (Seattle)', emoji: '🗼' },
  'west virginia': { capital: 'Charleston', famousPlace: 'New River Gorge Bridge', emoji: '🌉' },
  wisconsin: { capital: 'Madison', famousPlace: 'Wisconsin State Capitol & Door County', emoji: '🧀' },
  wyoming: { capital: 'Cheyenne', famousPlace: 'Yellowstone National Park', emoji: '🌋' },

  // Canada
  ontario: { capital: 'Toronto', famousPlace: 'CN Tower & Niagara Falls', emoji: '🍁' },
  quebec: { capital: 'Quebec City', famousPlace: 'Château Frontenac & Old Montreal', emoji: '🏰' },
  'british columbia': { capital: 'Victoria', famousPlace: 'Stanley Park & Banff Rockies', emoji: '🏔️' },
  alberta: { capital: 'Edmonton', famousPlace: 'Lake Louise & Jasper', emoji: '🏔️' },
  manitoba: { capital: 'Winnipeg', famousPlace: 'Canadian Museum for Human Rights', emoji: '🏛️' },
  saskatchewan: { capital: 'Regina', famousPlace: 'RCMP Heritage Centre', emoji: '🌾' },
  'nova scotia': { capital: 'Halifax', famousPlace: 'Peggy’s Cove Lighthouse', emoji: '🗼' },
  'new brunswick': { capital: 'Fredericton', famousPlace: 'Hopewell Rocks (Bay of Fundy)', emoji: '🌊' },
  'newfoundland and labrador': { capital: 'St. John’s', famousPlace: 'Signal Hill', emoji: '🗼' },
  'prince edward island': { capital: 'Charlottetown', famousPlace: 'Green Gables Heritage Place', emoji: '🏡' },

  // United Kingdom
  england: { capital: 'London', famousPlace: 'Big Ben & Tower Bridge', emoji: '🕰️' },
  scotland: { capital: 'Edinburgh', famousPlace: 'Edinburgh Castle', emoji: '🏰' },
  wales: { capital: 'Cardiff', famousPlace: 'Cardiff Castle & Snowdonia', emoji: '🐉' },
  'northern ireland': { capital: 'Belfast', famousPlace: 'Giant’s Causeway & Titanic Belfast', emoji: '⚓' },

  // Australia
  'new south wales': { capital: 'Sydney', famousPlace: 'Sydney Opera House', emoji: '🎭' },
  victoria: { capital: 'Melbourne', famousPlace: 'Great Ocean Road & Flinders Street', emoji: '🚋' },
  queensland: { capital: 'Brisbane', famousPlace: 'Great Barrier Reef', emoji: '🐠' },
  'western australia': { capital: 'Perth', famousPlace: 'Kings Park & Rottnest Island', emoji: '🦘' },
  'south australia': { capital: 'Adelaide', famousPlace: 'Adelaide Oval & Kangaroo Island', emoji: '🍷' },
  tasmania: { capital: 'Hobart', famousPlace: 'MONA & Cradle Mountain', emoji: '🏔️' },

  // Germany
  bavaria: { capital: 'Munich', famousPlace: 'Neuschwanstein Castle', emoji: '🏰' },
  berlin: { capital: 'Berlin', famousPlace: 'Brandenburg Gate', emoji: '🏛️' },
  'north rhine-westphalia': { capital: 'Düsseldorf', famousPlace: 'Cologne Cathedral', emoji: '⛪' },
  'baden-württemberg': { capital: 'Stuttgart', famousPlace: 'Black Forest & Heidelberg Castle', emoji: '🏰' },
  hamburg: { capital: 'Hamburg', famousPlace: 'Elbphilharmonie & Port of Hamburg', emoji: '⚓' },

  // France
  'île-de-france': { capital: 'Paris', famousPlace: 'Eiffel Tower & Louvre Museum', emoji: '🗼' },
  'provence-alpes-côte d’azur': { capital: 'Marseille', famousPlace: 'French Riviera & Promenade des Anglais', emoji: '🌊' },
  'auvergne-rhône-alpes': { capital: 'Lyon', famousPlace: 'Basilica of Notre-Dame de Fourvière', emoji: '⛪' },
  normandy: { capital: 'Rouen', famousPlace: 'Mont-Saint-Michel', emoji: '🏰' },

  // Japan
  tokyo: { capital: 'Shinjuku (Tokyo)', famousPlace: 'Tokyo Tower & Sensō-ji Temple', emoji: '🗼' },
  osaka: { capital: 'Osaka', famousPlace: 'Osaka Castle & Dotonbori', emoji: '🏯' },
  kyoto: { capital: 'Kyoto', famousPlace: 'Fushimi Inari & Kinkaku-ji', emoji: '⛩️' },
  hokkaido: { capital: 'Sapporo', famousPlace: 'Sapporo Clock Tower & Furano', emoji: '❄️' },

  // Brazil
  acre: { capital: 'Rio Branco', famousPlace: 'Parque Ambiental Chico Mendes', emoji: '🌴' },
  alagoas: { capital: 'Maceió', famousPlace: 'Pajuçara Coral Reefs & Lagoons', emoji: '⛵' },
  amapá: { capital: 'Macapá', famousPlace: 'São José de Macapá Fortress', emoji: '🏰' },
  amazonas: { capital: 'Manaus', famousPlace: 'Teatro Amazonas & Meeting of Waters', emoji: '🎭' },
  bahia: { capital: 'Salvador', famousPlace: 'Pelourinho Historic Center', emoji: '🏛️' },
  ceará: { capital: 'Fortaleza', famousPlace: 'Jericoacoara & Dragão do Mar', emoji: '⛵' },
  'distrito federal': { capital: 'Brasília', famousPlace: 'National Congress of Brazil', emoji: '🏛️' },
  'espírito santo': { capital: 'Vitória', famousPlace: 'Penha Convent', emoji: '⛪' },
  goiás: { capital: 'Goiânia', famousPlace: 'Chapada dos Veadeiros', emoji: '🏔️' },
  maranhão: { capital: 'São Luís', famousPlace: 'Lençóis Maranhenses Dunes', emoji: '🏜️' },
  'mato grosso': { capital: 'Cuiabá', famousPlace: 'Pantanal & Chapada dos Guimarães', emoji: '🐊' },
  'mato grosso do sul': { capital: 'Campo Grande', famousPlace: 'Bonito Crystal Springs', emoji: '💧' },
  'minas gerais': { capital: 'Belo Horizonte', famousPlace: 'Ouro Preto & Pampulha', emoji: '⛪' },
  pará: { capital: 'Belém', famousPlace: 'Ver-o-Peso Market & Mangal das Garças', emoji: '🌴' },
  paraíba: { capital: 'João Pessoa', famousPlace: 'Cabo Branco Lighthouse', emoji: '🗼' },
  paraná: { capital: 'Curitiba', famousPlace: 'Iguaçu Falls & Botanical Garden', emoji: '🌊' },
  pernambuco: { capital: 'Recife', famousPlace: 'Olinda Historic Town', emoji: '🏘️' },
  piauí: { capital: 'Teresina', famousPlace: 'Serra da Capivara Rock Art', emoji: '🗿' },
  'rio de janeiro': { capital: 'Rio de Janeiro', famousPlace: 'Christ the Redeemer & Copacabana', emoji: '🗿' },
  'rio grande do norte': { capital: 'Natal', famousPlace: 'Forte dos Reis Magos', emoji: '🏰' },
  'rio grande do sul': { capital: 'Porto Alegre', famousPlace: 'Gramado & Lago Guaíba', emoji: '🏔️' },
  rondônia: { capital: 'Porto Velho', famousPlace: 'Three Boxes Water Monument', emoji: '💧' },
  roraima: { capital: 'Boa Vista', famousPlace: 'Mount Roraima', emoji: '🏔️' },
  'santa catarina': { capital: 'Florianópolis', famousPlace: 'Hercílio Luz Bridge', emoji: '🌉' },
  'são paulo': { capital: 'São Paulo', famousPlace: 'Paulista Avenue & Ibirapuera Park', emoji: '🏙️' },
  sergipe: { capital: 'Aracaju', famousPlace: 'Xingó Canyon', emoji: '🏜️' },
  tocantins: { capital: 'Palmas', famousPlace: 'Jalapão Golden Grasslands', emoji: '🌾' },

  // South Africa
  gauteng: { capital: 'Johannesburg', famousPlace: 'Apartheid Museum & Union Buildings', emoji: '🏛️' },
  'western cape': { capital: 'Cape Town', famousPlace: 'Robben Island & Table Mountain', emoji: '🏔️' },
  'kwazulu-natal': { capital: 'Pietermaritzburg', famousPlace: 'uShaka Marine World & Drakensberg', emoji: '🌊' },
};
