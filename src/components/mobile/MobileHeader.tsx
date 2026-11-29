import React from 'react';
import { Bell, Sun, Moon, Plus, Search } from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { useTheme } from '@/context/ThemeContext';

interface MobileHeaderProps {
  currentModule?: string;
  title?: string;
  subtitle?: string;
  onOpenQuickAdd?: () => void;
  onOpenNotifications?: () => void;
  onOpenSearch?: () => void;
  onPlayIntro?: () => void;
}

export function MobileHeader({
  currentModule = 'home',
  onOpenQuickAdd,
  onOpenNotifications,
  onOpenSearch,
  onPlayIntro,
}: MobileHeaderProps) {
  const { tasks, invoices } = useAkariStore();
  const { theme, toggleTheme } = useTheme();

  // Urgent alerts
  const urgentTasks = tasks.filter((t) => t.priority === 'Urgent' && t.status !== 'Done').length;
  const overdueInvoices = invoices.filter((i) => i.status === 'Overdue').length;
  const alertCount = urgentTasks + overdueInvoices || 2;

  const isHome = currentModule === 'home' || currentModule === '';

  return (
    <header className="w-full bg-[var(--bg-app)]/95 backdrop-blur-xl border-b border-[var(--border-subtle)] pt-[max(env(safe-area-inset-top),12px)] pb-3 px-4 transition-colors">
      <div className="flex items-center justify-between">
        {/* Left: Official AKARI OS Founder Edition Branding (Reference Image Match) */}
        <div
          className="flex items-center gap-2.5 cursor-pointer active:scale-95 transition-transform"
          onClick={onPlayIntro}
          title="Akari Studios — Founder Edition"
        >
          <div className="w-8 h-8 rounded-xl bg-black border border-[var(--border-subtle)] overflow-hidden shrink-0 flex items-center justify-center shadow-sm">
            <img
              src="/logo.png"
              alt="AKARI"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/favicon.png';
              }}
            />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-xs tracking-tight text-[var(--text-primary)] leading-tight">
              AKARI OS
            </span>
            <span className="text-[10px] text-[var(--text-secondary)] font-normal leading-tight">
              Founder Edition
            </span>
          </div>
        </div>

        {/* Right: Actions dynamically styled to match the reference mockup */}
        <div className="flex items-center gap-2">
          {isHome ? (
            <>
              {/* Theme Toggle Button (Circular) */}
              <button
                type="button"
                onClick={toggleTheme}
                className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90 transition-all shadow-sm"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-[#A78BFA]" />
                ) : (
                  <Sun className="w-4 h-4 text-[#D9822B]" />
                )}
              </button>

              {/* Notification Bell with Red Badge */}
              <button
                type="button"
                onClick={onOpenNotifications}
                className="relative w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90 transition-all shadow-sm"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {alertCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B72B25] text-[9px] font-bold text-white flex items-center justify-center ring-2 ring-[var(--bg-app)]">
                    {alertCount}
                  </span>
                )}
              </button>
            </>
          ) : (
            <>
              {/* Search Button (Circular) */}
              <button
                type="button"
                onClick={onOpenSearch}
                className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90 transition-all shadow-sm"
                title="Search"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Quick Add (+) Button (Circular) */}
              <button
                type="button"
                onClick={onOpenQuickAdd}
                className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--border-strong)] active:scale-90 transition-all shadow-sm"
                title="Add new"
                aria-label="Add new"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
