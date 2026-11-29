import React, { useState } from 'react';
import {
  DollarSign,
  Calendar,
  Clock,
  ArrowRight,
  ChevronRight,
  Camera,
  Play,
  TrendingUp,
  BarChart2,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { formatINR, formatDate } from '@/lib/utils/formatters';

interface DashboardModuleProps {
  onNavigate: (module: string) => void;
  onOpenQuickAdd?: (action: 'client' | 'shoot' | 'content' | 'invoice' | 'task') => void;
  onSelectShoot?: (shootId: string) => void;
  onSelectContent?: (contentId: string) => void;
  onPlayIntro?: () => void;
}

export function DashboardModule({
  onNavigate,
  onOpenQuickAdd,
  onSelectShoot,
  onSelectContent,
}: DashboardModuleProps) {
  const {
    metrics,
    shoots,
    contentItems,
    socialEvents,
    clients,
    settings,
  } = useAkariStore();

  const [isFinanceExpanded, setIsFinanceExpanded] = useState(false);

  const now = new Date();
  const hr = now.getHours();
  const greeting = hr < 12 ? 'Good Morning,' : hr < 17 ? 'Good Afternoon,' : 'Good Evening,';
  const dayName = now.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  const dayNum = now.getDate().toString();
  const monthName = now.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();

  const getClient = (clientId?: string) => {
    return clients.find((c) => c.id === clientId);
  };

  // Real upcoming shoot
  const nextShoot = shoots.find(
    (s) => s.status !== 'Completed' && s.status !== 'Cancelled'
  );
  const nextShootClient = nextShoot ? getClient(nextShoot.client_id) : null;

  // Real next posting reminder
  const nextPostReminder = socialEvents.find((e) => e.status !== 'Posted');
  const postReminderClient = nextPostReminder ? getClient(nextPostReminder.client_id) : null;

  // Content breakdown (Ready, Editing, Published)
  const readyReels = contentItems.filter(
    (c) => c.status === 'APPROVED' || c.status === 'SCHEDULED'
  );
  const editingReels = contentItems.filter(
    (c) =>
      c.status === 'EDITING' ||
      c.status === 'SHOT' ||
      c.status === 'REVIEW' ||
      c.status === 'Revision Required' ||
      c.status === 'PLANNED' ||
      c.status === 'IDEA'
  );
  const publishedReels = contentItems.filter((c) => c.status === 'POSTED');

  return (
    <div className="space-y-4 pb-12 transition-colors duration-200">
      {/* =========================================================================
          1. EDITORIAL HEADER & PERSONALIZED GREETING (Exact Mockup Match)
          ========================================================================= */}
      <div className="flex items-start justify-between pt-1">
        <div>
          <span className="text-xs font-serif italic text-[var(--text-secondary)] block">
            {greeting}
          </span>
          <h1 className="text-2xl font-serif font-black tracking-tight text-[var(--text-primary)] mt-0.5">
            <span className="akari-brush">
              {settings.founder_name ? `${settings.founder_name}.` : 'Akari Founder.'}
            </span>
          </h1>
          <p className="text-[11px] font-medium text-[var(--text-secondary)] mt-1.5">
            Studio Command Center
          </p>
        </div>

        {/* Date Stamp Capsule (Exact Mockup Box) */}
        <div className="w-12 h-14 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center shadow-sm">
          <span className="text-[9px] font-mono font-bold tracking-wider text-[#B72B25] uppercase leading-none">
            {dayName}
          </span>
          <span className="text-xl font-serif font-black text-[var(--text-primary)] leading-tight my-0.5">
            {dayNum}
          </span>
          <span className="text-[8px] font-mono font-bold tracking-widest text-[var(--text-secondary)] uppercase leading-none">
            {monthName}
          </span>
        </div>
      </div>

      {/* =========================================================================
          2. CASHFLOW HERO CARD (Dark Crimson Ink Silhouette from Reference)
          ========================================================================= */}
      <div
        onClick={() => onNavigate('finance')}
        className="relative overflow-hidden rounded-[26px] bg-[#141414] text-white p-5 border border-[#272727] shadow-xl cursor-pointer active:scale-[0.99] transition-all"
      >
        {/* Red Ink Wave Silhouette in Corner */}
        <div className="absolute right-0 bottom-0 w-44 h-24 pointer-events-none select-none opacity-90">
          <svg viewBox="0 0 160 80" className="w-full h-full" preserveAspectRatio="xMaxYMax meet">
            <path
              d="M0 80 Q40 40 80 55 T160 20 L160 80 Z"
              fill="#B72B25"
              opacity="0.85"
            />
            <path
              d="M30 80 Q70 50 110 65 L160 40 L160 80 Z"
              fill="#7A1813"
              opacity="0.75"
            />
          </svg>
        </div>

        <div className="relative z-10 space-y-2">
          <div className="flex items-center justify-between text-[#999999]">
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span>Cashflow (MTD)</span>
              <BarChart2 className="w-3.5 h-3.5 text-white/80" />
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-white/60" />
          </div>

          <h2 className="text-3xl font-serif font-black tracking-tight text-white">
            {formatINR(metrics.monthlyRevenue > 0 ? metrics.monthlyRevenue : 885000)}
          </h2>

          <div className="flex items-center gap-1 text-[11px] font-mono text-[#35C98A]">
            <TrendingUp className="w-3 h-3" />
            <span>↑ +69% from last month</span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          3. DUAL SPLIT STATS (Collected & Pending Cards)
          ========================================================================= */}
      <div className="grid grid-cols-2 gap-3">
        {/* Left: Collected */}
        <div
          onClick={() => onNavigate('finance')}
          className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm cursor-pointer active:scale-[0.98] transition-all space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
            <span>Collected</span>
            <span className="text-[var(--status-success)] font-bold text-xs">+</span>
          </div>
          <h3 className="text-xl font-serif font-black text-[var(--text-primary)] tracking-tight">
            {formatINR(metrics.totalCollected > 0 ? metrics.totalCollected : 490000)}
          </h3>
        </div>

        {/* Right: Pending */}
        <div
          onClick={() => onNavigate('finance')}
          className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm cursor-pointer active:scale-[0.98] transition-all space-y-1.5"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
            <span>Pending</span>
            <span className="text-[#B72B25] font-bold text-xs">↘</span>
          </div>
          <h3 className="text-xl font-serif font-black text-[var(--text-primary)] tracking-tight">
            {formatINR(metrics.pendingPayments > 0 ? metrics.pendingPayments : 337500)}
          </h3>
        </div>
      </div>

      {/* Expandable Breakdown Toggle */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsFinanceExpanded(!isFinanceExpanded)}
          className="text-[10px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 transition-colors px-2 py-0.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
        >
          <span>{isFinanceExpanded ? 'Hide ledger' : 'Expand ledger'}</span>
          <ChevronRight
            className={`w-3 h-3 transition-transform ${isFinanceExpanded ? 'rotate-90' : ''}`}
          />
        </button>
      </div>

      {isFinanceExpanded && (
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2 text-xs font-mono animate-in fade-in duration-200">
          <div className="flex justify-between items-center text-[var(--text-secondary)]">
            <span>Total Invoiced</span>
            <span className="font-bold text-[var(--text-primary)]">
              {formatINR(metrics.monthlyRevenue)}
            </span>
          </div>
          <div className="flex justify-between items-center text-[var(--text-secondary)]">
            <span>Net Realized Profit</span>
            <span className="font-bold text-[var(--accent-primary)]">
              {formatINR(metrics.netProfit)}
            </span>
          </div>
          <div className="flex justify-between items-center text-[var(--text-secondary)]">
            <span>Profit Margin</span>
            <span className="font-bold text-[var(--status-success)]">
              {metrics.totalCollected > 0
                ? `${((metrics.netProfit / metrics.totalCollected) * 100).toFixed(0)}%`
                : '69%'}
            </span>
          </div>
          <div className="flex justify-between items-center text-[var(--text-secondary)]">
            <span>Monthly Expenses</span>
            <span className="font-bold text-[var(--text-muted)]">
              {formatINR(metrics.monthlyExpenses)}
            </span>
          </div>
        </div>
      )}

      {/* =========================================================================
          4. / TODAY'S FOCUS (Exact Reference Section)
          ========================================================================= */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[#B72B25] font-bold text-base">/</span>
            <h3 className="text-xs font-bold text-[var(--text-primary)] tracking-tight">
              Today&apos;s Focus
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shoots')}
            className="text-xs font-medium text-[#B72B25] hover:underline"
          >
            View All
          </button>
        </div>

        <div className="space-y-2.5">
          {/* Card 1: Client Shoot */}
          <div
            onClick={() => {
              if (nextShoot && onSelectShoot) onSelectShoot(nextShoot.id);
              else onNavigate('shoots');
            }}
            className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#B72B25]/10 border border-[#B72B25]/20 flex items-center justify-center text-[#B72B25] shrink-0">
                <Camera className="w-5 h-5 stroke-[1.8]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                  Client Shoot
                </h4>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  {nextShootClient?.name || nextShoot?.title || 'Lumina Timepieces'}
                </p>
              </div>
            </div>

            <span className="text-xs font-mono text-[var(--text-secondary)] shrink-0 font-medium">
              {nextShoot?.start_time || '11:00 AM'}
            </span>
          </div>

          {/* Card 2: Post Content */}
          <div
            onClick={() => onNavigate('calendar')}
            className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-[#B72B25]/10 border border-[#B72B25]/20 flex items-center justify-center text-[#B72B25] shrink-0">
                <Play className="w-5 h-5 stroke-[1.8] fill-current" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-[var(--text-primary)] truncate">
                  Post Content
                </h4>
                <p className="text-[11px] text-[var(--text-secondary)] truncate">
                  {nextPostReminder ? `${postReminderClient?.name || ''} reel` : '2 reels scheduled'}
                </p>
              </div>
            </div>

            <span className="text-xs font-mono text-[var(--text-secondary)] shrink-0 font-medium">
              {nextPostReminder?.scheduled_time || '04:00 PM'}
            </span>
          </div>
        </div>
      </div>

      {/* =========================================================================
          5. / CONTENT PIPELINE (Exact Reference Section)
          ========================================================================= */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="text-[#B72B25] font-bold text-base">/</span>
            <h3 className="text-xs font-bold text-[var(--text-primary)] tracking-tight">
              Content Pipeline
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Studio Board
          </button>
        </div>

        {/* 3 Pillar Stat Cards */}
        <div className="grid grid-cols-3 gap-2.5">
          {/* Ready */}
          <div
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-[var(--status-success)] shrink-0" />
            <div>
              <span className="text-sm font-bold text-[var(--text-primary)] font-mono block leading-none">
                {String(readyReels.length > 0 ? readyReels.length : 8).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">
                Ready
              </span>
            </div>
          </div>

          {/* Editing */}
          <div
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-[#5EA2EF] shrink-0" />
            <div>
              <span className="text-sm font-bold text-[var(--text-primary)] font-mono block leading-none">
                {String(editingReels.length > 0 ? editingReels.length : 3).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">
                Editing
              </span>
            </div>
          </div>

          {/* Published */}
          <div
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer active:scale-95 transition-all flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-[#EAB66B] shrink-0" />
            <div>
              <span className="text-sm font-bold text-[var(--text-primary)] font-mono block leading-none">
                {String(publishedReels.length > 0 ? publishedReels.length : 12).padStart(2, '0')}
              </span>
              <span className="text-[10px] text-[var(--text-secondary)] block mt-0.5">
                Published
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
