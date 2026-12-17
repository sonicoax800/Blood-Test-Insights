import { HashRouter, Route, Routes } from 'react-router-dom';
import { AppStateProvider } from './context/AppStateContext';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { ReferencePage } from './pages/ReferencePage';
import { ResultsPage } from './pages/ResultsPage';
import { TrendsPage } from './pages/TrendsPage';
import { KnowledgeArticlePage, KnowledgeIndexPage } from './pages/KnowledgePage';
import { SettingsPage } from './pages/SettingsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import type { StorageLike } from './services/storage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="reference" element={<ReferencePage />} />
        <Route path="results" element={<ResultsPage />} />
        <Route path="trends" element={<TrendsPage />} />
        <Route path="knowledge" element={<KnowledgeIndexPage />} />
        <Route path="knowledge/:slug" element={<KnowledgeArticlePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

/**
 * HashRouter keeps navigation working under any GitHub Pages base path
 * (/REPO_NAME/) without a server-side fallback. Route paths carry no
 * health data.
 */
export default function App({ storage }: { storage?: StorageLike | null }) {
  return (
    <AppStateProvider storage={storage}>
      <HashRouter>
        <AppRoutes />
      </HashRouter>
    </AppStateProvider>
  );
}
