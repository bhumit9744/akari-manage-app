import React, { useState, Suspense } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
  Navigate,
} from 'react-router-dom';
import { ThemeProvider } from '@/context/ThemeContext';
import { AkariStoreProvider } from '@/lib/data/storage';

import { MobileHeader } from '@/components/mobile/MobileHeader';
import { MobileBottomNav, MainNavTab } from '@/components/mobile/MobileBottomNav';
import { MobileMoreSheet } from '@/components/mobile/MobileMoreSheet';
import { QuickAddSheet } from '@/components/mobile/QuickAddSheet';
import { NotificationSheet } from '@/components/mobile/NotificationSheet';
import { PWAInstallPrompt } from '@/components/pwa/PWAInstallPrompt';
import { IntroSplashScreen } from '@/components/mobile/IntroSplashScreen';

// Module Components
import { DashboardModule } from '@/components/modules/DashboardModule';
import { ClientsModule } from '@/components/modules/ClientsModule';
import { SocialCalendarModule } from '@/components/modules/SocialCalendarModule';
import { ContentStudioModule } from '@/components/modules/ContentStudioModule';
import { FinanceModule } from '@/components/modules/FinanceModule';
import { ShootModule } from '@/components/modules/ShootModule';
import { ReelBufferModule } from '@/components/modules/ReelBufferModule';
import { TasksModule } from '@/components/modules/TasksModule';
import { AnalyticsModule } from '@/components/modules/AnalyticsModule';
import { SettingsModule } from '@/components/modules/SettingsModule';

function AkariAppLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isPlayingIntro, setIsPlayingIntro] = useState(false);

  // Deep linking between modules
  const [activeShootId, setActiveShootId] = useState<string | undefined>();
  const [activeContentId, setActiveContentId] = useState<string | undefined>();
  const [autoOpenModal, setAutoOpenModal] = useState<string | null>(null);

  // Determine active tab from route pathname
  const getActiveTab = (): MainNavTab => {
    const path = location.pathname;
    if (path === '/' || path === '/home') return 'home';
    if (path.startsWith('/clients')) return 'clients';
    if (path.startsWith('/calendar')) return 'calendar';
    if (path.startsWith('/content')) return 'content';
    return 'more';
  };

  const handleSelectBottomTab = (tab: MainNavTab) => {
    if (tab === 'home') navigate('/');
    else if (tab === 'clients') navigate('/clients');
    else if (tab === 'calendar') navigate('/calendar');
    else if (tab === 'content') navigate('/content');
    else if (tab === 'more') setIsMoreSheetOpen(true);
  };

  const handleNavigate = (module: string) => {
    setIsMoreSheetOpen(false);
    if (module === 'home') navigate('/');
    else navigate(`/${module}`);
  };

  const handleSelectShoot = (shootId: string) => {
    setActiveShootId(shootId);
    navigate('/shoots');
  };

  const handleSelectContent = (contentId: string) => {
    setActiveContentId(contentId);
    navigate('/content');
  };

  const handleQuickAddAction = (action: 'client' | 'shoot' | 'content' | 'invoice' | 'task') => {
    setIsQuickAddOpen(false);
    if (action === 'client') {
      navigate('/clients');
      setAutoOpenModal('add-client');
    } else if (action === 'shoot') {
      navigate('/shoots');
      setAutoOpenModal('add-shoot');
    } else if (action === 'content') {
      navigate('/content');
      setAutoOpenModal('add-content');
    } else if (action === 'invoice') {
      navigate('/finance');
      setAutoOpenModal('add-invoice');
    } else if (action === 'task') {
      navigate('/tasks');
      setAutoOpenModal('add-task');
    }
  };

  const currentModule = (() => {
    const p = location.pathname.replace('/', '');
    return p === '' ? 'home' : p;
  })();

  const getHeaderTitle = () => {
    switch (currentModule) {
      case 'home':
        return 'AKARI OS';
      case 'clients':
        return 'CLIENTS';
      case 'calendar':
        return 'CALENDAR';
      case 'content':
        return 'STUDIO';
      case 'finance':
        return 'FINANCE';
      case 'shoots':
        return 'SHOOTS';
      case 'buffer':
        return 'REEL BUFFER';
      case 'tasks':
        return 'TASKS';
      case 'analytics':
        return 'ANALYTICS';
      case 'settings':
        return 'SETTINGS';
      default:
        return 'AKARI OS';
    }
  };

  const getHeaderSubtitle = () => {
    switch (currentModule) {
      case 'home':
        return 'Akari Studios • Founder Edition';
      case 'clients':
        return 'Brand Accounts & Retainers';
      case 'calendar':
        return 'Social Publishing Timeline';
      case 'content':
        return 'Reel Pipeline & Review Board';
      case 'finance':
        return 'Invoices, Cashflow & Profit';
      case 'shoots':
        return 'Production & Gear Checklists';
      case 'buffer':
        return 'Unscheduled Reel Health';
      case 'tasks':
        return 'Action Items & Deadlines';
      case 'analytics':
        return 'Production Velocity & Revenue';
      case 'settings':
        return 'Preferences & Supabase Sync';
      default:
        return 'Creative Agency Operating System';
    }
  };

  return (
    <div className="w-full max-w-[480px] h-[100dvh] max-h-[100dvh] relative flex flex-col bg-[var(--bg-app)] border-x border-[var(--border-subtle)]/30 shadow-2xl overflow-hidden transition-colors duration-200">
      {/* Intro splash screen on request */}
      {isPlayingIntro && <IntroSplashScreen onComplete={() => setIsPlayingIntro(false)} />}

      {/* PWA offline & mobile install prompt */}
      <PWAInstallPrompt />

      {/* Top Mobile Bar - Fixed, shrink-0 */}
      <div className="shrink-0 z-30">
        <MobileHeader
          currentModule={currentModule}
          title={getHeaderTitle()}
          subtitle={getHeaderSubtitle()}
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenQuickAdd={() => setIsQuickAddOpen(true)}
          onOpenSearch={() => {
            const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement | null;
            if (searchInput) searchInput.focus();
          }}
          onPlayIntro={() => setIsPlayingIntro(true)}
        />
      </div>

      {/* Main Content Area - Dedicated Scrollable Region with native momentum touch */}
      <main id="main-scroll-container" className="flex-1 scrollable-content px-4 pt-3 pb-32">
        <Routes>
          <Route
            path="/"
            element={
              <DashboardModule
                onNavigate={handleNavigate}
                onOpenQuickAdd={handleQuickAddAction}
                onSelectShoot={handleSelectShoot}
                onSelectContent={handleSelectContent}
                onPlayIntro={() => setIsPlayingIntro(true)}
              />
            }
          />
          <Route
            path="/home"
            element={<Navigate to="/" replace />}
          />
          <Route
            path="/clients"
            element={
              <ClientsModule
                onSelectShoot={handleSelectShoot}
                onSelectContent={handleSelectContent}
                autoOpenAdd={autoOpenModal === 'add-client'}
                onHandledAutoOpen={() => setAutoOpenModal(null)}
              />
            }
          />
          <Route
            path="/calendar"
            element={
              <SocialCalendarModule
                autoOpenAdd={autoOpenModal === 'add-schedule'}
                onHandledAutoOpen={() => setAutoOpenModal(null)}
              />
            }
          />
          <Route
            path="/content"
            element={
              <ContentStudioModule
                initialContentId={activeContentId}
                autoOpenAdd={autoOpenModal === 'add-content'}
                onHandledAutoOpen={() => setAutoOpenModal(null)}
              />
            }
          />
          <Route
            path="/finance"
            element={
              <FinanceModule
                autoOpenAdd={autoOpenModal === 'add-invoice'}
                onHandledAutoOpen={() => setAutoOpenModal(null)}
              />
            }
          />
          <Route
            path="/shoots"
            element={
              <ShootModule
                initialShootId={activeShootId}
                autoOpenAdd={autoOpenModal === 'add-shoot'}
                onHandledAutoOpen={() => setAutoOpenModal(null)}
              />
            }
          />
          <Route
            path="/buffer"
            element={
              <ReelBufferModule
                onNavigateToContent={() => handleNavigate('content')}
                onNavigateToShoot={() => handleNavigate('shoots')}
              />
            }
          />
          <Route
            path="/tasks"
            element={
              <TasksModule
                autoOpenAdd={autoOpenModal === 'add-task'}
                onHandledAutoOpen={() => setAutoOpenModal(null)}
              />
            }
          />
          <Route
            path="/analytics"
            element={<AnalyticsModule />}
          />
          <Route
            path="/settings"
            element={<SettingsModule />}
          />
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </main>

      {/* Floating Bottom Nav */}
      <MobileBottomNav
        activeTab={getActiveTab()}
        onSelectTab={handleSelectBottomTab}
      />

      {/* Bottom Drawers */}
      <MobileMoreSheet
        isOpen={isMoreSheetOpen}
        onClose={() => setIsMoreSheetOpen(false)}
        onNavigate={handleNavigate}
        currentModule={currentModule}
      />

      <QuickAddSheet
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        onSelectAction={handleQuickAddAction}
      />

      <NotificationSheet
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AkariStoreProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-[#050507] flex justify-center text-[#F5F5F5] selection:bg-[#9274D8]/30">
            <Suspense
              fallback={
                <div className="w-full max-w-[480px] min-h-screen bg-[#090909] flex items-center justify-center text-xs text-[#999999]">
                  Loading AKARI OS...
                </div>
              }
            >
              <AkariAppLayout />
            </Suspense>
          </div>
        </BrowserRouter>
      </AkariStoreProvider>
    </ThemeProvider>
  );
}
