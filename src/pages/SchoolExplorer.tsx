import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Layers, Clock, MapPin, Tag, Info, X, Building2 } from 'lucide-react';
import { SchoolNav } from '../components/SchoolNav';
import { PoliticalMap } from '../components/PoliticalMap';
import { CountryDrawer } from '../components/CountryDrawer';
import { SOVEREIGN_COUNTRIES } from '../data/countries';
import { AdminDivision, CountrySocialProfile } from '../types/atlas';

export function SchoolExplorer() {
  const [searchParams] = useSearchParams();
  const [selectedCountry, setSelectedCountry] = useState<CountrySocialProfile | null>(() => {
    const paramIso = searchParams.get('country')?.toUpperCase();
    return paramIso ? SOVEREIGN_COUNTRIES.find((c) => c.iso3 === paramIso) ?? null : null;
  });
  const [selectedState, setSelectedState] = useState<AdminDivision | null>(null);
  const [divisionTab, setDivisionTab] = useState<'states' | 'uts'>('states');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => Boolean(searchParams.get('country')));

  useEffect(() => {
    const paramIso = searchParams.get('country')?.toUpperCase();
    if (paramIso) {
      const match = SOVEREIGN_COUNTRIES.find((c) => c.iso3 === paramIso);
      if (match) {
        setSelectedCountry(match);
        setSelectedState(null);
        setIsSidebarOpen(true);
      }
    }
  }, [searchParams]);
  const [unseededNotice, setUnseededNotice] = useState<{ name: string; iso3: string } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCapitals, setShowCapitals] = useState(false);
  const [showUtcBands, setShowUtcBands] = useState(false);
  const [showLabels, setShowLabels] = useState(true);
  const leftScrollRef = useRef<HTMLDivElement | null>(null);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SOVEREIGN_COUNTRIES;
    return SOVEREIGN_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const { statesList, utsList } = useMemo(() => {
    if (!selectedCountry) return { statesList: [], utsList: [] };
    const divs = selectedCountry.navigator.adminDivisions;
    const uts = divs.filter((d) => d.type === 'Union Territory' || d.type === 'Territory');
    const states = divs.filter((d) => d.type !== 'Union Territory' && d.type !== 'Territory');
    return { statesList: states, utsList: uts };
  }, [selectedCountry]);

  const activeDivisions = divisionTab === 'uts' && utsList.length > 0 ? utsList : statesList;

  const handleSelectCountry = (country: CountrySocialProfile) => {
    setUnseededNotice(null);
    setSelectedCountry(country);
    setSelectedState(null);
    setDivisionTab('states');
    setIsSidebarOpen(true);
    leftScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeselectCountry = () => {
    leftScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    setSelectedState(null);
    setSelectedCountry(null);
    setIsSidebarOpen(false);
  };

  const handleSelectState = (div: AdminDivision) => {
    setSelectedState(div);
    leftScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUnseeded = (name: string, iso3: string) => {
    setSelectedCountry(null);
    setSelectedState(null);
    setUnseededNotice({ name, iso3 });
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-slate-100 dark:bg-slate-950 transition-colors">
      <SchoolNav />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Side: 3D Globe on load; Isolated 2D Country Map + Separate States/UTs Tabs when selected */}
        <div
          ref={leftScrollRef}
          className={`flex-1 relative min-w-0 bg-slate-50 dark:bg-slate-950 ${
            selectedCountry ? 'overflow-y-auto' : 'overflow-hidden'
          }`}
        >
          {/* Top-Right Cross Mark (X) on Left Space to Deselect Country & Return to Globe */}
          {selectedCountry && (
            <button
              type="button"
              onClick={handleDeselectCountry}
              className="fixed top-[4.25rem] right-[420px] z-30 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-lg hidden sm:flex items-center justify-center text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all"
              title="Close & Return to 3D Globe"
              aria-label="Deselect country and return to globe"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          {selectedCountry && (
            <button
              type="button"
              onClick={handleDeselectCountry}
              className="absolute top-3 right-3 z-30 w-10 h-10 rounded-full bg-white border border-slate-200 shadow-lg sm:hidden flex items-center justify-center text-slate-600 hover:text-rose-600"
              title="Close & Return to 3D Globe"
              aria-label="Deselect country and return to globe"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          {/* Interactive Political Map (3D Globe or Isolated 2D Country with Dotted States) */}
          <div className={selectedCountry ? 'h-[62vh] min-h-[380px] w-full relative' : 'h-full w-full relative'}>
            <PoliticalMap
              countries={filteredCountries}
              selectedCountry={selectedCountry}
              selectedState={selectedState}
              onSelectCountry={handleSelectCountry}
              onSelectUnseededCountry={handleSelectUnseeded}
              showCapitals={showCapitals}
              showUtcBands={showUtcBands}
              showLabels={showLabels}
            />

            {/* Floating Search & Layer Controls (shown on Globe view to keep 2D Country view clean) */}
            {!selectedCountry && (
              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 w-72 pointer-events-none">
                <div className="pointer-events-auto bg-white/95 backdrop-blur rounded-xl shadow-md border border-slate-200 px-2.5 py-1.5 flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search country, capital, ISO3..."
                    className="w-full text-xs sm:text-sm bg-transparent focus:outline-none text-slate-800 placeholder:text-slate-400"
                  />
                </div>

                {searchQuery.trim() && filteredCountries.length > 0 && (
                  <div className="pointer-events-auto bg-white/95 backdrop-blur rounded-xl shadow-lg border border-slate-200 max-h-44 overflow-y-auto divide-y divide-slate-100">
                    {filteredCountries.map((c) => (
                      <button
                        key={c.iso3}
                        onClick={() => {
                          handleSelectCountry(c);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-emerald-50 flex items-center justify-between"
                      >
                        <span className="font-semibold text-slate-800">{c.name}</span>
                        <span className="text-slate-500">{c.capital}</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="pointer-events-auto bg-white/95 backdrop-blur rounded-xl shadow-md border border-slate-200 p-2 flex flex-wrap items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-slate-400 mr-0.5" />
                  <button
                    onClick={() => setShowCapitals((v) => !v)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border ${
                      showCapitals
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    <MapPin className="w-3 h-3" /> Pins
                  </button>
                  <button
                    onClick={() => setShowLabels((v) => !v)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border ${
                      showLabels
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    <Tag className="w-3 h-3" /> Names
                  </button>
                  <button
                    onClick={() => setShowUtcBands((v) => !v)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 border ${
                      showUtcBands
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    <Clock className="w-3 h-3" /> UTC
                  </button>
                </div>
              </div>
            )}

            {unseededNotice && !selectedCountry && (
              <div className="absolute bottom-8 left-3 z-10 bg-white/95 backdrop-blur rounded-xl shadow-lg border border-slate-200 px-3.5 py-2.5 flex items-center gap-2.5 text-xs">
                <Info className="w-4 h-4 text-emerald-600 shrink-0" />
                <div>
                  <span className="font-bold text-slate-900">{unseededNotice.name}</span>{' '}
                  <span className="text-slate-500">({unseededNotice.iso3})</span> — full social
                  profile coming in the 195-country expansion.
                </div>
                <button
                  onClick={() => setUnseededNotice(null)}
                  className="text-slate-400 hover:text-slate-700 font-bold ml-1"
                >
                  ×
                </button>
              </div>
            )}
          </div>

          {/* Separated States & Union Territories Tabs underneath the 2D Country Map */}
          {selectedCountry && (
            <section className="p-5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
              <div className="max-w-4xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    {selectedCountry.name} — Administrative Divisions
                  </h2>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setDivisionTab('states')}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors border ${
                        divisionTab === 'states'
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      States ({statesList.length})
                    </button>
                    {utsList.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDivisionTab('uts')}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors border ${
                          divisionTab === 'uts'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        Union Territories ({utsList.length})
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeDivisions.map((div) => {
                    const isPicked = selectedState?.name === div.name;
                    return (
                      <button
                        key={div.name}
                        type="button"
                        onClick={() => handleSelectState(div)}
                        className={`text-left p-3.5 rounded-xl border transition-all flex flex-col justify-between gap-2.5 min-w-0 ${
                          isPicked
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-600 ring-2 ring-emerald-200 dark:ring-emerald-800'
                            : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 hover:border-emerald-300 dark:hover:border-emerald-500 hover:bg-white dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-start gap-1.5 leading-snug">
                            {div.landmarkEmoji && (
                              <span className="shrink-0 mt-0.5">{div.landmarkEmoji}</span>
                            )}
                            <span className="break-words">{div.name}</span>
                          </div>
                          {div.famousPlace && (
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                              {div.famousPlace}
                            </div>
                          )}
                        </div>
                        {div.capital ? (
                          <div className="pt-2 border-t border-slate-200/70 dark:border-slate-700/70 flex items-baseline justify-between gap-2 text-xs">
                            <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 shrink-0">
                              Capital
                            </span>
                            <span className="font-semibold text-emerald-700 dark:text-emerald-400 text-right break-words">
                              {div.capital}
                            </span>
                          </div>
                        ) : (
                          div.type && (
                            <div className="pt-1.5 text-[10px] uppercase tracking-wider font-semibold text-slate-400">
                              {div.type}
                            </div>
                          )
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </div>

        {/* Right Sidebar: Selected Country Details (3 clean tabs) */}
        <CountryDrawer
          countries={filteredCountries}
          country={selectedCountry}
          isOpen={isSidebarOpen}
          onToggleOpen={() => setIsSidebarOpen((o) => !o)}
          onSelectCountry={handleSelectCountry}
          onShowDirectory={() => {
            setSelectedState(null);
            setSelectedCountry(null);
          }}
        />
      </div>
    </div>
  );
}
