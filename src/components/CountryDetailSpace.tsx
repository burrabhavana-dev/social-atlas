import { useEffect, useState } from 'react';
import {
  X,
  MapPin,
  History,
  Clock,
  Landmark,
  Building2,
  Music,
  Globe2,
} from 'lucide-react';
import { CountrySocialProfile } from '../types/atlas';
import { formatLiveDate, formatLiveTime } from '../utils/time';

interface CountryDetailSpaceProps {
  country: CountrySocialProfile | null;
  isVisible: boolean;
  onClose: () => void;
}

function SymbolCard({
  label,
  name,
  image,
  emoji,
}: {
  label: string;
  name: string;
  image?: string;
  emoji: string;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs flex flex-col hover:shadow-md transition-shadow">
      <div className="h-32 bg-slate-100 flex items-center justify-center overflow-hidden relative">
        {image && !imgError ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-5xl" role="img" aria-label={label}>
            {emoji}
          </span>
        )}
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-slate-900/75 text-white text-[11px] font-semibold">
          {label}
        </span>
      </div>
      <div className="p-3 text-sm font-bold text-slate-800 leading-snug">{name}</div>
    </div>
  );
}

export function CountryDetailSpace({
  country,
  isVisible,
  onClose,
}: CountryDetailSpaceProps) {
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!country || !isVisible) return;
    const timer = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [country, isVisible]);

  return (
    <div
      className={`absolute inset-0 z-20 bg-slate-50 overflow-y-auto transition-all duration-500 ease-out ${
        isVisible && country
          ? 'translate-x-0 opacity-100 pointer-events-auto'
          : 'translate-x-full opacity-0 pointer-events-none'
      }`}
    >
      {country && (
        <div className="max-w-4xl mx-auto px-6 py-6 space-y-8 relative">
          {/* Top-Right Cross Mark (X) to Deselect Country & Return to Globe */}
          <div className="sticky top-4 z-30 flex justify-end pointer-events-none">
            <button
              type="button"
              onClick={onClose}
              className="pointer-events-auto w-10 h-10 rounded-full bg-white border border-slate-200 shadow-lg flex items-center justify-center text-slate-600 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-all"
              title="Close & Return to 3D Globe"
              aria-label="Close country page and return to globe"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Hero Header */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 -mt-12">
            <div className="flex flex-wrap items-center gap-4 pr-12">
              <img
                src={`https://flagcdn.com/w160/${country.flagCode.toLowerCase()}.png`}
                alt={`${country.name} Flag`}
                className="w-20 h-14 object-cover rounded-lg border border-slate-200 shadow-sm shrink-0"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">
                    {country.iso3}
                  </span>
                  <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                    <Globe2 className="w-3.5 h-3.5" /> {country.continent}
                  </span>
                </div>
                <h1 className="text-3xl font-extrabold text-slate-900 mt-1">{country.name}</h1>
              </div>
            </div>

            {/* Key Facts Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-rose-500" /> Capital
                </div>
                <div className="text-sm font-bold text-slate-900 mt-1">{country.capital}</div>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200">
                <div className="text-[11px] font-semibold uppercase text-amber-700">
                  Independence Day
                </div>
                <div className="text-sm font-bold text-amber-950 mt-1">
                  {country.navigator.independenceDate}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] font-semibold uppercase text-slate-400">Currency</div>
                <div className="text-sm font-bold text-slate-900 mt-1">
                  {country.navigator.currency}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-[11px] font-semibold uppercase text-slate-400">Languages</div>
                <div className="text-sm font-bold text-slate-900 mt-1">
                  {country.navigator.languages.join(', ')}
                </div>
              </div>
            </div>
          </section>

          {/* National Identity & Symbols with Images */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 mb-3">
              National Identity & Symbols
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <SymbolCard
                label="National Bird"
                name={country.navigator.symbols.bird.name}
                image={country.navigator.symbols.bird.image}
                emoji={country.navigator.symbols.bird.emoji}
              />
              <SymbolCard
                label="National Animal"
                name={country.navigator.symbols.animal.name}
                image={country.navigator.symbols.animal.image}
                emoji={country.navigator.symbols.animal.emoji}
              />
              <SymbolCard
                label="National Flower"
                name={country.navigator.symbols.flower.name}
                image={country.navigator.symbols.flower.image}
                emoji={country.navigator.symbols.flower.emoji}
              />
              <SymbolCard
                label="National Food"
                name={country.navigator.symbols.food.name}
                image={country.navigator.symbols.food.image}
                emoji={country.navigator.symbols.food.emoji}
              />
              <SymbolCard
                label="National Emblem"
                name={country.navigator.symbols.emblem.name}
                image={country.navigator.symbols.emblem.image}
                emoji={country.navigator.symbols.emblem.emoji}
              />
              <SymbolCard
                label="Traditional Dressing"
                name={country.navigator.symbols.dressing.name}
                image={country.navigator.symbols.dressing.image}
                emoji={country.navigator.symbols.dressing.emoji}
              />
            </div>

            <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <Music className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold uppercase text-emerald-600">
                  National Song / Anthem
                </div>
                <div className="text-base font-bold text-slate-900">
                  {country.navigator.symbols.song.title}
                </div>
                <div className="text-xs text-slate-600 mt-0.5">
                  {country.navigator.symbols.song.note}
                </div>
              </div>
            </div>
          </section>

          {/* Independence Story & Live Time Zone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <History className="w-4 h-4 text-amber-600" /> Independence & Political History
              </h2>
              <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <strong>Former Rule:</strong> {country.navigator.formerRule}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {country.navigator.independenceSummary}
              </p>
            </section>

            <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600" /> Live Time Zone ({country.utcOffset})
              </h2>
              {country.standardMeridian && (
                <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                  <strong>Standard Meridian:</strong> {country.standardMeridian}
                </div>
              )}
              <div className="space-y-2">
                {country.timezones.map((tz) => (
                  <div
                    key={tz}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-700">{tz}</div>
                      <div className="text-[11px] text-slate-500">{formatLiveDate(tz)}</div>
                    </div>
                    <div className="text-base font-mono font-bold text-emerald-600">
                      {formatLiveTime(tz)}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* UN & Global Rules */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Landmark className="w-4 h-4 text-emerald-600" /> United Nations & Global Rules (Member
              since {country.navigator.unJoinedYear})
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {country.navigator.globalRulesNote}
            </p>
          </section>

          {/* States / Union Territories / Administrative Divisions */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" />{' '}
              {country.navigator.adminDivisionsTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {country.navigator.adminDivisions.map((div) => (
                <div
                  key={div.name}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-slate-800">{div.name}</span>
                    {div.type && (
                      <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-500">
                        {div.type}
                      </span>
                    )}
                  </div>
                  <span className="text-slate-500 font-medium">{div.capital}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
