import React, { useCallback, useEffect, useState } from 'react';
import { Breadcrumbs, BreadcrumbItem } from './components/Breadcrumbs/Breadcrumbs';
import { Drawer } from './components/Drawer/Drawer';
import { WalletModal } from './components/Modals/WalletModal';
import { NAV_ITEMS, Navigate, PLANNED_AREAS, ViewState } from './components/Navbar/navigation';
import { Navbar } from './components/Navbar/Navbar';
import { ThemeProvider } from './contexts/ThemeContext';
import { UserProvider } from './contexts/UserContext';
import { opinionData } from './data/opinions';
import { versionHistoryData } from './data/versionHistory';
import { shortTitle } from './lib/versions';
import { ChangelogPage } from './pages/ChangelogPage';
import { ConstitutionPage } from './pages/ConstitutionPage';
import { NewOpinionPage } from './pages/NewOpinionPage';
import { OpinionDetailPage } from './pages/OpinionDetailPage';
import { OpinionListPage } from './pages/OpinionListPage';
import { OverviewPage } from './pages/OverviewPage';
import { VersionHistoryPage } from './pages/VersionHistoryPage';
import { WalletPage } from './pages/WalletPage';

interface Route {
  view: ViewState;
  id?: string;
}

const VIEWS: ViewState[] = [...NAV_ITEMS.flatMap((item) => item.includes)];

/** Reads `?view=…&id=…`. Unknown views and ids fall back to the list or the overview. */
function readRoute(): Route {
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view') as ViewState;
  const id = params.get('id') ?? undefined;
  if (!VIEWS.includes(view)) return { view: 'overview' };
  if (view === 'version-detail' && !versionHistoryData.some((v) => v.id === id)) return { view: 'version-history' };
  if (view === 'opinion-detail' && !opinionData.some((o) => o.id === id)) return { view: 'opinion' };
  return { view, id };
}

function AppContent() {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [route, setRoute] = useState<Route>(readRoute);
  const { view, id } = route;

  useEffect(() => {
    const onPopState = () => setRoute(readRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback<Navigate>((nextView, nextId) => {
    const params = new URLSearchParams();
    if (nextView !== 'overview') params.set('view', nextView);
    if (nextId) params.set('id', nextId);
    const query = params.toString();
    window.history.pushState({}, '', query ? `?${query}` : window.location.pathname);
    setRoute({ view: nextView, id: nextId });
    setIsDrawerOpen(false);
    window.scrollTo(0, 0);
  }, []);

  const version = view === 'version-detail' ? versionHistoryData.find((v) => v.id === id) : undefined;
  const opinion = view === 'opinion-detail' ? opinionData.find((o) => o.id === id) : undefined;

  const section = NAV_ITEMS.find((item) => item.includes.includes(view))!;
  const detailTitle =
    (version && shortTitle(version.meta.title)) ??
    (opinion && `Opinion by ${opinion.owner.username}`) ??
    (view === 'new-opinion' ? 'New opinion' : undefined);

  useEffect(() => {
    document.title = view === 'overview' ? 'GovCircle' : `${detailTitle ?? section.label} | GovCircle`;
  }, [view, detailTitle, section.label]);

  const breadcrumbs: BreadcrumbItem[] | null = detailTitle
    ? [{ label: section.label, action: () => navigate(section.view) }, { label: detailTitle }]
    : null;

  return (
    <div className="flex min-h-dvh flex-col bg-background font-sans text-textPrimary antialiased selection:bg-primary/25">
      <Navbar view={view} onNavigate={navigate} onMenuClick={() => setIsDrawerOpen(true)} />
      <Drawer view={view} isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} onNavigate={navigate} />
      <WalletModal />

      <main className="flex-1">
        {view === 'overview' && <OverviewPage onNavigate={navigate} />}
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        {view !== 'overview' && (
          <div className="mx-auto max-w-7xl px-4 py-6 lg:px-8 lg:py-8">
            {view === 'version-history' && <VersionHistoryPage onSelectVersion={(v) => navigate('version-detail', v.id)} />}
            {version && (
              <ConstitutionPage key={version.id} data={version} onOpinionClick={(next) => navigate('opinion-detail', next)} />
            )}
            {view === 'changelog' && <ChangelogPage />}
            {view === 'opinion' && (
              <OpinionListPage
                onSelectOpinion={(o) => navigate('opinion-detail', o.id)}
                onCreateOpinion={() => navigate('new-opinion')}
              />
            )}
            {opinion && <OpinionDetailPage key={opinion.id} opinion={opinion} onNavigate={navigate} />}
            {view === 'new-opinion' && <NewOpinionPage onPublish={() => navigate('opinion')} />}
            {view === 'wallet' && <WalletPage onNavigate={navigate} />}
          </div>
        )}
      </main>

      <footer className="border-t border-border bg-surface-primary">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-[15px] text-textSecondary sm:flex-row sm:justify-between lg:px-8">
          <p>GovCircle is a prototype. Opinions, votes and events are sample content.</p>
          <p>Planned: {PLANNED_AREAS.join(', ')}</p>
        </div>
      </footer>
    </div>
  );
}

const App = () => (
  <ThemeProvider>
    <UserProvider>
      <AppContent />
    </UserProvider>
  </ThemeProvider>
);

export default App;
