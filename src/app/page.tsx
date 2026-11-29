'use client';

import React, { useState, Suspense } from 'react';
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

function AkariAppContent() {
  const [currentModule, setCurrentModule] = useState<string>('home');
  const [isMoreSheetOpen, setIsMoreSheetOpen] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isPlayingIntro, setIsPlayingIntro] = useState(false);

  // Deep linking between modules (e.g. tap shoot in dashboard -> open ShootModule with that shoot)
  const [activeShootId, setActiveShootId] = useState<string | undefined>();
  const [activeContentId, setActiveContentId] = useState<string | undefined>();
  const [autoOpenModal, setAutoOpenModal] = useState<string | null>(null);

  const handleSelectBottomTab = (tab: MainNavTab) => {
    setCurrentModule(tab);
  };

  const handleNavigate = (module: string) => {
    setCurrentModule(module);
  };

  const handleSelectShoot = (shootId: string) => {
    setActiveShootId(shootId);
    setCurrentModule('shoots');
  };

  const handleSelectContent = (contentId: string) => {
    setActiveContentId(contentId);
    setCurrentModule('content');
  };

  const handleQuickAddAction = (action: 'client' | 'shoot' | 'content' | 'invoice' | 'task') => {
    if (action === 'client') {
      setCurrentModule('clients');
      setAutoOpenModal('add-client');
    } else if (action === 'shoot') {
      setCurrentModule('shoots');
      setAutoOpenModal('add-shoot');
    } else if (action === 'content') {
      setCurrentModule('content');
      setAutoOpenModal('add-content');
    } else if (action === 'invoice') {
      setCurrentModule('finance');
      setAutoOpenModal('add-invoice');
    } else if (action === 'task') {
      setCurrentModule('tasks');
      setAutoOpenModal('add-task');
    }
  };

  // Module Titles for Header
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
        return 'Database, Profile & Backup';
      default:
        return 'Founder Edition';
    }
  };

  return (
    <div className="relative w-full max-w-[480px] min-h-screen bg-[var(--bg-app)] border-x border-[var(--border-subtle)] flex flex-col shadow-2xl transition-colors">
      {/* Intro Animation Splash Screen - Only mounted when explicitly requested */}
      {isPlayingIntro && (
        <IntroSplashScreen
          onComplete={() => setIsPlayingIntro(false)}
        />
      )}

      {/* PWA Install Banner */}
      <PWAInstallPrompt />

      {/* Compact Top Header */}
      <MobileHeader
        title={getHeaderTitle()}
        subtitle={getHeaderSubtitle()}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onPlayIntro={() => setIsPlayingIntro(true)}
      />

      {/* Scrollable Main Module Content */}
      <main className="flex-1 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+76px)] overflow-y-auto overscroll-contain">
        {currentModule === 'home' && (
          <DashboardModule
            onNavigate={handleNavigate}
            onOpenQuickAdd={handleQuickAddAction}
          />
        )}

        {currentModule === 'clients' && (
          <ClientsModule
            onSelectShoot={handleSelectShoot}
            onSelectContent={handleSelectContent}
            autoOpenAdd={autoOpenModal === 'add-client'}
            onHandledAutoOpen={() => setAutoOpenModal(null)}
          />
        )}

        {currentModule === 'calendar' && (
          <SocialCalendarModule
            onSelectContent={handleSelectContent}
            autoOpenAdd={autoOpenModal === 'add-post'}
            onHandledAutoOpen={() => setAutoOpenModal(null)}
          />
        )}

        {currentModule === 'content' && (
          <ContentStudioModule
            initialContentId={activeContentId}
            autoOpenAdd={autoOpenModal === 'add-content'}
            onHandledAutoOpen={() => setAutoOpenModal(null)}
          />
        )}

        {currentModule === 'finance' && (
          <FinanceModule
            autoOpenAdd={autoOpenModal === 'add-invoice'}
            onHandledAutoOpen={() => setAutoOpenModal(null)}
          />
        )}

        {currentModule === 'shoots' && (
          <ShootModule
            initialShootId={activeShootId}
            autoOpenAdd={autoOpenModal === 'add-shoot'}
            onHandledAutoOpen={() => setAutoOpenModal(null)}
          />
        )}

        {currentModule === 'buffer' && (
          <ReelBufferModule
            onNavigateToContent={() => setCurrentModule('content')}
            onNavigateToShoot={() => setCurrentModule('shoots')}
          />
        )}

        {currentModule === 'tasks' && (
          <TasksModule
            autoOpenAdd={autoOpenModal === 'add-task'}
            onHandledAutoOpen={() => setAutoOpenModal(null)}
          />
        )}

        {currentModule === 'analytics' && <AnalyticsModule />}

        {currentModule === 'settings' && (
          <SettingsModule onPlayIntro={() => setIsPlayingIntro(true)} />
        )}
      </main>

      {/* Fixed Mobile Bottom Navigation */}
      <MobileBottomNav
        currentTab={currentModule}
        onSelectTab={handleSelectBottomTab}
        onOpenMore={() => setIsMoreSheetOpen(true)}
        isMoreOpen={isMoreSheetOpen}
      />

      {/* Bottom Sheets */}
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

export default function AkariMobileApp() {
  return (
    <div className="min-h-screen bg-[#050507] flex justify-center text-[#F5F3FA] selection:bg-[#9274FF]/30">
      <Suspense fallback={
        <div className="w-full max-w-[480px] min-h-screen bg-[#09090B] flex items-center justify-center text-xs text-[#92909F]">
          Loading Akari OS...
        </div>
      }>
        <AkariAppContent />
      </Suspense>
    </div>
  );
}

