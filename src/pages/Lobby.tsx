import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Compass, GraduationCap, Sparkles, ArrowRight, Search, X } from 'lucide-react';
import { SOVEREIGN_COUNTRIES } from '../data/countries';
import { preloadPrimaryGeoJson } from '../utils/geojsonCache';

export function Lobby() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  // Warm route chunks and primary GeoJSONs (including JSON parse) in memory for instant Navigator load
  useEffect(() => {
    const timer = window.setTimeout(() => {
      import('./SchoolExplorer').catch(() => {});
      import('./KidsExplorer').catch(() => {});
      import('./DiplomatMode').catch(() => {});
      preloadPrimaryGeoJson();
    }, 100);
    return () => window.clearTimeout(timer);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SOVEREIGN_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.continent.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [searchQuery]);
  return (
    <div
      className="relative min-h-screen overflow-hidden text-white flex flex-col"
      style={{
        backgroundColor: '#030712',
        backgroundImage:
          'radial-gradient(1.5px 1.5px at 24px 36px, #ffffff, transparent), radial-gradient(1px 1px at 110px 150px, #e2e8f0, transparent), radial-gradient(1.5px 1.5px at 210px 80px, #fde68a, transparent), radial-gradient(1px 1px at 310px 200px, #ffffff, transparent), radial-gradient(1.5px 1.5px at 410px 60px, #bae6fd, transparent), radial-gradient(1px 1px at 490px 170px, #a7f3d0, transparent)',
        backgroundSize: '520px 260px',
      }}
    >
      {/* Subtle Cosmic Nebula Glows */}
      <div
        className="pointer-events-none absolute -top-40 -left-32 w-[460px] h-[460px] rounded-full bg-amber-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-32 w-[480px] h-[480px] rounded-full bg-sky-500/15 blur-3xl"
        aria-hidden="true"
      />

      <header className="relative z-10 px-6 py-5 flex items-center justify-between max-w-6xl mx-auto w-full border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-sky-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white leading-tight tracking-tight">
              Social &amp; Political World Atlas
            </h1>
            <p className="text-xs text-slate-400">
              Borders, Capitals, Independence, Time Zones &amp; Global Rules — Zero Physical Terrain
            </p>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-6xl mx-auto w-full px-6 py-10 flex flex-col justify-center">
        <div className="max-w-3xl mb-8">
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            Choose Your{' '}
            <span className="bg-gradient-to-r from-amber-300 via-emerald-300 to-sky-300 bg-clip-text text-transparent">
              Learning Door
            </span>
          </h2>
          <p className="text-slate-300 mt-3 text-base leading-relaxed">
            Explore 195 sovereign countries, global alliances, maritime chokepoints,
            international law, live time zones, and printable A4 study sheets.
          </p>

          {/* Cosmic Quick Stats Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-amber-300">
              🌍 195 Sovereign Countries
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-emerald-300">
              🧭 7 Continents &amp; 5 Oceans
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-sky-300">
              🪐 3D Solar System
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-900/80 border border-slate-700/80 text-slate-200">
              🖨️ A4 Printable Sheets
            </span>
          </div>

          {/* Quick Country Search Bar */}
          <div className="relative mt-5 max-w-xl">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quick search any country, capital, or continent (e.g. India, Tokyo, Europe)..."
              className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-900/85 border border-slate-700/80 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/20 backdrop-blur-md"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {searchQuery.trim() && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md overflow-hidden z-30">
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-slate-800">
                    {searchResults.map((c) => (
                      <div
                        key={c.iso3}
                        className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-800/70 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={`https://flagcdn.com/w80/${c.flagCode.toLowerCase()}.png`}
                            alt=""
                            className="w-7 h-5 object-cover rounded border border-slate-700 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">{c.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">
                              {c.continent} • Capital: {c.capital}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => navigate(`/kids?country=${c.iso3}`)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40 hover:bg-amber-500/30"
                          >
                            Explorer
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/school?country=${c.iso3}`)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 hover:bg-emerald-500/30"
                          >
                            Navigator
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-3 text-xs text-slate-400">
                    No matching countries found for &ldquo;{searchQuery}&rdquo;.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* 1st Door: /kids — Explorer Mode (Amber) */}
          <Link
            to="/kids"
            className="group relative bg-slate-900/75 backdrop-blur-md rounded-2xl p-6 border border-amber-400/50 hover:border-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.12)] hover:shadow-[0_0_40px_rgba(245,158,11,0.28)] hover:-translate-y-1 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(251,191,36,0.45)]">
                  <Sparkles className="w-6 h-6" />
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Explorer Mode</h3>
              <p className="text-xs font-semibold text-amber-300 mt-0.5">
                KG – Class 3 (Ages 4–8)
              </p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                3D Solar System, tap-and-listen 7 continents &amp; 5 oceans, Earth day/night orbit,
                flags, and 1-click printable A4 coloring sheets.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-bold text-amber-300 group-hover:gap-3 transition-all">
              Enter Explorer Mode <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          {/* 2nd Door: /school — Navigator Mode (Emerald) */}
          <Link
            to="/school"
            className="group relative bg-slate-900/75 backdrop-blur-md rounded-2xl p-6 border border-emerald-400/50 hover:border-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.12)] hover:shadow-[0_0_40px_rgba(16,185,129,0.28)] hover:-translate-y-1 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.45)]">
                  <Compass className="w-6 h-6" />
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Navigator Mode</h3>
              <p className="text-xs font-semibold text-emerald-300 mt-0.5">
                Class 4 – Class 8 (Ages 9–14)
              </p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                Interactive political map, 28 Indian States &amp; 8 UTs, independence stories, live
                time-zone clocks, multiplayer quiz, A4 flashcard studio &amp; UN Hub.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-bold text-emerald-300 group-hover:gap-3 transition-all">
              Enter Navigator Mode <ArrowRight className="w-4 h-4" />
            </div>
          </Link>

          {/* 3rd Door: /diplomat — Diplomat Mode (Sky Blue) */}
          <Link
            to="/diplomat"
            className="group relative bg-slate-900/75 backdrop-blur-md rounded-2xl p-6 border border-sky-400/50 hover:border-sky-400 shadow-[0_0_30px_rgba(56,189,248,0.12)] hover:shadow-[0_0_40px_rgba(56,189,248,0.28)] hover:-translate-y-1 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 text-slate-950 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.45)]">
                  <GraduationCap className="w-6 h-6" />
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">Diplomat Mode</h3>
              <p className="text-xs font-semibold text-sky-300 mt-0.5">
                Global Affairs, Model UN &amp; Civil Services (Ages 14+)
              </p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                Global alliances (G20, NATO, EU, BRICS+, ASEAN, AU, QUAD), maritime chokepoints &amp;
                enclaves, UN Charter &amp; ICJ/ICC law, border shifts, and diplomacy drills.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 text-sm font-bold text-sky-300 group-hover:gap-3 transition-all">
              Enter Diplomat Mode <ArrowRight className="w-4 h-4" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
