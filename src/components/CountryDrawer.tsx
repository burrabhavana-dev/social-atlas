import { useEffect, useState } from 'react';
import {
  History,
  Clock,
  Landmark,
  Music,
  ChevronLeft,
  ArrowLeft,
  Globe2,
  ChevronRight,
  X,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { CountrySocialProfile } from '../types/atlas';
import { formatLiveDate, formatLiveTime } from '../utils/time';

interface CountryDrawerProps {
  countries: CountrySocialProfile[];
  country: CountrySocialProfile | null;
  isOpen: boolean;
  onToggleOpen: () => void;
  onSelectCountry: (country: CountrySocialProfile) => void;
  onShowDirectory: () => void;
}

type DrawerTab = 'symbols' | 'history' | 'time_un';

interface LightboxData {
  label: string;
  name: string;
  image?: string;
  emoji: string;
}

function parseUtcOffsetMinutes(utcOffset: string): number | null {
  const m = utcOffset.match(/UTC\s*([+-])\s*(\d{1,2})(?::(\d{2}))?/i);
  if (!m) return null;
  const sign = m[1] === '-' ? -1 : 1;
  const hrs = Number(m[2]);
  const mins = Number(m[3] ?? '0');
  return sign * (hrs * 60 + mins);
}

function formatClockForOffset(offsetMinutes: number): { time: string; date: string } {
  const now = new Date(Date.now() + offsetMinutes * 60_000);
  const hh = String(now.getUTCHours()).padStart(2, '0');
  const mm = String(now.getUTCMinutes()).padStart(2, '0');
  const ss = String(now.getUTCSeconds()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return {
    time: `${hh}:${mm}:${ss}`,
    date: `${months[now.getUTCMonth()]} ${now.getUTCDate()}`,
  };
}

function SymbolCard({
  label,
  name,
  image,
  emoji,
  isEmblem,
  onZoom,
}: {
  label: string;
  name: string;
  image?: string;
  emoji: string;
  isEmblem?: boolean;
  onZoom: (item: LightboxData) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onZoom({ label, name, image: imgError ? undefined : image, emoji })}
      className="group text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/90 overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-400 dark:hover:border-emerald-500 transition-all flex flex-col"
    >
      <div className="px-2.5 pt-2 pb-1 flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          {label}
        </span>
        <Maximize2 className="w-3 h-3 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
      </div>

      <div className="mx-2.5 h-28 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-700/60 flex items-center justify-center overflow-hidden">
        {image && !imgError ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full ${isEmblem ? 'object-contain p-2 bg-white' : 'object-cover'}`}
          />
        ) : (
          <span className="text-5xl" role="img" aria-label={label}>
            {emoji}
          </span>
        )}
      </div>

      <div className="px-2.5 py-2 text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug">
        {name}
      </div>
    </button>
  );
}

export function CountryDrawer({
  countries,
  country,
  isOpen,
  onToggleOpen,
  onSelectCountry,
  onShowDirectory,
}: CountryDrawerProps) {
  const [activeTab, setActiveTab] = useState<DrawerTab>('symbols');
  const [selectedContinent, setSelectedContinent] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxData | null>(null);
  const [compareIso, setCompareIso] = useState<string>('USA');
  const [, setTick] = useState(0);

  const continents = Array.from(
    countries.reduce((acc, c) => {
      const parts = c.continent.split('/').map((s) => s.trim());
      parts.forEach((p) => {
        acc.set(p, (acc.get(p) ?? 0) + 1);
      });
      return acc;
    }, new Map<string, number>())
  ).sort(([a], [b]) => a.localeCompare(b));

  const continentCountries =
    selectedContinent === '__ALL__'
      ? countries
      : selectedContinent
      ? countries.filter((c) =>
          c.continent
            .split('/')
            .map((s) => s.trim())
            .includes(selectedContinent)
        )
      : [];

  useEffect(() => {
    if (!country || !isOpen) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [country, isOpen]);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={onToggleOpen}
          className="absolute top-3 right-3 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur border border-slate-200 dark:border-slate-700 shadow-lg rounded-xl px-3 py-2 flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-all"
          title="Open Countries"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Countries</span>
        </button>
      )}

      <aside
        className={`bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col h-full z-30 shrink-0 transition-all duration-400 ease-out overflow-hidden ${
          isOpen ? 'w-full sm:w-[400px] opacity-100' : 'w-0 opacity-0 border-l-0'
        }`}
      >
        {country ? (
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 shrink-0">
              <div className="flex items-center justify-between mb-2">
                <button
                  type="button"
                  onClick={onShowDirectory}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-800"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> All Countries
                </button>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {country.iso3}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={`https://flagcdn.com/w160/${country.flagCode.toLowerCase()}.png`}
                  alt={`${country.name} Flag`}
                  className="w-14 h-9 object-cover rounded border border-slate-200 dark:border-slate-700 shadow-xs shrink-0"
                />
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    {country.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{country.continent}</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                <div className="bg-white dark:bg-slate-800 rounded-lg px-2.5 py-1.5 border border-slate-200 dark:border-slate-700">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Capital
                  </span>
                  <strong className="text-slate-800 dark:text-slate-100">{country.capital}</strong>
                </div>
                <div className="bg-amber-50/70 dark:bg-amber-950/40 rounded-lg px-2.5 py-1.5 border border-amber-200 dark:border-amber-800/60">
                  <span className="text-amber-700 dark:text-amber-400 block text-[10px] uppercase font-semibold">
                    Independence Day
                  </span>
                  <strong className="text-amber-950 dark:text-amber-200">
                    {country.navigator.independenceDate}
                  </strong>
                </div>
              </div>

              {(country.population || country.area || country.gdp) && (
                <div className="mt-2 grid grid-cols-3 gap-1.5 text-[11px]">
                  <div className="bg-white dark:bg-slate-800 rounded-lg px-2 py-1.5 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                      Population
                    </span>
                    <strong className="text-slate-800 dark:text-slate-100">
                      {country.population ?? 'N/A'}
                    </strong>
                  </div>
                  <div className="bg-white dark:bg-slate-800 rounded-lg px-2 py-1.5 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                      Area
                    </span>
                    <strong className="text-slate-800 dark:text-slate-100">
                      {country.area ?? 'N/A'}
                    </strong>
                  </div>
                  <div className="bg-white dark:bg-slate-800 rounded-lg px-2 py-1.5 border border-slate-200 dark:border-slate-700">
                    <span className="text-slate-400 block text-[9px] uppercase font-semibold">
                      GDP
                    </span>
                    <strong className="text-slate-800 dark:text-slate-100">
                      {country.gdp ?? 'N/A'}
                    </strong>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('symbols')}
                className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === 'symbols'
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/30'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Symbols
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === 'history'
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/30'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <History className="w-3.5 h-3.5" /> History
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('time_un')}
                className={`py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === 'time_un'
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/30'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Clock className="w-3.5 h-3.5" /> Time & UN
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeTab === 'symbols' && (
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Currency</div>
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {country.navigator.currency}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Languages</div>
                      <div className="text-xs font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {country.navigator.languages.join(', ')}
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 dark:text-slate-500">
                    Click any symbol picture below to view it larger.
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <SymbolCard
                      label="National Bird"
                      name={country.navigator.symbols.bird.name}
                      image={country.navigator.symbols.bird.image}
                      emoji={country.navigator.symbols.bird.emoji}
                      onZoom={setLightbox}
                    />
                    <SymbolCard
                      label="National Animal"
                      name={country.navigator.symbols.animal.name}
                      image={country.navigator.symbols.animal.image}
                      emoji={country.navigator.symbols.animal.emoji}
                      onZoom={setLightbox}
                    />
                    <SymbolCard
                      label="National Flower"
                      name={country.navigator.symbols.flower.name}
                      image={country.navigator.symbols.flower.image}
                      emoji={country.navigator.symbols.flower.emoji}
                      onZoom={setLightbox}
                    />
                    <SymbolCard
                      label="National Food"
                      name={country.navigator.symbols.food.name}
                      image={country.navigator.symbols.food.image}
                      emoji={country.navigator.symbols.food.emoji}
                      onZoom={setLightbox}
                    />
                    <SymbolCard
                      label="National Emblem"
                      name={country.navigator.symbols.emblem.name}
                      image={country.navigator.symbols.emblem.image}
                      emoji={country.navigator.symbols.emblem.emoji}
                      isEmblem
                      onZoom={setLightbox}
                    />
                    <SymbolCard
                      label="Traditional Dressing"
                      name={country.navigator.symbols.dressing.name}
                      image={country.navigator.symbols.dressing.image}
                      emoji={country.navigator.symbols.dressing.emoji}
                      onZoom={setLightbox}
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5">
                    <Music className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                        National Song / Anthem
                      </div>
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {country.navigator.symbols.song.title}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-300">
                        {country.navigator.symbols.song.note}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'history' && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60">
                    <div className="text-xs font-semibold text-amber-800 dark:text-amber-400 uppercase">
                      Independence / Formation
                    </div>
                    <div className="text-lg font-bold text-amber-950 dark:text-amber-200 mt-0.5">
                      {country.navigator.independenceDate}
                    </div>
                    <div className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                      <strong>Former Rule:</strong> {country.navigator.formerRule}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                    {country.navigator.independenceSummary}
                  </p>
                </div>
              )}

              {activeTab === 'time_un' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Live Time ({country.utcOffset})
                    </div>
                    {country.standardMeridian && (
                      <div className="text-[11px] text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg px-2.5 py-1.5">
                        <strong>Standard Meridian:</strong> {country.standardMeridian}
                      </div>
                    )}
                    {country.timezones.map((tz) => (
                      <div
                        key={tz}
                        className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                      >
                        <div>
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {tz}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {formatLiveDate(tz)}
                          </div>
                        </div>
                        <div className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatLiveTime(tz)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-600" />
                        World Clock Compare
                      </span>
                      <select
                        value={compareIso === country.iso3 ? (country.iso3 === 'USA' ? 'GBR' : 'USA') : compareIso}
                        onChange={(e) => setCompareIso(e.target.value)}
                        className="text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-900 px-2 py-1 text-slate-800 dark:text-slate-100 max-w-[160px]"
                        aria-label="Select country to compare local time"
                      >
                        {countries
                          .filter((c) => c.iso3 !== country.iso3)
                          .map((c) => (
                            <option key={c.iso3} value={c.iso3}>
                              {c.name}
                            </option>
                          ))}
                      </select>
                    </div>
                    {(() => {
                      const targetIso =
                        compareIso === country.iso3 ? (country.iso3 === 'USA' ? 'GBR' : 'USA') : compareIso;
                      const other = countries.find((c) => c.iso3 === targetIso) ?? countries[0];
                      const offA = parseUtcOffsetMinutes(country.utcOffset) ?? 0;
                      const offB = parseUtcOffsetMinutes(other.utcOffset) ?? 0;
                      const clkA = formatClockForOffset(offA);
                      const clkB = formatClockForOffset(offB);
                      const diffMins = offB - offA;
                      const absMins = Math.abs(diffMins);
                      const dh = Math.floor(absMins / 60);
                      const dm = absMins % 60;
                      const diffText =
                        diffMins === 0
                          ? 'Same time'
                          : `${diffMins > 0 ? '+' : '-'}${dh}h${dm > 0 ? ` ${dm}m` : ''}`;
                      return (
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
                              {country.name}
                            </div>
                            <div className="text-sm font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                              {clkA.time}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {clkA.date} • {country.utcOffset}
                            </div>
                          </div>
                          <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                            <div className="text-[11px] font-bold text-slate-700 dark:text-slate-200 truncate">
                              {other.name}
                            </div>
                            <div className="text-sm font-mono font-extrabold text-sky-600 dark:text-sky-400">
                              {clkB.time}
                            </div>
                            <div className="text-[10px] text-slate-400">
                              {clkB.date} • {diffText}
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 space-y-1">
                    <div className="text-xs font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5" /> UN Member Since{' '}
                      {country.navigator.unJoinedYear}
                    </div>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                      {country.navigator.globalRulesNote}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : selectedContinent ? (
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between shrink-0">
              <div>
                <button
                  type="button"
                  onClick={() => setSelectedContinent(null)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:text-emerald-800 mb-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> All Continents
                </button>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedContinent === '__ALL__' ? 'All Countries' : selectedContinent}
                </h2>
              </div>
              <button
                type="button"
                onClick={onToggleOpen}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                title="Collapse Panel"
                aria-label="Collapse right panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {continentCountries.map((c) => (
                <button
                  key={c.iso3}
                  type="button"
                  onClick={() => onSelectCountry(c)}
                  className="w-full text-left px-4 py-3 hover:bg-emerald-50/70 dark:hover:bg-slate-800 transition-colors flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={`https://flagcdn.com/w40/${c.flagCode.toLowerCase()}.png`}
                      alt={c.name}
                      className="w-7 h-5 object-cover rounded border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                          {c.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                          {c.iso3}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {c.continent}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Continents
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Select a continent to list countries
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleOpen}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                title="Collapse Panel"
                aria-label="Collapse right panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
              {continents.map(([continentName, count]) => (
                <button
                  key={continentName}
                  type="button"
                  onClick={() => setSelectedContinent(continentName)}
                  className="w-full text-left px-4 py-3.5 hover:bg-emerald-50/70 dark:hover:bg-slate-800 transition-colors flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                      {continentName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {count} {count === 1 ? 'country' : 'countries'}
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-emerald-500 transition-colors" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelectedContinent('__ALL__')}
                className="w-full text-left px-4 py-3.5 bg-slate-50/70 dark:bg-slate-900/40 hover:bg-emerald-50/70 dark:hover:bg-slate-800 transition-colors flex items-center justify-between group"
              >
                <div>
                  <div className="font-bold text-sm text-emerald-700 dark:text-emerald-400">
                    Browse All Countries
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {countries.length} countries
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-emerald-400" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Lightbox Modal for Clear Symbol Picture Viewing */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
                  {lightbox.label}
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white">
                  {lightbox.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-950 flex items-center justify-center min-h-[240px]">
              {lightbox.image ? (
                <img
                  src={lightbox.image}
                  alt={lightbox.name}
                  className="max-h-72 w-auto object-contain rounded-xl bg-white p-2 shadow-sm"
                />
              ) : (
                <span className="text-8xl">{lightbox.emoji}</span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
