export interface AdminDivision {
  name: string;
  capital: string;
  type?: 'State' | 'Union Territory' | 'Province' | 'Territory' | 'Region' | 'Prefecture';
  coordinates?: [number, number]; // [lng, lat] of the state/UT capital
  famousPlace?: string;
  landmarkEmoji?: string;
}

export interface SymbolItem {
  name: string;
  image?: string;
  emoji: string;
}

export interface NationalSymbols {
  bird: SymbolItem;
  animal: SymbolItem;
  food: SymbolItem;
  flower: SymbolItem;
  emblem: SymbolItem;
  song: { title: string; note: string; emoji: string };
  dressing: SymbolItem;
}

export interface NavigatorProfile {
  independenceDate: string;
  formerRule: string;
  independenceSummary: string;
  adminDivisionsTitle: string;
  adminDivisions: AdminDivision[];
  languages: string[];
  currency: string;
  unJoinedYear: number;
  globalRulesNote: string;
  symbols: NationalSymbols;
}

export interface CountrySocialProfile {
  iso3: string;
  name: string;
  capital: string;
  coordinates: [number, number]; // [lng, lat] for capital pin & map focus
  bounds?: [[number, number], [number, number]]; // [[west, south], [east, north]]
  continent: string;
  flagCode: string;
  population?: string;
  area?: string;
  gdp?: string;
  timezones: string[];
  utcOffset: string;
  standardMeridian?: string;
  navigator: NavigatorProfile;
}
