import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';

const Lobby = lazy(() => import('./pages/Lobby').then((m) => ({ default: m.Lobby })));
const SchoolExplorer = lazy(() =>
  import('./pages/SchoolExplorer').then((m) => ({ default: m.SchoolExplorer }))
);
const SchoolQuiz = lazy(() =>
  import('./pages/SchoolQuiz').then((m) => ({ default: m.SchoolQuiz }))
);
const SchoolPrint = lazy(() =>
  import('./pages/SchoolPrint').then((m) => ({ default: m.SchoolPrint }))
);
const UnHub = lazy(() => import('./pages/UnHub').then((m) => ({ default: m.UnHub })));
const DiplomatMode = lazy(() =>
  import('./pages/DiplomatMode').then((m) => ({ default: m.DiplomatMode }))
);
const KidsExplorer = lazy(() =>
  import('./pages/KidsExplorer').then((m) => ({ default: m.KidsExplorer }))
);

function PageLoader() {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-300 flex items-center justify-center text-sm font-semibold">
      Loading Social Atlas...
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Lobby />} />
            <Route path="/school" element={<SchoolExplorer />} />
            <Route path="/school/quiz" element={<SchoolQuiz />} />
            <Route path="/school/print" element={<SchoolPrint />} />
            <Route path="/school/un-hub" element={<UnHub />} />
            <Route path="/diplomat" element={<DiplomatMode />} />
            <Route path="/upsc" element={<Navigate to="/diplomat" replace />} />
            <Route path="/kids" element={<KidsExplorer />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
