import { useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import { SchoolNav } from '../components/SchoolNav';
import { SOVEREIGN_COUNTRIES } from '../data/countries';

export function SchoolPrint() {
  const [showBack, setShowBack] = useState(false);
  const [continentFilter, setContinentFilter] = useState<string>('ALL');

  const continents = useMemo(() => {
    const set = new Set<string>();
    SOVEREIGN_COUNTRIES.forEach((c) => {
      c.continent.split('/').forEach((p) => set.add(p.trim()));
    });
    return Array.from(set).sort();
  }, []);

  const filteredCountries = useMemo(() => {
    if (continentFilter === 'ALL') return SOVEREIGN_COUNTRIES;
    return SOVEREIGN_COUNTRIES.filter((c) =>
      c.continent
        .split('/')
        .map((s) => s.trim())
        .includes(continentFilter)
    );
  }, [continentFilter]);

  // Paginate into A4 sheets of 8 cards each
  const pages = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < filteredCountries.length; i += 8) {
      chunks.push(filteredCountries.slice(i, i + 8));
    }
    return chunks;
  }, [filteredCountries]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 dark:bg-slate-950 transition-colors">
      <SchoolNav />

      <div className="no-print max-w-5xl w-full mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            A4 Flashcard & Worksheet Studio
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Showing <strong>{filteredCountries.length}</strong> countries across{' '}
            <strong>{pages.length}</strong> A4 sheets (8 cards/page).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={continentFilter}
            onChange={(e) => setContinentFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none"
          >
            <option value="ALL">All Continents ({SOVEREIGN_COUNTRIES.length})</option>
            {continents.map((cont) => (
              <option key={cont} value={cont}>
                {cont}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowBack((v) => !v)}
            className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
          >
            Viewing: {showBack ? 'Back (Answers)' : 'Front (Prompts)'}
          </button>

          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 shadow-sm"
          >
            <Printer className="w-4 h-4" /> Print All ({pages.length} Pages)
          </button>
        </div>
      </div>

      {/* Paginated A4 Sheets */}
      <div className="max-w-5xl w-full mx-auto px-4 pb-12 space-y-8 print:space-y-0">
        {pages.map((cards, pageIdx) => (
          <div key={pageIdx} className={pageIdx < pages.length - 1 ? 'print-break-after' : ''}>
            <div className="no-print text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Sheet {pageIdx + 1} of {pages.length}
            </div>
            <div className="bg-white shadow-md rounded-xl p-6 grid grid-cols-2 gap-4 print:shadow-none print:p-0">
              {cards.map((c) => (
                <div
                  key={c.iso3}
                  className="border-2 border-dashed border-slate-300 rounded-xl p-4 h-52 flex flex-col justify-between bg-white"
                >
                  {!showBack ? (
                    <>
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-600 uppercase">
                        <span>Social Atlas Card</span>
                        <span>{c.iso3}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <img
                          src={`https://flagcdn.com/w80/${c.flagCode.toLowerCase()}.png`}
                          alt={c.name}
                          className="w-12 h-8 object-cover rounded border border-slate-200 shrink-0"
                        />
                        <div>
                          <h3 className="text-lg font-extrabold text-slate-900 leading-tight">
                            {c.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">{c.continent}</p>
                        </div>
                      </div>
                      <div className="text-xs text-slate-500 border-t border-slate-100 pt-2">
                        Prompt: Name the Capital, Population & UTC Offset.
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-700 uppercase">
                        <span>Answer Key</span>
                        <span>{c.name}</span>
                      </div>
                      <div className="space-y-1 text-xs text-slate-700">
                        <p>
                          <strong>Capital:</strong> {c.capital}
                        </p>
                        <p>
                          <strong>Population:</strong> {c.population ?? 'N/A'}
                        </p>
                        <p>
                          <strong>Area:</strong> {c.area ?? 'N/A'}
                        </p>
                        <p>
                          <strong>UTC Offset:</strong> {c.utcOffset}
                        </p>
                      </div>
                      <div className="text-[11px] text-slate-400">Social & Political World Atlas</div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
