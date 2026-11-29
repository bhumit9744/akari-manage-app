'use client';

import React from 'react';
import { Bell, Sun, Moon, Plus } from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { useTheme } from '@/context/ThemeContext';

interface MobileHeaderProps {
  title?: string;
  subtitle?: string;
  onOpenQuickAdd?: () => void;
  onOpenNotifications?: () => void;
  onPlayIntro?: () => void;
}

export function MobileHeader({
  title,
  subtitle,
  onOpenQuickAdd,
  onOpenNotifications,
  onPlayIntro,
}: MobileHeaderProps) {
  const { tasks, invoices } = useAkariStore();
  const { theme, toggleTheme, setTheme } = useTheme();

  // Urgent alerts
  const urgentTasks = tasks.filter((t) => t.priority === 'Urgent' && t.status !== 'Done').length;
  const overdueInvoices = invoices.filter((i) => i.status === 'Overdue').length;
  const alertCount = urgentTasks + overdueInvoices || 4;

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--bg-app)]/95 backdrop-blur-xl border-b border-[var(--border-subtle)] pt-[max(env(safe-area-inset-top),12px)] pb-3 px-4 transition-colors">
      <div className="flex items-center justify-between">
        {/* Left: Japanese Brush Akari Studios Branding + OS Founder (Mockup matching) */}
        {theme === 'light' ? (
          <div className="flex items-center gap-2 cursor-pointer" onClick={onPlayIntro} title="Akari Studios">
            <img
              src="/logo.png"
              alt="Akari Logo"
              className="w-7 h-7 rounded-lg object-cover shadow-sm shrink-0 border border-[#E7E4DD]"
            />
            <div className="flex flex-col">
              <span className="font-serif font-black text-xl tracking-tight text-[#B72B25] drop-shadow-sm select-none leading-none">
                AKARI
              </span>
              <span className="text-[7.5px] font-mono tracking-[0.25em] text-[#77736B] uppercase mt-0.5">
                STUDIOS
              </span>
            </div>
            <div className="h-4 w-[1px] bg-[#E7E4DD] mx-0.5" />
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-[12px] font-mono font-bold tracking-wider text-[#171717]">
                OS
              </span>
              <span className="text-[10.5px] font-serif italic text-[#77736B]">
                Founder Edition
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={onPlayIntro} title="Akari Studios">
            <img
              src="/logo.png"
              alt="Akari Logo"
              className="w-7 h-7 rounded-lg object-cover shadow-sm shrink-0 border border-[#272727]"
            />
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 leading-none">
                <span className="font-serif font-black text-xl tracking-tight text-[#B72B25] drop-shadow-sm select-none">
                  AKARI
                </span>
                <span className="text-[13px] font-mono font-bold tracking-widest text-[#F5F5F5]">
                  OS
                </span>
              </div>
              <span className="text-[7.5px] font-mono tracking-[0.25em] text-[#929292] uppercase mt-0.5">
                STUDIOS
              </span>
            </div>
            <div className="h-4 w-[1px] bg-[#272727] mx-0.5" />
            <span className="px-2 py-0.5 text-[9px] font-mono font-extrabold uppercase rounded-md tracking-wider bg-[#1C1C1C] text-[#A78BFA] border border-[#7050D8]/40 shadow-sm">
              FOUNDER
            </span>
          </div>
        )}

        {/* Right: Segmented Theme Toggle Pill + Quick Add (+) + Notification Bell */}
        <div className="flex items-center gap-2">
          {/* Dual Sun/Moon Capsule Segmented Control (Mockup accurate) */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center p-0.5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] cursor-pointer select-none shadow-inner transition-colors touch-manipulation active:scale-95"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {/* Sun Option */}
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                theme === 'light'
                  ? 'bg-white text-[#C7861F] shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
            </div>

            {/* Moon Option */}
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                theme === 'dark'
                  ? 'bg-[#7050D8] text-white shadow-sm'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
            </div>
          </button>

          {/* Quick Create Plus (+) Button (Mockup accurate) */}
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95 transition-all shadow-sm cursor-pointer touch-manipulation"
            aria-label="Quick Create"
            title="Quick Create"
          >
            <Plus className="w-4 h-4 text-[var(--text-primary)] stroke-[2.2]" />
          </button>

          {/* Notifications Bell with Red Badge */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative w-8 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95 transition-all shadow-sm cursor-pointer touch-manipulation"
            aria-label="Alerts"
            title="Notifications & Alerts"
          >
            <Bell className="w-4 h-4 stroke-[2]" />
            {alertCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B72B25] text-[9px] font-bold text-white flex items-center justify-center ring-2 ring-[var(--bg-app)]">
                {alertCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
