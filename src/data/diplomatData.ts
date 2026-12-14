export interface GlobalBloc {
  id: string;
  name: string;
  shortName: string;
  founded: string;
  headquarters: string;
  category: 'Security & Governance' | 'Economic & Trade' | 'Regional Union';
  summary: string;
  keyFocus: string[];
  color: string;
  membersIso3: string[];
}

export interface StrategicPoint {
  id: string;
  name: string;
  kind: 'Chokepoint' | 'Enclave / Exclave';
  region: string;
  coordinates: [number, number];
  sovereignty: string;
  summary: string;
  strategicSignificance: string;
  wikiTitle: string;
}

export interface InternationalLawTopic {
  id: string;
  title: string;
  badge: string;
  category: 'UN Charter' | 'Courts & Tribunals' | 'Global Treaties';
  summary: string;
  keyPoints: string[];
  comparison?: { leftLabel: string; leftItems: string[]; rightLabel: string; rightItems: string[] };
}

export interface BorderShiftCase {
  id: string;
  title: string;
  period: string;
  region: string;
  summary: string;
  keyMilestones: string[];
  outcome: string;
}

export interface DiplomatMcq {
  id: string;
  topic: 'Blocs & Alliances' | 'Chokepoints & Borders' | 'International Law' | 'Global History';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PolicyBrief {
  id: string;
  title: string;
  theme: string;
  summary: string;
  pillars: string[];
}

export const GLOBAL_BLOCS: GlobalBloc[] = [
  {
    id: 'unsc-p5',
    name: 'UN Security Council Permanent Five (P5)',
    shortName: 'UNSC P5',
    founded: '1945',
    headquarters: 'New York, USA',
    category: 'Security & Governance',
    summary:
      'The five permanent veto-holding members of the United Nations Security Council responsible for maintaining international peace and security.',
    keyFocus: [
      'Hold veto power over substantive UNSC resolutions',
      'Authorize UN peacekeeping & Chapter VII enforcement',
      'All five are recognized Nuclear-Weapon States under the NPT',
    ],
    color: '#4f46e5',
    membersIso3: ['USA', 'GBR', 'FRA', 'RUS', 'CHN'],
  },
  {
    id: 'g7',
    name: 'Group of Seven (G7)',
    shortName: 'G7',
    founded: '1975',
    headquarters: 'Rotating Presidency',
    category: 'Economic & Trade',
    summary:
      'An intergovernmental political and economic forum of seven major advanced democracies plus the European Union as a non-enumerated member.',
    keyFocus: [
      'Global macroeconomic coordination & monetary stability',
      'Clean energy transition & climate finance (PGII)',
      'Digital governance, AI standards, and supply-chain resilience',
    ],
    color: '#0284c7',
    membersIso3: ['USA', 'CAN', 'GBR', 'FRA', 'DEU', 'ITA', 'JPN'],
  },
  {
    id: 'g20',
    name: 'Group of Twenty (G20)',
    shortName: 'G20',
    founded: '1999 (Leaders Summit 2008)',
    headquarters: 'Rotating Troika Presidency',
    category: 'Economic & Trade',
    summary:
      'Premier forum for international economic cooperation representing ~85% of global GDP, ~75% of international trade, and ~65% of world population (including the EU and African Union).',
    keyFocus: [
      'Sovereign debt relief & Multilateral Development Bank reform',
      'Global minimum corporate tax & financial regulation',
      'Climate finance, DPI (Digital Public Infrastructure), and food security',
    ],
    color: '#0d9488',
    membersIso3: [
      'ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'FRA', 'DEU', 'IND', 'IDN', 'ITA',
      'JPN', 'KOR', 'MEX', 'RUS', 'SAU', 'ZAF', 'TUR', 'GBR', 'USA',
    ],
  },
  {
    id: 'brics',
    name: 'BRICS+',
    shortName: 'BRICS+',
    founded: '2009 (Expanded 2024–2025)',
    headquarters: 'New Development Bank in Shanghai, China',
    category: 'Economic & Trade',
    summary:
      'A grouping of major emerging economies advocating multipolarity, local-currency trade settlement, and reform of Bretton Woods institutions.',
    keyFocus: [
      'New Development Bank (NDB) infrastructure financing',
      'Local-currency cross-border payment alternatives',
      'Global South voice in IMF, World Bank, and UN reform',
    ],
    color: '#d97706',
    membersIso3: ['BRA', 'RUS', 'IND', 'CHN', 'ZAF', 'EGY', 'ETH', 'IRN', 'ARE', 'IDN'],
  },
  {
    id: 'nato',
    name: 'North Atlantic Treaty Organization (NATO)',
    shortName: 'NATO',
    founded: '1949',
    headquarters: 'Brussels, Belgium',
    category: 'Security & Governance',
    summary:
      'A 32-member transatlantic collective defense alliance built around Article 5: an armed attack against one member is considered an attack against all.',
    keyFocus: [
      'Article 5 collective defense guarantee',
      'Integrated Euro-Atlantic command & deterrence',
      'Cyber defense, space security, and crisis management',
    ],
    color: '#1d4ed8',
    membersIso3: [
      'ALB', 'BEL', 'BGR', 'CAN', 'HRV', 'CZE', 'DNK', 'EST', 'FIN', 'FRA',
      'DEU', 'GRC', 'HUN', 'ISL', 'ITA', 'LVA', 'LTU', 'LUX', 'MNE', 'NLD',
      'MKD', 'NOR', 'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE', 'TUR',
      'GBR', 'USA',
    ],
  },
  {
    id: 'eu',
    name: 'European Union (EU)',
    shortName: 'EU (27)',
    founded: '1993 (Maastricht Treaty)',
    headquarters: 'Brussels, Belgium',
    category: 'Regional Union',
    summary:
      'A supranational political and economic union of 27 European states operating a single market, customs union, and (for 20 members) the Euro currency.',
    keyFocus: [
      'Four Freedoms: goods, services, capital, and people',
      'Schengen border-free travel area & Eurozone monetary policy',
      'Global regulatory standard-setter (GDPR, AI Act, CBAM)',
    ],
    color: '#2563eb',
    membersIso3: [
      'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN', 'FRA',
      'DEU', 'GRC', 'HUN', 'IRL', 'ITA', 'LVA', 'LTU', 'LUX', 'MLT', 'NLD',
      'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE',
    ],
  },
  {
    id: 'asean',
    name: 'Association of Southeast Asian Nations (ASEAN)',
    shortName: 'ASEAN',
    founded: '1967 (Bangkok Declaration)',
    headquarters: 'Jakarta, Indonesia',
    category: 'Regional Union',
    summary:
      'A 10-nation Southeast Asian regional organization anchored by the principle of ASEAN Centrality and non-interference in internal affairs.',
    keyFocus: [
      'ASEAN Free Trade Area & RCEP trade framework',
      'ASEAN Regional Forum (ARF) & East Asia Summit',
      'Maritime stability in the South China Sea',
    ],
    color: '#059669',
    membersIso3: ['BRN', 'KHM', 'IDN', 'LAO', 'MYS', 'MMR', 'PHL', 'SGP', 'THA', 'VNM'],
  },
  {
    id: 'au',
    name: 'African Union (AU)',
    shortName: 'African Union',
    founded: '2002 (succeeded OAU 1963)',
    headquarters: 'Addis Ababa, Ethiopia',
    category: 'Regional Union',
    summary:
      'A continental union of all 55 African states driving economic integration (AfCFTA), peacekeeping, and Agenda 2063, now a permanent member of the G20.',
    keyFocus: [
      'African Continental Free Trade Area (AfCFTA)',
      'Peace and Security Council & continental mediation',
      'Agenda 2063 sustainable development & infrastructure',
    ],
    color: '#16a34a',
    membersIso3: [
      'DZA', 'AGO', 'BEN', 'BWA', 'BFA', 'BDI', 'CPV', 'CMR', 'CAF', 'TCD',
      'COM', 'COG', 'COD', 'CIV', 'DJI', 'EGY', 'GNQ', 'ERI', 'SWZ', 'ETH',
      'GAB', 'GMB', 'GHA', 'GIN', 'GNB', 'KEN', 'LSO', 'LBR', 'LBY', 'MDG',
      'MWI', 'MLI', 'MRT', 'MUS', 'MAR', 'MOZ', 'NAM', 'NER', 'NGA', 'RWA',
      'STP', 'SEN', 'SYC', 'SLE', 'SOM', 'ZAF', 'SSD', 'SDN', 'TZA', 'TGO',
      'TUN', 'UGA', 'ZMB', 'ZWE',
    ],
  },
  {
    id: 'quad',
    name: 'Quadrilateral Security Dialogue (QUAD)',
    shortName: 'QUAD',
    founded: '2007 (Revived 2017)',
    headquarters: 'Informal Strategic Dialogue',
    category: 'Security & Governance',
    summary:
      'A strategic partnership between Australia, India, Japan, and the United States supporting a free, open, and rules-based Indo-Pacific.',
    keyFocus: [
      'Maritime domain awareness (IPMDA) & freedom of navigation',
      'Critical & emerging technologies, semiconductors, and 5G',
      'Disaster relief, climate resilience, and health security',
    ],
    color: '#7c3aed',
    membersIso3: ['AUS', 'IND', 'JPN', 'USA'],
  },
  {
    id: 'sco',
    name: 'Shanghai Cooperation Organisation (SCO)',
    shortName: 'SCO',
    founded: '2001',
    headquarters: 'Beijing, China',
    category: 'Security & Governance',
    summary:
      'A Eurasian political, economic, and security organization spanning Central, South, and East Asia focused on counter-terrorism and regional connectivity.',
    keyFocus: [
      'Regional Anti-Terrorist Structure (RATS) in Tashkent',
      'Eurasian transport corridors & energy cooperation',
      'Border security & multilateral diplomacy',
    ],
    color: '#dc2626',
    membersIso3: ['CHN', 'RUS', 'KAZ', 'KGZ', 'TJK', 'UZB', 'IND', 'PAK', 'IRN', 'BLR'],
  },
  {
    id: 'mercosur',
    name: 'Southern Common Market (MERCOSUR)',
    shortName: 'MERCOSUR',
    founded: '1991 (Treaty of Asunción)',
    headquarters: 'Montevideo, Uruguay',
    category: 'Regional Union',
    summary:
      'South America’s leading trade bloc promoting free movement of goods, services, and citizens across the Southern Cone.',
    keyFocus: [
      'Common external tariff & intra-bloc free trade',
      'Agricultural & industrial supply-chain integration',
      'Cross-border residency and educational mobility',
    ],
    color: '#0891b2',
    membersIso3: ['ARG', 'BRA', 'PRY', 'URY', 'BOL'],
  },
  {
    id: 'opec',
    name: 'Organization of the Petroleum Exporting Countries (OPEC)',
    shortName: 'OPEC',
    founded: '1960 (Baghdad)',
    headquarters: 'Vienna, Austria',
    category: 'Economic & Trade',
    summary:
      'An intergovernmental organization of major oil-exporting nations coordinating petroleum production and stabilizing global crude markets.',
    keyFocus: [
      'Production quotas & OPEC+ coordination with non-OPEC producers',
      'Global energy market stability & crude supply management',
      'Energy transition dialogue & investment in refining',
    ],
    color: '#b45309',
    membersIso3: ['DZA', 'COG', 'GNQ', 'GAB', 'IRN', 'IRQ', 'KWT', 'LBY', 'NGA', 'SAU', 'ARE', 'VEN'],
  },
  {
    id: 'oecd',
    name: 'Organisation for Economic Co-operation and Development (OECD)',
    shortName: 'OECD',
    founded: '1961',
    headquarters: 'Paris, France',
    category: 'Economic & Trade',
    summary:
      'A 38-member forum of market-based democracies setting international standards on taxation, education (PISA), governance, and economic policy.',
    keyFocus: [
      'Global Minimum Tax (BEPS Pillar Two) & anti-corruption rules',
      'PISA international education benchmarking & economic outlooks',
      'Development assistance standards (DAC) & AI governance principles',
    ],
    color: '#0369a1',
    membersIso3: [
      'AUS', 'AUT', 'BEL', 'CAN', 'CHL', 'COL', 'CRI', 'CZE', 'DNK', 'EST',
      'FIN', 'FRA', 'DEU', 'GRC', 'HUN', 'ISL', 'IRL', 'ISR', 'ITA', 'JPN',
      'KOR', 'LVA', 'LTU', 'LUX', 'MEX', 'NLD', 'NZL', 'NOR', 'POL', 'PRT',
      'SVK', 'SVN', 'ESP', 'SWE', 'CHE', 'TUR', 'GBR', 'USA',
    ],
  },
  {
    id: 'commonwealth',
    name: 'Commonwealth of Nations',
    shortName: 'Commonwealth',
    founded: '1949 (London Declaration)',
    headquarters: 'London, United Kingdom',
    category: 'Security & Governance',
    summary:
      'A voluntary association of 56 independent states—spanning every continent—committed to democracy, rule of law, and youth & climate cooperation.',
    keyFocus: [
      'CHOGM biennial summits & election observation missions',
      'Small island developing states (SIDS) climate advocacy',
      'Shared legal traditions, education exchanges & Commonwealth Games',
    ],
    color: '#4338ca',
    membersIso3: [
      'ATG', 'AUS', 'BHS', 'BGD', 'BRB', 'BLZ', 'BWA', 'BRN', 'CMR', 'CAN',
      'CYP', 'DMA', 'SWZ', 'FJI', 'GAB', 'GMB', 'GHA', 'GRD', 'GUY', 'IND',
      'JAM', 'KEN', 'KIR', 'LSO', 'MWI', 'MYS', 'MDV', 'MLT', 'MUS', 'MOZ',
      'NAM', 'NRU', 'NZL', 'NGA', 'PAK', 'PNG', 'RWA', 'KNA', 'LCA', 'VCT',
      'WSM', 'SYC', 'SLE', 'SGP', 'SLB', 'ZAF', 'LKA', 'TZA', 'TGO', 'TON',
      'TTO', 'TUV', 'UGA', 'GBR', 'VUT', 'ZMB',
    ],
  },
  {
    id: 'gcc',
    name: 'Gulf Cooperation Council (GCC)',
    shortName: 'GCC',
    founded: '1981',
    headquarters: 'Riyadh, Saudi Arabia',
    category: 'Regional Union',
    summary:
      'A political and economic union of six Arab states bordering the Persian Gulf, advancing a common market, customs union, and joint defense.',
    keyFocus: [
      'GCC Common Market & customs union',
      'Peninsula Shield collective security & regional mediation',
      'Economic diversification, clean energy, and sovereign wealth investment',
    ],
    color: '#0f766e',
    membersIso3: ['BHR', 'KWT', 'OMN', 'QAT', 'SAU', 'ARE'],
  },
  {
    id: 'caricom',
    name: 'Caribbean Community (CARICOM)',
    shortName: 'CARICOM',
    founded: '1973 (Treaty of Chaguaramas)',
    headquarters: 'Georgetown, Guyana',
    category: 'Regional Union',
    summary:
      'A regional integration bloc of 15 Caribbean states and dependencies promoting a single market, disaster resilience, and climate diplomacy.',
    keyFocus: [
      'CARICOM Single Market and Economy (CSME)',
      'Unified Caribbean voice on climate finance & sea-level rise',
      'Regional security, public health (CARPHA), and university integration',
    ],
    color: '#0284c7',
    membersIso3: [
      'ATG', 'BHS', 'BRB', 'BLZ', 'DMA', 'GRD', 'GUY', 'HTI', 'JAM', 'KNA',
      'LCA', 'VCT', 'SUR', 'TTO',
    ],
  },
];

export const STRATEGIC_POINTS: StrategicPoint[] = [
  {
    id: 'hormuz',
    name: 'Strait of Hormuz',
    kind: 'Chokepoint',
    region: 'Persian Gulf / Gulf of Oman',
    coordinates: [56.25, 26.56],
    sovereignty: 'Bordered by Iran (north) and Oman / UAE (south)',
    summary:
      'The world’s single most critical oil transit chokepoint, connecting the Persian Gulf to the Arabian Sea.',
    strategicSignificance:
      'Roughly 20% of global petroleum liquids and a massive share of global LNG (from Qatar) pass through this 33 km-wide strait.',
    wikiTitle: 'Strait_of_Hormuz',
  },
  {
    id: 'malacca',
    name: 'Strait of Malacca',
    kind: 'Chokepoint',
    region: 'Southeast Asia',
    coordinates: [101.2, 2.5],
    sovereignty: 'Bordered by Indonesia, Malaysia, and Singapore',
    summary:
      'A narrow 890 km shipping corridor linking the Indian Ocean (Andaman Sea) to the South China Sea and Pacific Ocean.',
    strategicSignificance:
      'Carries ~25–30% of global seaborne trade and most East Asian energy imports from the Middle East.',
    wikiTitle: 'Strait_of_Malacca',
  },
  {
    id: 'suez',
    name: 'Suez Canal',
    kind: 'Chokepoint',
    region: 'Egypt (Sinai / North Africa)',
    coordinates: [32.55, 30.58],
    sovereignty: 'Sovereign territory of Egypt',
    summary:
      'An artificial sea-level waterway connecting the Mediterranean Sea to the Red Sea without locks.',
    strategicSignificance:
      'Cuts Europe–Asia maritime transit by ~7,000 km compared to rounding Africa’s Cape of Good Hope, handling ~12% of global trade.',
    wikiTitle: 'Suez_Canal',
  },
  {
    id: 'bab-el-mandeb',
    name: 'Bab-el-Mandeb Strait',
    kind: 'Chokepoint',
    region: 'Red Sea / Gulf of Aden',
    coordinates: [43.33, 12.58],
    sovereignty: 'Bordered by Yemen, Djibouti, and Eritrea',
    summary:
      'The 29 km southern gateway to the Red Sea and Suez Canal corridor.',
    strategicSignificance:
      'Any disruption here forces global container and tanker fleets around southern Africa, spiking shipping times and insurance rates.',
    wikiTitle: 'Bab-el-Mandeb',
  },
  {
    id: 'panama',
    name: 'Panama Canal',
    kind: 'Chokepoint',
    region: 'Central America',
    coordinates: [-79.91, 9.08],
    sovereignty: 'Sovereign territory of Panama (since 1999)',
    summary:
      'An 82 km lock-based waterway linking the Atlantic Ocean (Caribbean Sea) and Pacific Ocean across the Isthmus of Panama.',
    strategicSignificance:
      'Saves ~13,000 km around Cape Horn; handles ~5% of global maritime trade and relies on freshwater Gatun Lake.',
    wikiTitle: 'Panama_Canal',
  },
  {
    id: 'bosphorus',
    name: 'Turkish Straits (Bosphorus & Dardanelles)',
    kind: 'Chokepoint',
    region: 'Turkey (Eurasia)',
    coordinates: [29.07, 41.12],
    sovereignty: 'Turkey (governed by 1936 Montreux Convention)',
    summary:
      'Narrow waterways connecting the Black Sea to the Sea of Marmara and the Mediterranean.',
    strategicSignificance:
      'The sole maritime outlet for Black Sea grain and energy exports; Turkey regulates naval warship transit under the Montreux Convention.',
    wikiTitle: 'Bosphorus',
  },
  {
    id: 'gibraltar',
    name: 'Strait of Gibraltar',
    kind: 'Chokepoint',
    region: 'Western Mediterranean',
    coordinates: [-5.6, 35.97],
    sovereignty: 'Bordered by Spain, Morocco, and British Overseas Territory of Gibraltar',
    summary:
      'A 14 km-wide channel separating Europe (Iberian Peninsula) and Africa (Morocco).',
    strategicSignificance:
      'The only natural maritime link between the Atlantic Ocean and the Mediterranean Sea.',
    wikiTitle: 'Strait_of_Gibraltar',
  },
  {
    id: 'taiwan-strait',
    name: 'Taiwan Strait',
    kind: 'Chokepoint',
    region: 'East Asia',
    coordinates: [119.5, 24.3],
    sovereignty: 'Separates mainland China and Taiwan',
    summary:
      'A 180 km-wide waterway connecting the East China Sea and South China Sea.',
    strategicSignificance:
      'Nearly half of the global container fleet transits this corridor annually, alongside critical semiconductor supply chains.',
    wikiTitle: 'Taiwan_Strait',
  },
  {
    id: 'kaliningrad',
    name: 'Kaliningrad Oblast',
    kind: 'Enclave / Exclave',
    region: 'Baltic Sea (Europe)',
    coordinates: [20.5, 54.71],
    sovereignty: 'Russian Exclave between Poland and Lithuania',
    summary:
      'Russia’s westernmost territory on the Baltic Sea, physically separated from mainland Russia by Lithuania, Latvia, and Belarus.',
    strategicSignificance:
      'Hosts Russia’s only year-round ice-free Baltic naval port and sits along the strategic Suwałki Gap.',
    wikiTitle: 'Kaliningrad',
  },
  {
    id: 'ceuta-melilla',
    name: 'Ceuta & Melilla',
    kind: 'Enclave / Exclave',
    region: 'North African Coast',
    coordinates: [-5.31, 35.89],
    sovereignty: 'Spanish Autonomous Cities in North Africa',
    summary:
      'Two Spanish exclaves on the Mediterranean coast of Morocco, forming the EU’s only land borders on the African continent.',
    strategicSignificance:
      'Unique customs status outside the EU VAT area while serving as key Mediterranean port gateways.',
    wikiTitle: 'Ceuta',
  },
  {
    id: 'cabinda',
    name: 'Cabinda Province',
    kind: 'Enclave / Exclave',
    region: 'Central Africa',
    coordinates: [12.2, -5.55],
    sovereignty: 'Angolan Exclave separated by DR Congo',
    summary:
      'An oil-rich exclave of Angola separated from the rest of the country by a narrow 37 km strip of the Democratic Republic of the Congo.',
    strategicSignificance:
      'Produces a substantial share of Angola’s offshore crude oil output.',
    wikiTitle: 'Cabinda_Province',
  },
  {
    id: 'point-roberts',
    name: 'Point Roberts',
    kind: 'Enclave / Exclave',
    region: 'North America (49th Parallel)',
    coordinates: [-123.06, 48.98],
    sovereignty: 'US Pene-exclave accessible by land only via Canada',
    summary:
      'A tiny US peninsula south of Vancouver created when the 49th parallel border cut across the Tsawwassen Peninsula.',
    strategicSignificance:
      'Classic textbook example of how geometric latitude borders create practical enclaves.',
    wikiTitle: 'Point_Roberts,_Washington',
  },
  {
    id: 'lesotho',
    name: 'Lesotho (Enclaved State)',
    kind: 'Enclave / Exclave',
    region: 'Southern Africa',
    coordinates: [28.23, -29.61],
    sovereignty: 'Sovereign Kingdom completely surrounded by South Africa',
    summary:
      'One of only three fully enclaved sovereign states in the world (alongside Vatican City and San Marino), and the largest.',
    strategicSignificance:
      'Economically integrated with South Africa via the Southern African Customs Union (SACU) and Lesotho Highlands Water Project.',
    wikiTitle: 'Lesotho',
  },
  {
    id: 'dover',
    name: 'Strait of Dover (English Channel)',
    kind: 'Chokepoint',
    region: 'Western Europe',
    coordinates: [1.45, 51.05],
    sovereignty: 'Bordered by United Kingdom and France',
    summary:
      'The 33 km narrowest part of the English Channel linking the North Sea and the Atlantic Ocean.',
    strategicSignificance:
      'One of the world’s busiest shipping lanes (~400+ commercial vessels daily), also crossed by the undersea Channel Tunnel.',
    wikiTitle: 'Strait_of_Dover',
  },
  {
    id: 'bering',
    name: 'Bering Strait',
    kind: 'Chokepoint',
    region: 'Arctic / North Pacific',
    coordinates: [-168.97, 65.78],
    sovereignty: 'Separates Russia (Chukotka) and United States (Alaska)',
    summary:
      'An 85 km waterway connecting the Pacific and Arctic Oceans, containing the Diomede Islands just 3.8 km apart.',
    strategicSignificance:
      'Serves as the sole Pacific gateway to the emerging Northern Sea Route as Arctic sea ice retreats.',
    wikiTitle: 'Bering_Strait',
  },
  {
    id: 'baarle',
    name: 'Baarle-Hertog & Baarle-Nassau',
    kind: 'Enclave / Exclave',
    region: 'Low Countries (Europe)',
    coordinates: [4.93, 51.44],
    sovereignty: '22 Belgian exclaves inside the Netherlands (+ Dutch counter-enclaves)',
    summary:
      'The world’s most intricate border town, where international boundary lines run directly through streets, cafés, and houses.',
    strategicSignificance:
      'Simplified for daily life under the EU Schengen Area and Benelux agreements; front door location determines nationality.',
    wikiTitle: 'Baarle-Hertog',
  },
  {
    id: 'nakhchivan',
    name: 'Nakhchivan Autonomous Republic',
    kind: 'Enclave / Exclave',
    region: 'South Caucasus',
    coordinates: [45.41, 39.21],
    sovereignty: 'Azerbaijani Exclave bordered by Armenia, Iran, and Turkey',
    summary:
      'A landlocked exclave of Azerbaijan physically separated from the main country by Armenia.',
    strategicSignificance:
      'Focal point of South Caucasus transit corridor diplomacy linking Azerbaijan, Turkey, and Central Asia.',
    wikiTitle: 'Nakhchivan_Autonomous_Republic',
  },
  {
    id: 'vatican-san-marino',
    name: 'Vatican City & San Marino',
    kind: 'Enclave / Exclave',
    region: 'Italian Peninsula (Europe)',
    coordinates: [12.45, 41.9],
    sovereignty: 'Two sovereign microstates completely enclaved within Italy',
    summary:
      'Vatican City (0.49 km², world’s smallest state) and San Marino (world’s oldest surviving republic) are both entirely surrounded by Italy.',
    strategicSignificance:
      'Demonstrate how microstate sovereignty operates via bilateral customs, Euro monetary agreements, and UN observer/member status.',
    wikiTitle: 'Vatican_City',
  },
];

export const INTERNATIONAL_LAW_TOPICS: InternationalLawTopic[] = [
  {
    id: 'un-charter-6-7',
    title: 'UN Charter: Chapter VI vs. Chapter VII',
    badge: 'Peace & Enforcement',
    category: 'UN Charter',
    summary:
      'The core legal distinction between peaceful diplomatic mediation and binding military or economic enforcement by the UN Security Council.',
    keyPoints: [
      'Chapter VI (Articles 33–38): Pacific Settlement — negotiation, enquiry, mediation, arbitration, and judicial settlement (non-binding recommendations).',
      'Chapter VII (Articles 39–51): Action with Respect to Threats to Peace — binding sanctions (Art. 41), peacekeeping mandates, and authorization of force (Art. 42).',
      'Article 51 preserves the inherent right of individual or collective self-defense until the Security Council acts.',
    ],
    comparison: {
      leftLabel: 'Chapter VI (Diplomatic)',
      leftItems: [
        'Requires consent of disputing parties',
        'Recommendations are non-binding',
        'Uses mediation, fact-finding & ICJ referral',
      ],
      rightLabel: 'Chapter VII (Binding)',
      rightItems: [
        'Triggered by threat/breach of peace',
        'Legally binding on all UN members',
        'Allows asset freezes, embargoes & force',
      ],
    },
  },
  {
    id: 'icj-vs-icc',
    title: 'ICJ vs. ICC (The Two Courts in The Hague)',
    badge: 'International Justice',
    category: 'Courts & Tribunals',
    summary:
      'Both sit in The Hague, Netherlands, but try completely different subjects under different legal mandates.',
    keyPoints: [
      'ICJ (International Court of Justice, 1945) is the principal judicial organ of the UN; only sovereign states can be parties.',
      'ICC (International Criminal Court, 2002, Rome Statute) is independent of the UN and prosecutes individuals for genocide, war crimes, and crimes against humanity.',
      'Not all major powers are Rome Statute parties (e.g., USA, China, Russia, and India are non-members of the ICC).',
    ],
    comparison: {
      leftLabel: 'ICJ (States)',
      leftItems: [
        'Official UN organ (Peace Palace)',
        'Border, maritime & treaty disputes between states',
        '15 judges elected by UNGA & UNSC',
      ],
      rightLabel: 'ICC (Individuals)',
      rightItems: [
        'Independent treaty body (Rome Statute)',
        'Prosecutes individuals for atrocity crimes',
        'Court of last resort (complementarity principle)',
      ],
    },
  },
  {
    id: 'unclos',
    title: 'UNCLOS — Law of the Sea (1982)',
    badge: 'Maritime Zones',
    category: 'Global Treaties',
    summary:
      'Defines maritime sovereignty and resource rights from a country’s coastline outward.',
    keyPoints: [
      'Territorial Sea (0–12 nautical miles): Full sovereignty, subject to innocent passage of foreign ships.',
      'Contiguous Zone (12–24 nm): Customs, fiscal, immigration, and sanitary enforcement.',
      'Exclusive Economic Zone / EEZ (up to 200 nm): Sovereign rights over fishing, offshore oil/gas, and wind energy; freedom of navigation remains for all states.',
    ],
  },
  {
    id: 'vienna-1961',
    title: 'Vienna Convention on Diplomatic Relations (1961)',
    badge: 'Diplomatic Immunity',
    category: 'Global Treaties',
    summary:
      'The foundational treaty protecting embassies, diplomatic pouches, and accredited envoys worldwide.',
    keyPoints: [
      'Inviolability of embassy premises: Host-country authorities cannot enter without ambassadorial consent.',
      'Diplomatic immunity shields accredited diplomats from host-state arrest or prosecution (unless waived by sending state).',
      'Persona non grata (Article 9): A host state may expel any diplomat at any time without having to explain its decision.',
    ],
  },
  {
    id: 'paris-npt',
    title: 'Global Commons: Paris Agreement & NPT',
    badge: 'Climate & Non-Proliferation',
    category: 'Global Treaties',
    summary:
      'Flagship multilateral frameworks governing shared planetary risks: climate change and nuclear weapons.',
    keyPoints: [
      'Paris Agreement (2015): Nationally Determined Contributions (NDCs) aiming to limit global warming well below 2°C (pursuing 1.5°C).',
      'Nuclear Non-Proliferation Treaty / NPT (1968): Three pillars — non-proliferation, disarmament, and peaceful nuclear energy under IAEA safeguards.',
      'Antarctic Treaty (1959): Reserves Antarctica exclusively for peaceful scientific cooperation and bans military bases.',
    ],
  },
];

export const BORDER_SHIFT_CASES: BorderShiftCase[] = [
  {
    id: 'decolonization',
    title: 'Post-WWII Global Decolonization (1945–1975)',
    period: '1945 – 1975',
    region: 'Asia, Africa & Caribbean',
    summary:
      'Over 80 former colonies gained sovereignty, tripling UN membership from 51 founders in 1945 to over 150 by the late 1970s.',
    keyMilestones: [
      '1947–1948: Independence across South & Southeast Asia (India, Pakistan, Sri Lanka, Myanmar, Indonesia)',
      '1960 “Year of Africa”: 17 African nations achieved independence in a single year',
      '1960 UNGA Resolution 1514: Declaration on the Granting of Independence to Colonial Countries and Peoples',
    ],
    outcome:
      'Established the principle of uti possidetis juris (retaining colonial administrative borders at independence to prevent continental border wars).',
  },
  {
    id: 'germany-ussr',
    title: 'End of the Cold War & Map Redrawing (1989–1993)',
    period: '1989 – 1993',
    region: 'Europe & Eurasia',
    summary:
      'The fall of the Berlin Wall and dissolution of the Soviet Union, Yugoslavia, and Czechoslovakia created over 20 sovereign states.',
    keyMilestones: [
      '1990: Peaceful reunification of West & East Germany (Two Plus Four Agreement)',
      '1991: Dissolution of the USSR into 15 independent republics across Eastern Europe, the Caucasus, and Central Asia',
      '1993: Velvet Divorce — peaceful split of Czechoslovakia into Czechia and Slovakia',
    ],
    outcome:
      'Reshaped NATO, EU enlargement, and Eurasian geopolitics into the modern 21st-century state system.',
  },
  {
    id: 'indian-reorg',
    title: 'Constitutional Integration & Federal Reorganization (India)',
    period: '1947 – 2019',
    region: 'South Asia',
    summary:
      'How 565 princely states and colonial provinces were integrated into a 28-state, 8-UT linguistic and federal republic.',
    keyMilestones: [
      '1947–1950: Accession of 565 princely states into the Union of India',
      '1956: States Reorganisation Act redrew internal borders primarily along linguistic lines',
      '2000–2019: Creation of Chhattisgarh, Uttarakhand, Jharkhand (2000), Telangana (2014), and J&K / Ladakh UTs (2019)',
    ],
    outcome:
      'Demonstrates how democratic federalism accommodates linguistic and regional diversity within a single constitutional union.',
  },
  {
    id: 'south-sudan-lba',
    title: '21st-Century Border Resolutions (2011–2015)',
    period: '2011 – 2015',
    region: 'East Africa & South Asia',
    summary:
      'Recent peaceful legal and referendum-based border settlements in the modern era.',
    keyMilestones: [
      '2011: South Sudan became the world’s newest UN member state (193rd) following a 98.8% independence referendum',
      '2015: India–Bangladesh Land Boundary Agreement resolved 162 complex enclaves affecting 50,000+ residents',
    ],
    outcome:
      'Proves that even centuries-old cartographic anomalies and self-determination disputes can be settled through treaties and diplomacy.',
  },
];

export const DIPLOMAT_MCQS: DiplomatMcq[] = [
  {
    id: 'mcq-1',
    topic: 'International Law',
    question: 'Which statement accurately distinguishes the ICJ from the ICC in The Hague?',
    options: [
      'The ICJ tries individual war criminals, while the ICC settles border disputes between states.',
      'The ICJ is a UN organ that hears disputes between sovereign states, while the ICC prosecutes individuals under the Rome Statute.',
      'Both courts are part of the UN Security Council and require a P5 veto to open cases.',
      'Neither court has jurisdiction over maritime or territorial treaties.',
    ],
    correctIndex: 1,
    explanation:
      'The International Court of Justice (ICJ) is the UN’s principal judicial organ for state-to-state disputes, whereas the International Criminal Court (ICC) is an independent treaty body trying individuals for genocide, war crimes, and crimes against humanity.',
  },
  {
    id: 'mcq-2',
    topic: 'Chokepoints & Borders',
    question: 'Which strategic waterway is governed by the 1936 Montreux Convention, allowing Turkey to regulate naval warship transit?',
    options: [
      'Strait of Gibraltar',
      'Bab-el-Mandeb Strait',
      'Turkish Straits (Bosphorus & Dardanelles)',
      'Strait of Malacca',
    ],
    correctIndex: 2,
    explanation:
      'The 1936 Montreux Convention grants Turkey control over the Bosphorus and Dardanelles Straits linking the Black Sea to the Mediterranean, including special rules for warship passage in peacetime and wartime.',
  },
  {
    id: 'mcq-3',
    topic: 'International Law',
    question: 'Under UNCLOS (1982), how far from a coastal state’s baseline does its Exclusive Economic Zone (EEZ) extend?',
    options: ['12 nautical miles', '24 nautical miles', '200 nautical miles', '350 nautical miles'],
    correctIndex: 2,
    explanation:
      'Under UNCLOS, the Territorial Sea extends up to 12 nm, the Contiguous Zone up to 24 nm, and the Exclusive Economic Zone (EEZ) up to 200 nautical miles for sovereign resource rights.',
  },
  {
    id: 'mcq-4',
    topic: 'Blocs & Alliances',
    question: 'Which regional organization joined the G20 as a permanent member in 2023 alongside the European Union?',
    options: ['ASEAN', 'African Union (AU)', 'MERCOSUR', 'Shanghai Cooperation Organisation (SCO)'],
    correctIndex: 1,
    explanation:
      'At the 2023 New Delhi Summit, the 55-nation African Union was admitted as a permanent member of the G20, giving Africa institutional parity with the European Union.',
  },
  {
    id: 'mcq-5',
    topic: 'Chokepoints & Borders',
    question: 'Which of the following is a Russian exclave on the Baltic Sea bordered by Poland and Lithuania?',
    options: ['Cabinda', 'Kaliningrad', 'Nakhchivan', 'Llívia'],
    correctIndex: 1,
    explanation:
      'Kaliningrad Oblast is a Russian exclave on the Baltic Sea separated from mainland Russia by Lithuania, Latvia, and Belarus.',
  },
  {
    id: 'mcq-6',
    topic: 'International Law',
    question: 'Which chapter of the UN Charter empowers the Security Council to impose legally binding sanctions or authorize military force?',
    options: ['Chapter I', 'Chapter IV', 'Chapter VI', 'Chapter VII'],
    correctIndex: 3,
    explanation:
      'Chapter VI covers peaceful diplomatic settlement (non-binding), while Chapter VII empowers the UNSC to take binding enforcement measures including sanctions (Art. 41) and use of force (Art. 42).',
  },
  {
    id: 'mcq-7',
    topic: 'Global History',
    question: 'Which country became the 193rd and newest member state of the United Nations in 2011?',
    options: ['Timor-Leste', 'Montenegro', 'South Sudan', 'Kosovo'],
    correctIndex: 2,
    explanation:
      'South Sudan gained independence on July 9, 2011, and was admitted as the 193rd member state of the United Nations.',
  },
  {
    id: 'mcq-8',
    topic: 'Blocs & Alliances',
    question: 'Which four countries form the Quadrilateral Security Dialogue (QUAD)?',
    options: [
      'USA, UK, Australia, Canada',
      'Australia, India, Japan, USA',
      'Brazil, Russia, India, China',
      'France, Germany, Italy, Japan',
    ],
    correctIndex: 1,
    explanation:
      'The QUAD brings together Australia, India, Japan, and the United States to support a free, open, and rules-based Indo-Pacific.',
  },
  {
    id: 'mcq-9',
    topic: 'International Law',
    question: 'What does Article 9 of the 1961 Vienna Convention on Diplomatic Relations allow a host country to do?',
    options: [
      'Search an embassy’s diplomatic pouch for customs duties',
      'Declare any foreign diplomat "persona non grata" without explaining the reason',
      'Arrest an accredited ambassador for traffic violations',
      'Close a foreign embassy permanently without notice',
    ],
    correctIndex: 1,
    explanation:
      'Under Article 9 of the Vienna Convention (1961), a receiving state may declare any member of a diplomatic mission persona non grata at any time without having to explain its decision.',
  },
  {
    id: 'mcq-10',
    topic: 'Chokepoints & Borders',
    question: 'Roughly 20% of global petroleum liquids transit through which narrow 33 km-wide maritime chokepoint?',
    options: ['Strait of Malacca', 'Strait of Hormuz', 'Strait of Dover', 'Bering Strait'],
    correctIndex: 1,
    explanation:
      'The Strait of Hormuz, bordered by Iran to the north and Oman/UAE to the south, is the world’s most critical oil and LNG transit chokepoint.',
  },
  {
    id: 'mcq-11',
    topic: 'Chokepoints & Borders',
    question: 'Which two Spanish autonomous cities on the Mediterranean coast of Morocco form the EU’s only land borders in Africa?',
    options: [
      'Gibraltar & Tangier',
      'Ceuta & Melilla',
      'Las Palmas & Santa Cruz',
      'Lampedusa & Pantelleria',
    ],
    correctIndex: 1,
    explanation:
      'Ceuta and Melilla are Spanish exclaves on the North African coast, forming the European Union’s only land borders on the African continent.',
  },
  {
    id: 'mcq-12',
    topic: 'Global History',
    question: 'Why is 1960 widely known as the "Year of Africa" in diplomatic history?',
    options: [
      'The African Union (AU) was founded in Addis Ababa',
      '17 African nations achieved independence in a single year',
      'The AfCFTA continental free trade agreement entered into force',
      'The Suez Canal was first opened to international shipping',
    ],
    correctIndex: 1,
    explanation:
      'In 1960, 17 African territories gained independence—mostly from France and the UK—dramatically expanding UN membership.',
  },
  {
    id: 'mcq-13',
    topic: 'International Law',
    question: 'Which 1959 treaty reserves an entire continent exclusively for peaceful scientific cooperation and bans military bases?',
    options: ['Outer Space Treaty', 'Antarctic Treaty', 'Svalbard Treaty', 'Treaty of Tlatelolco'],
    correctIndex: 1,
    explanation:
      'Signed in 1959, the Antarctic Treaty sets aside Antarctica as a scientific preserve, establishes freedom of scientific investigation, and bans military activity.',
  },
  {
    id: 'mcq-14',
    topic: 'Blocs & Alliances',
    question: 'Which NATO article states that an armed attack against one member shall be considered an attack against all members?',
    options: ['Article 2', 'Article 4', 'Article 5', 'Article 10'],
    correctIndex: 2,
    explanation:
      'Article 5 of the North Atlantic Treaty (1949) enshrines collective defense—invoked only once in NATO’s history, following the 9/11 attacks in 2001.',
  },
  {
    id: 'mcq-15',
    topic: 'Chokepoints & Borders',
    question: 'Which sovereign state is completely enclaved (landlocked inside) a single country, South Africa?',
    options: ['Eswatini', 'Lesotho', 'Botswana', 'Burundi'],
    correctIndex: 1,
    explanation:
      'Lesotho is the largest of only three fully enclaved sovereign states in the world (alongside Vatican City and San Marino).',
  },
  {
    id: 'mcq-16',
    topic: 'Global History',
    question: 'What was the "Velvet Divorce" of January 1, 1993?',
    options: [
      'The reunification of East and West Germany',
      'The peaceful dissolution of Czechoslovakia into Czechia and Slovakia',
      'The withdrawal of the UK from the European Union',
      'The separation of Singapore from Malaysia',
    ],
    correctIndex: 1,
    explanation:
      'Czechoslovakia peacefully split into two independent republics—the Czech Republic (Czechia) and Slovakia—on January 1, 1993.',
  },
  {
    id: 'mcq-17',
    topic: 'Blocs & Alliances',
    question: 'Where is the headquarters of the Association of Southeast Asian Nations (ASEAN) located?',
    options: ['Singapore', 'Bangkok, Thailand', 'Jakarta, Indonesia', 'Kuala Lumpur, Malaysia'],
    correctIndex: 2,
    explanation:
      'Founded in 1967 via the Bangkok Declaration, ASEAN’s permanent Secretariat is headquartered in Jakarta, Indonesia.',
  },
  {
    id: 'mcq-18',
    topic: 'International Law',
    question: 'What are the three pillars of the 1968 Nuclear Non-Proliferation Treaty (NPT)?',
    options: [
      'Deterrence, sanctions, and regional alliances',
      'Non-proliferation, disarmament, and peaceful use of nuclear energy',
      'Maritime security, space law, and cyber defense',
      'Trade liberalization, tariff reduction, and currency stability',
    ],
    correctIndex: 1,
    explanation:
      'The NPT rests on three mutually reinforcing pillars: preventing the spread of nuclear weapons, pursuing disarmament, and promoting peaceful nuclear energy under IAEA safeguards.',
  },
  {
    id: 'mcq-19',
    topic: 'Chokepoints & Borders',
    question: 'Which artificial waterway connects the Mediterranean Sea to the Red Sea without locks, cutting Europe–Asia transit by ~7,000 km?',
    options: ['Kiel Canal', 'Panama Canal', 'Suez Canal', 'Corinth Canal'],
    correctIndex: 2,
    explanation:
      'Opened in 1869, Egypt’s Suez Canal is a sea-level waterway linking the Mediterranean and Red Seas, carrying roughly 12% of global trade.',
  },
  {
    id: 'mcq-20',
    topic: 'Blocs & Alliances',
    question: 'Which institution was established by BRICS countries in Shanghai to finance infrastructure and sustainable development?',
    options: [
      'Asian Infrastructure Investment Bank (AIIB)',
      'New Development Bank (NDB)',
      'European Investment Bank (EIB)',
      'African Development Bank (AfDB)',
    ],
    correctIndex: 1,
    explanation:
      'The New Development Bank (NDB), headquartered in Shanghai, China, was created by the BRICS nations in 2014–2015 to mobilize resources for infrastructure and sustainable development.',
  },
  {
    id: 'mcq-21',
    topic: 'Global History',
    question: 'Which 2015 bilateral agreement peacefully resolved 162 complex enclaves between two South Asian neighbors?',
    options: [
      'Simla Agreement',
      'India–Bangladesh Land Boundary Agreement',
      'Indus Waters Treaty',
      'Tashkent Declaration',
    ],
    correctIndex: 1,
    explanation:
      'The 2015 India–Bangladesh Land Boundary Agreement exchanged 111 Indian enclaves in Bangladesh and 51 Bangladeshi enclaves in India, ending a centuries-old cartographic anomaly.',
  },
  {
    id: 'mcq-22',
    topic: 'Chokepoints & Borders',
    question: 'Why is the US community of Point Roberts (Washington) only reachable by land through Canada?',
    options: [
      'It was leased to Canada under a 99-year treaty',
      'The 49th parallel border cut across the tip of the Tsawwassen Peninsula',
      'It is an island in the St. Lawrence River',
      'It was exchanged during the Alaska Boundary Dispute',
    ],
    correctIndex: 1,
    explanation:
      'When the 1846 Oregon Treaty set the US–Canada border along the 49th parallel, it left the southern tip of the Tsawwassen Peninsula as a US pene-exclave.',
  },
  {
    id: 'mcq-23',
    topic: 'International Law',
    question: 'Which 2015 global climate accord requires countries to submit Nationally Determined Contributions (NDCs)?',
    options: ['Kyoto Protocol', 'Montreal Protocol', 'Paris Agreement', 'Basel Convention'],
    correctIndex: 2,
    explanation:
      'Under the 2015 Paris Agreement, nearly every nation submits and updates Nationally Determined Contributions (NDCs) to limit global warming well below 2°C.',
  },
  {
    id: 'mcq-24',
    topic: 'Blocs & Alliances',
    question: 'Which of these countries is a member of the Group of Seven (G7)?',
    options: ['Spain', 'Japan', 'Brazil', 'Australia'],
    correctIndex: 1,
    explanation:
      'The G7 comprises Canada, France, Germany, Italy, Japan, the United Kingdom, and the United States (with the EU participating as a non-enumerated member).',
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffleMcqOptions(q: DiplomatMcq): DiplomatMcq {
  const indexed = q.options.map((opt, idx) => ({ opt, isCorrect: idx === q.correctIndex }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    options: shuffled.map((item) => item.opt),
    correctIndex: shuffled.findIndex((item) => item.isCorrect),
  };
}

function buildDynamicMcqs(): DiplomatMcq[] {
  const dynamic: DiplomatMcq[] = [];

  // Dynamic headquarters questions from GLOBAL_BLOCS
  const hqBlocs = GLOBAL_BLOCS.filter((b) => b.headquarters.includes(','));
  const allHqs = hqBlocs.map((b) => b.headquarters);
  hqBlocs.forEach((b, idx) => {
    const distractors = shuffleArray(allHqs.filter((hq) => hq !== b.headquarters)).slice(0, 3);
    if (distractors.length === 3) {
      dynamic.push({
        id: `dyn-hq-${b.id}-${idx}`,
        topic: 'Blocs & Alliances',
        question: `Where is the headquarters of ${b.name}?`,
        options: [b.headquarters, ...distractors],
        correctIndex: 0,
        explanation: `${b.name} (${b.shortName}), founded in ${b.founded}, is headquartered in ${b.headquarters}.`,
      });
    }
  });

  // Dynamic region/type questions from STRATEGIC_POINTS
  const regions = Array.from(new Set(STRATEGIC_POINTS.map((p) => p.region)));
  STRATEGIC_POINTS.forEach((pt, idx) => {
    const distractors = shuffleArray(regions.filter((r) => r !== pt.region)).slice(0, 3);
    if (distractors.length === 3) {
      dynamic.push({
        id: `dyn-pt-${pt.id}-${idx}`,
        topic: 'Chokepoints & Borders',
        question: `In which region is the ${pt.kind.toLowerCase()} "${pt.name}" located?`,
        options: [pt.region, ...distractors],
        correctIndex: 0,
        explanation: `${pt.name} is a strategic ${pt.kind.toLowerCase()} in ${pt.region}. ${pt.strategicSignificance}`,
      });
    }
  });

  return dynamic;
}

export function generateDiplomatDrillSet(
  count = 8,
  topicFilter: 'All' | DiplomatMcq['topic'] = 'All'
): DiplomatMcq[] {
  const pool = [...DIPLOMAT_MCQS, ...buildDynamicMcqs()].filter(
    (q) => topicFilter === 'All' || q.topic === topicFilter
  );
  return shuffleArray(pool).slice(0, Math.min(count, pool.length)).map(shuffleMcqOptions);
}

export const POLICY_BRIEFS: PolicyBrief[] = [
  {
    id: 'brief-unsc',
    title: 'UN Security Council Reform & Multipolarity',
    theme: 'Global Governance',
    summary:
      'Why 1945-era permanent seats face calls for expansion from Africa, Latin America, and Asia (G4 & L.69 proposals).',
    pillars: [
      'Under-representation: Africa and Latin America currently have zero permanent veto seats.',
      'G4 Proposal: Brazil, Germany, India, and Japan seek permanent membership alongside African seats.',
      'Veto Accountability: UNGA “Veto Initiative” (2022) requires any P5 veto to be explained before the General Assembly.',
    ],
  },
  {
    id: 'brief-maritime',
    title: 'Maritime Chokepoint Resilience & Supply Chains',
    theme: 'Economic Security',
    summary:
      'Why over 80% of global merchandise trade moves by sea and how narrow straits shape inflation and energy security.',
    pillars: [
      'Red Sea / Suez disruptions divert vessels around the Cape of Good Hope (+10–14 days).',
      'Panama Canal drought restrictions highlight climate risk to critical maritime infrastructure.',
      'Multilateral naval patrols and UNCLOS freedom of navigation keep sea lanes open.',
    ],
  },
  {
    id: 'brief-climate',
    title: 'Climate Diplomacy & Loss-and-Damage Finance',
    theme: 'Global Commons',
    summary:
      'Balancing historical emissions responsibility with clean-energy transition financing for developing nations.',
    pillars: [
      'Common But Differentiated Responsibilities (CBDR-RC) principle.',
      'Loss & Damage Fund operationalized at COP28/COP29 for climate-vulnerable island and coastal states.',
      'Carbon border adjustments (e.g., EU CBAM) reshaping global industrial trade rules.',
    ],
  },
];
