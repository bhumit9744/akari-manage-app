import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  Video,
  Film,
  Calendar,
  Clock,
  ArrowRight,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  Camera,
  Clapperboard,
  Send,
  CheckSquare,
  AlertCircle,
  Plus,
  Play,
  MapPin,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { formatINR, formatCompactINR, formatDate } from '@/lib/utils/formatters';
import { useTheme } from '@/context/ThemeContext';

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
  onPlayIntro,
}: DashboardModuleProps) {
  const {
    metrics,
    shoots,
    invoices,
    contentItems,
    socialEvents,
    clients,
    tasks,
    toggleTaskStatus,
    activityLogs,
    settings,
  } = useAkariStore();

  const { theme } = useTheme();
  const [isFinanceExpanded, setIsFinanceExpanded] = useState(false);

  const now = new Date();
  const hr = now.getHours();
  const greeting = hr < 12 ? 'Good morning,' : hr < 17 ? 'Good afternoon,' : 'Good evening,';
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

  // Real urgent / today's task
  const topTask = tasks.find((t) => t.status !== 'Done' && t.status !== 'Cancelled');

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

  // Pending invoices
  const pendingInvoices = invoices.filter(
    (i) => i.status !== 'Paid' && i.outstanding_amount > 0
  );

  return (
    <div className="space-y-4 pb-12 transition-colors duration-200">
      {/* =========================================================================
          1. EDITORIAL HEADER & PERSONALIZED GREETING
          ========================================================================= */}
      <div className="flex items-start justify-between pt-1">
        <div>
          <span className="text-[10px] font-mono tracking-widest uppercase text-[var(--text-secondary)] block">
            {greeting}
          </span>
          <h1 className="text-2xl font-serif font-black tracking-tight text-[var(--text-primary)] mt-0.5">
            {settings.founder_name || 'Founder'}.
          </h1>
          <p className="text-[11px] font-medium text-[var(--text-secondary)] mt-0.5">
            Studio Command Center
          </p>
        </div>

        {/* Date Stamp Capsule */}
        <div className="px-3 py-1.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center shadow-sm">
          <span className="text-[9px] font-mono font-bold tracking-widest text-[#B72B25]">
            {dayName}
          </span>
          <span className="text-lg font-serif font-black text-[var(--text-primary)] leading-none my-0.5">
            {dayNum}
          </span>
          <span className="text-[9px] font-mono font-bold tracking-widest text-[var(--text-secondary)]">
            {monthName}
          </span>
        </div>
      </div>

      {/* =========================================================================
          2. FINANCIAL OVERVIEW — ONE LARGE COLLECTED FIGURE + PENDING + EXPANDABLE
          ========================================================================= */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm transition-all space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B72B25]" />
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-[var(--text-secondary)]">
              CASHFLOW OVERVIEW
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsFinanceExpanded(!isFinanceExpanded)}
            className="text-[10px] font-mono font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center gap-1 active:scale-95 transition-all"
          >
            <span>{isFinanceExpanded ? 'Hide Details' : 'Details'}</span>
            <ChevronRight
              className={`w-3 h-3 transition-transform ${isFinanceExpanded ? 'rotate-90' : ''}`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-0.5">
          {/* 1. Large Collected Revenue Figure */}
          <div
            onClick={() => onNavigate('finance')}
            className="cursor-pointer active:scale-[0.98] transition-all"
          >
            <span className="text-[10px] font-mono text-[var(--status-success)] block font-medium">
              Collected (MTD)
            </span>
            <h2 className="text-2xl font-serif font-black text-[var(--text-primary)] mt-0.5 tracking-tight">
              {formatINR(metrics.totalCollected)}
            </h2>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-mono">
              Realized Cashflow
            </p>
          </div>

          {/* 2. Pending Amount */}
          <div
            onClick={() => onNavigate('finance')}
            className="cursor-pointer active:scale-[0.98] transition-all"
          >
            <span className="text-[10px] font-mono text-[var(--status-warning)] block font-medium">
              Pending Amount
            </span>
            <h2 className="text-2xl font-serif font-black text-[var(--text-primary)] mt-0.5 tracking-tight">
              {formatINR(metrics.pendingPayments)}
            </h2>
            <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-mono">
              {pendingInvoices.length} invoices due
            </p>
          </div>
        </div>

        {/* Expandable Financial Details */}
        {isFinanceExpanded && (
          <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2 text-xs font-mono">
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
                  : '0%'}
              </span>
            </div>
            <div className="flex justify-between items-center text-[var(--text-secondary)]">
              <span>Monthly Expenses</span>
              <span className="font-bold text-[var(--text-muted)]">
                {formatINR(metrics.monthlyExpenses)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="w-full mt-1.5 py-2 rounded-xl bg-[var(--bg-elevated)] text-[var(--text-primary)] text-[11px] font-bold text-center block hover:border-[var(--border-strong)] border border-[var(--border-subtle)] active:scale-[0.98] transition-all"
            >
              Open Full Finance Ledger →
            </button>
          </div>
        )}
      </div>

      {/* =========================================================================
          3. TODAY'S FOCUS: UPCOMING SHOOT, IMPORTANT TASK, POSTING REMINDER
          ========================================================================= */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B72B25]" />
            <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--text-primary)]">
              TODAY&apos;S FOCUS
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[var(--text-secondary)]">
            Priority Queue
          </span>
        </div>

        <div className="space-y-2">
          {/* Focus 1: Upcoming Shoot */}
          {nextShoot ? (
            <div
              onClick={() => {
                if (onSelectShoot) onSelectShoot(nextShoot.id);
                else onNavigate('shoots');
              }}
              className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all shadow-sm hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#B72B25]/15 border border-[#B72B25]/30 flex items-center justify-center text-[#B72B25] shrink-0">
                  <Camera className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[#B72B25]">
                      SHOOT
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)] font-mono">
                      {nextShoot.start_time || '10:00 AM'}
                    </span>
                  </div>
                  <h4 className="text-xs font-serif font-bold text-[var(--text-primary)] truncate">
                    {nextShootClient?.name || nextShoot.title}
                  </h4>
                  <p className="text-[10px] text-[var(--text-secondary)] truncate">
                    {nextShoot.location || 'Studio Set'}
                  </p>
                </div>
              </div>

              <div className="w-7 h-7 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0 ml-2">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ) : (
            <div
              onClick={() => onOpenQuickAdd?.('shoot')}
              className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all text-xs"
            >
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Camera className="w-4 h-4 stroke-[1.5]" />
                <span>No shoots scheduled today</span>
              </div>
              <span className="text-[10px] font-mono text-[#B72B25] font-bold">+ Schedule</span>
            </div>
          )}

          {/* Focus 2: Important Task */}
          {topTask ? (
            <div
              onClick={() => onNavigate('tasks')}
              className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all shadow-sm hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleTaskStatus(topTask.id);
                  }}
                  className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--accent-primary)] shrink-0 active:scale-90 transition-transform"
                >
                  <CheckSquare className="w-4 h-4 stroke-[2]" />
                </button>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                      TASK • {topTask.priority}
                    </span>
                    <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                      Due {formatDate(topTask.due_date)}
                    </span>
                  </div>
                  <h4 className="text-xs font-serif font-bold text-[var(--text-primary)] truncate">
                    {topTask.title}
                  </h4>
                  <p className="text-[10px] text-[var(--text-secondary)] truncate">
                    {topTask.category}
                  </p>
                </div>
              </div>

              <div className="w-7 h-7 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0 ml-2">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ) : (
            <div
              onClick={() => onOpenQuickAdd?.('task')}
              className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all text-xs"
            >
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <CheckSquare className="w-4 h-4 stroke-[1.5]" />
                <span>All focus tasks completed</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--accent-primary)] font-bold">+ New Task</span>
            </div>
          )}

          {/* Focus 3: Posting Reminder */}
          {nextPostReminder ? (
            <div
              onClick={() => onNavigate('calendar')}
              className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all shadow-sm hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[var(--status-info)]/15 border border-[var(--status-info)]/30 flex items-center justify-center text-[var(--status-info)] shrink-0">
                  <Send className="w-4 h-4 stroke-[2]" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-[var(--status-info)]">
                      POSTING REMINDER
                    </span>
                    <span className="text-[10px] text-[var(--text-secondary)] font-mono">
                      {nextPostReminder.scheduled_time || '19:00'}
                    </span>
                  </div>
                  <h4 className="text-xs font-serif font-bold text-[var(--text-primary)] truncate">
                    {postReminderClient?.name || nextPostReminder.title}
                  </h4>
                  <p className="text-[10px] text-[var(--text-secondary)] truncate">
                    {nextPostReminder.platform} • {nextPostReminder.content_type}
                  </p>
                </div>
              </div>

              <div className="w-7 h-7 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0 ml-2">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          ) : (
            <div
              onClick={() => onNavigate('calendar')}
              className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] flex items-center justify-between cursor-pointer active:scale-[0.99] transition-all text-xs"
            >
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Send className="w-4 h-4 stroke-[1.5]" />
                <span>No posts scheduled today</span>
              </div>
              <span className="text-[10px] font-mono text-[var(--status-info)] font-bold">+ Schedule</span>
            </div>
          )}
        </div>
      </div>

      {/* =========================================================================
          4. CONTENT PIPELINE PULSE (READY, EDITING, PUBLISHED)
          ========================================================================= */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B72B25]" />
            <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--text-primary)]">
              CONTENT PIPELINE
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-0.5"
          >
            Studio Board <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {/* 1. Ready Reels */}
          <div
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer active:scale-95 transition-all text-center space-y-1 hover:border-[var(--border-strong)]"
          >
            <span className="text-[9.5px] font-mono font-bold text-[var(--status-success)] uppercase block">
              Ready
            </span>
            <span className="text-2xl font-serif font-black text-[var(--text-primary)] block leading-none">
              {readyReels.length}
            </span>
            <span className="text-[9px] text-[var(--text-secondary)] font-mono block">
              Approved
            </span>
          </div>

          {/* 2. Editing Reels */}
          <div
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer active:scale-95 transition-all text-center space-y-1 hover:border-[var(--border-strong)]"
          >
            <span className="text-[9.5px] font-mono font-bold text-[var(--accent-primary)] uppercase block">
              Editing
            </span>
            <span className="text-2xl font-serif font-black text-[var(--text-primary)] block leading-none">
              {editingReels.length}
            </span>
            <span className="text-[9px] text-[var(--text-secondary)] font-mono block">
              In Progress
            </span>
          </div>

          {/* 3. Published Reels */}
          <div
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] cursor-pointer active:scale-95 transition-all text-center space-y-1 hover:border-[var(--border-strong)]"
          >
            <span className="text-[9.5px] font-mono font-bold text-[var(--text-secondary)] uppercase block">
              Published
            </span>
            <span className="text-2xl font-serif font-black text-[var(--text-primary)] block leading-none">
              {publishedReels.length}
            </span>
            <span className="text-[9px] text-[var(--text-secondary)] font-mono block">
              Live Feeds
            </span>
          </div>
        </div>

        {/* Thumbnail Preview Strip */}
        {contentItems.length > 0 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar pt-1">
            {contentItems.slice(0, 6).map((reel) => {
              const client = getClient(reel.client_id);
              return (
                <div
                  key={reel.id}
                  onClick={() => {
                    if (onSelectContent) onSelectContent(reel.id);
                    else onNavigate('content');
                  }}
                  className="min-w-[105px] max-w-[105px] rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shrink-0 cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="relative aspect-[9/13] bg-black overflow-hidden">
                    <img
                      src={
                        reel.media_url ||
                        'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=400&auto=format&fit=crop&q=80'
                      }
                      alt={reel.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/favicon.png';
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                    <div className="absolute top-1.5 left-1.5 px-1 py-0.5 rounded bg-black/60 text-[8px] font-mono text-white">
                      {reel.content_type}
                    </div>
                    <div className="absolute bottom-1.5 left-1.5 right-1.5">
                      <span className="text-[9px] font-bold text-white truncate block">
                        {client?.name || reel.title}
                      </span>
                      <span className="text-[8px] font-mono text-[#A78BFA] block truncate">
                        {reel.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* =========================================================================
          5. RECENT ACTIVITY — LATEST 3 RELEVANT LOGS ONLY
          ========================================================================= */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B72B25]" />
            <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--text-primary)]">
              STUDIO LOGS
            </h3>
          </div>
          <span className="text-[10px] font-mono text-[var(--text-secondary)]">
            Audit Stream
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2.5">
          {activityLogs.slice(0, 3).map((act) => (
            <div
              key={act.id}
              className="flex items-start justify-between text-xs pb-2 border-b border-[var(--border-subtle)]/50 last:border-none last:pb-0"
            >
              <div className="space-y-0.5 pr-2">
                <span className="font-bold text-[var(--text-primary)] block">
                  {act.action}
                </span>
                <span className="text-[11px] text-[var(--text-secondary)] block">
                  {act.details}
                </span>
              </div>
              <span className="text-[10px] font-mono text-[var(--text-muted)] shrink-0">
                {new Date(act.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
