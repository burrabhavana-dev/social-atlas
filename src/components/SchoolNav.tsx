import { NavLink, Link } from 'react-router-dom';
import { Globe, Map, Target, Printer, Landmark, Home, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export function SchoolNav() {
  const { isDark, toggleTheme } = useTheme();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-600 text-white shadow-sm'
        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
    }`;

  return (
    <header className="no-print h-14 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 flex items-center justify-between shrink-0 z-20 transition-colors">
      <div className="flex items-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-base hover:opacity-80"
          title="Back to Role Lobby"
        >
          <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
            <Globe className="w-4 h-4" />
          </span>
          <span className="hidden sm:inline">Social Atlas</span>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            Class 4–8 Navigator
          </span>
        </Link>
      </div>

      <nav className="flex items-center gap-1 sm:gap-2">
        <NavLink to="/school" end className={linkClass}>
          <Map className="w-4 h-4" />
          <span className="hidden md:inline">Map Explorer</span>
        </NavLink>
        <NavLink to="/school/un-hub" className={linkClass}>
          <Landmark className="w-4 h-4" />
          <span className="hidden md:inline">UN & Global Rules</span>
        </NavLink>
        <NavLink to="/school/quiz" className={linkClass}>
          <Target className="w-4 h-4" />
          <span className="hidden md:inline">Quiz</span>
        </NavLink>
        <NavLink to="/school/print" className={linkClass}>
          <Printer className="w-4 h-4" />
          <span className="hidden md:inline">A4 Print Studio</span>
        </NavLink>

        <button
          type="button"
          onClick={toggleTheme}
          className="ml-1 p-2 rounded-lg text-slate-500 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <Link
          to="/"
          className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
          title="Switch Mode"
        >
          <Home className="w-4 h-4" />
        </Link>
      </nav>
    </header>
  );
}
