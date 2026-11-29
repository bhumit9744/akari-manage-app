'use client';

import React, { useState } from 'react';
import {
  TrendingUp,
  DollarSign,
  AlertCircle,
  Video,
  Film,
  Calendar,
  Users,
  Clock,
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Layers,
  ArrowRight,
  Plus,
  Play,
  Share2,
  Briefcase,
  MapPin,
  Eye,
  Check,
  Send,
  Camera,
  Clapperboard,
  BarChart3,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { formatINR, formatCompactINR, formatDate } from '@/lib/utils/formatters';
import { useTheme } from '@/context/ThemeContext';

interface DashboardModuleProps {
  onNavigate: (module: string) => void;
  onOpenQuickAdd: (action: 'client' | 'shoot' | 'content' | 'invoice' | 'task') => void;
  onSelectShoot?: (shootId: string) => void;
  onSelectContent?: (contentId: string) => void;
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
    invoices,
    contentItems,
    socialEvents,
    clients,
    tasks,
    settings,
  } = useAkariStore();

  const { theme } = useTheme();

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

  // Real pending invoices (unpaid or partially paid)
  const pendingInvoices = invoices.filter(
    (i) => i.status !== 'Paid' && i.outstanding_amount > 0
  );

  // In production count
  const inProductionCount = contentItems.filter(
    (c) => c.status !== 'POSTED' && c.status !== 'Cancelled'
  ).length;

  const founderName = settings?.founder_name || 'Founder';

  return (
    <div className="space-y-4 pb-20">
      {/* =========================================================================
          HERO SECTION — DYNAMIC ACCORDING TO THEME
          ========================================================================= */}
      {theme === 'light' ? (
        /* LIGHT THEME HERO */
        <div className="relative pt-2 pb-1 overflow-hidden">
          {/* Japanese Torii Gate & Crimson Sun Landscape Art */}
          <div className="absolute right-0 top-0 w-44 h-36 pointer-events-none select-none">
            <svg viewBox="0 0 200 160" className="w-full h-full" preserveAspectRatio="xMaxYMin meet">
              <circle cx="150" cy="52" r="32" fill="#B72B25" opacity="0.9" />
              <path
                d="M40 145 Q90 90 140 110 T200 130 L200 160 L40 160 Z"
                fill="#CFC9BE"
                opacity="0.5"
              />
              <path
                d="M80 150 Q130 100 170 120 L200 145 L200 160 L80 160 Z"
                fill="#8C8275"
                opacity="0.35"
              />
              <g fill="#171717" transform="translate(138, 56) scale(0.68)">
                <path d="M-5 4 Q25 -2 55 4 Q45 2 25 1 Q5 2 -5 4 Z" />
                <rect x="2" y="8" width="46" height="3.2" rx="0.5" />
                <rect x="8" y="4" width="4" height="34" rx="0.8" />
                <rect x="38" y="4" width="4" height="34" rx="0.8" />
                <rect x="23.5" y="4" width="3" height="4.5" />
                <rect x="6" y="37" width="8" height="2" rx="0.5" />
                <rect x="36" y="37" width="8" height="2" rx="0.5" />
              </g>
            </svg>
          </div>

          <div className="relative z-10">
            <span className="text-[11px] font-mono font-bold tracking-widest text-[#77736B] uppercase block">
              {dayName}, {dayNum} {monthName}
            </span>
            <div className="relative inline-block mt-1">
              <h1 className="text-3xl font-serif font-black tracking-tight text-[#171717] leading-tight">
                Good day,{' '}
                <span className="relative inline-block">
                  {founderName}.
                  <svg
                    viewBox="0 0 120 12"
                    className="absolute -bottom-1 left-0 w-full h-2.5 text-[#B72B25] fill-current"
                    preserveAspectRatio="none"
                  >
                    <path d="M2,6 Q30,1 65,7 T118,5 Q90,11 50,8 T2,6 Z" />
                  </svg>
                </span>
              </h1>
            </div>
            <p className="text-xs font-serif italic text-[#77736B] mt-1.5 font-medium">
              Create. Shoot. Deliver. Grow.
            </p>
          </div>
        </div>
      ) : (
        /* DARK THEME HERO */
        <div className="relative pt-2 pb-1 overflow-hidden">
          <div className="absolute right-0 top-0 w-44 h-36 pointer-events-none opacity-40 select-none overflow-hidden">
            <svg viewBox="0 0 200 150" className="w-full h-full">
              <circle cx="150" cy="50" r="36" fill="#B72B25" opacity="0.85" />
              <path
                d="M60 130 Q110 70 160 100 T210 120 L210 150 L60 150 Z"
                fill="#272727"
                opacity="0.4"
              />
            </svg>
          </div>

          <div className="relative z-10 flex items-start justify-between">
            <div>
              <span className="text-xs font-mono tracking-wider text-[var(--text-secondary)] block">
                {greeting}
              </span>
              <div className="relative inline-block mt-0.5">
                <h1 className="text-3xl font-serif font-black tracking-tight text-[var(--text-primary)]">
                  {founderName}.
                </h1>
                <svg
                  viewBox="0 0 120 12"
                  className="w-28 h-2.5 text-[#B72B25] fill-current -mt-0.5"
                  preserveAspectRatio="none"
                >
                  <path d="M2,6 Q30,1 60,7 T118,5 Q90,11 50,8 T2,6 Z" />
                </svg>
              </div>
              <p className="text-[10px] font-mono tracking-[0.2em] text-[var(--text-secondary)] uppercase mt-1">
                STUDIO COMMAND CENTER
              </p>
            </div>

            <div className="text-right flex flex-col items-center justify-center min-w-[48px] select-none">
              <span className="text-[10px] font-mono font-bold tracking-widest text-[var(--text-secondary)]">
                {dayName}
              </span>
              <span className="text-3xl font-serif font-black text-[var(--text-primary)] leading-none my-0.5">
                {dayNum}
              </span>
              <span className="text-[10px] font-mono font-bold tracking-widest text-[var(--text-secondary)]">
                {monthName}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          FINANCIAL SECTION — 100% REAL DATABASE METRICS
          ========================================================================= */}
      {theme === 'light' ? (
        /* LIGHT THEME: DUAL CARD FINANCIAL OVERVIEW */
        <div className="grid grid-cols-2 gap-3">
          {/* Card 1: Monthly Revenue */}
          <div
            onClick={() => onNavigate('finance')}
            className="p-4 rounded-3xl bg-white border border-[#E7E4DD] shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <span className="text-[9.5px] font-mono font-bold tracking-widest uppercase text-[#77736B] block">
              MONTHLY REVENUE
            </span>
            <h2 className="text-2xl font-serif font-black text-[#171717] mt-1.5 tracking-tight">
              {formatINR(metrics.monthlyRevenue)}
            </h2>
            <div className="flex items-center gap-1 mt-1 text-[10.5px] text-[#1E8E5A] font-medium font-mono">
              {metrics.monthlyRevenue > 0 ? (
                <>
                  <span>Realized</span>
                  <span className="text-[#77736B] font-sans">this month</span>
                </>
              ) : (
                <span className="text-[#77736B] font-sans">No invoices yet</span>
              )}
            </div>
          </div>

          {/* Card 2: Net Profit with Ink Mountain Wave Art & Arrow */}
          <div
            onClick={() => onNavigate('finance')}
            className="relative overflow-hidden p-4 rounded-3xl bg-white border border-[#E7E4DD] shadow-sm cursor-pointer active:scale-[0.98] transition-all"
          >
            <div className="absolute right-0 bottom-0 w-24 h-20 pointer-events-none select-none opacity-85">
              <svg viewBox="0 0 100 80" className="w-full h-full" preserveAspectRatio="xMaxYMax meet">
                <path
                  d="M10 80 Q35 45 60 60 T100 30 L100 80 Z"
                  fill="#B72B25"
                  opacity="0.85"
                />
                <path
                  d="M30 80 Q55 55 80 65 L100 50 L100 80 Z"
                  fill="#7A1813"
                  opacity="0.75"
                />
              </svg>
            </div>

            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <span className="text-[9.5px] font-mono font-bold tracking-widest uppercase text-[#77736B] block">
                  NET PROFIT
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#171717]" />
              </div>
              <h2 className="text-2xl font-serif font-black text-[#171717] mt-1.5 tracking-tight">
                {formatINR(metrics.netProfit)}
              </h2>
              <div className="flex items-center gap-1 mt-1 text-[10.5px] text-[#7050D8] font-bold font-mono">
                <BarChart3 className="w-3 h-3" />
                <span>
                  Margin {metrics.totalCollected > 0 ? `${((metrics.netProfit / metrics.totalCollected) * 100).toFixed(0)}%` : '0%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* DARK THEME: SINGLE BOLD HERO REVENUE CARD WITH MOUNTAIN SILHOUETTE & RISING SUN */
        <div
          onClick={() => onNavigate('finance')}
          className="relative overflow-hidden rounded-[28px] bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5 shadow-2xl cursor-pointer active:scale-[0.99] transition-all"
        >
          <div className="absolute right-0 bottom-0 w-48 h-full pointer-events-none select-none">
            <svg viewBox="0 0 200 130" className="w-full h-full" preserveAspectRatio="xMaxYMax meet">
              <circle cx="135" cy="58" r="34" fill="#B72B25" />
              <path
                d="M0 130 L55 95 L95 115 L140 70 L175 105 L200 90 L200 130 Z"
                fill="#080808"
                opacity="0.95"
              />
              <path
                d="M30 130 L80 105 L125 125 L165 92 L200 120 L200 130 Z"
                fill="#141414"
                opacity="0.85"
              />
            </svg>
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[#B72B25]">
                <BarChart3 className="w-4 h-4 fill-current" />
                <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-[var(--text-secondary)]">
                  MONTHLY REVENUE
                </span>
              </div>

              <div className="w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shadow-sm">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>

            <div className="mt-3">
              <h2 className="text-3xl font-serif font-black tracking-tight text-[var(--text-primary)]">
                {formatINR(metrics.monthlyRevenue)}
              </h2>
              <div className="flex items-center gap-1.5 mt-1.5">
                {metrics.monthlyRevenue > 0 ? (
                  <>
                    <span className="text-xs font-mono font-bold text-[var(--status-success)] flex items-center gap-0.5">
                      Collected {formatCompactINR(metrics.totalCollected)}
                    </span>
                    <span className="text-[11px] text-[var(--text-secondary)]">
                      • {metrics.activeClientsCount} active clients
                    </span>
                  </>
                ) : (
                  <span className="text-[11px] text-[var(--text-secondary)] font-mono">
                    No invoices recorded this month
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          OPERATIONS PULSE — 100% REAL COUNTS (NO HARDCODED VALUES)
          ========================================================================= */}
      {theme === 'light' ? (
        /* LIGHT THEME OPERATIONS: 4 Rounded Clean White Cards */
        <div className="grid grid-cols-4 gap-2">
          {/* 1. Clients */}
          <button
            type="button"
            onClick={() => onNavigate('clients')}
            className="p-3 rounded-2xl bg-white border border-[#E7E4DD] flex flex-col items-center justify-center text-center shadow-sm active:scale-95 transition-transform"
          >
            <Users className="w-5 h-5 text-[#7050D8] stroke-[1.8] mb-1.5" />
            <span className="text-lg font-serif font-black text-[#171717] leading-none">
              {metrics.activeClientsCount}
            </span>
            <span className="text-[9.5px] font-medium text-[#77736B] mt-1 leading-tight">
              Active Clients
            </span>
          </button>

          {/* 2. Shoots */}
          <button
            type="button"
            onClick={() => onNavigate('shoots')}
            className="p-3 rounded-2xl bg-white border border-[#E7E4DD] flex flex-col items-center justify-center text-center shadow-sm active:scale-95 transition-transform"
          >
            <Video className="w-5 h-5 text-[#7050D8] stroke-[1.8] mb-1.5" />
            <span className="text-lg font-serif font-black text-[#171717] leading-none">
              {metrics.upcomingShootsCount}
            </span>
            <span className="text-[9.5px] font-medium text-[#77736B] mt-1 leading-tight">
              Shoots
            </span>
          </button>

          {/* 3. In Production */}
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="p-3 rounded-2xl bg-white border border-[#E7E4DD] flex flex-col items-center justify-center text-center shadow-sm active:scale-95 transition-transform"
          >
            <Clapperboard className="w-5 h-5 text-[#7050D8] stroke-[1.8] mb-1.5" />
            <span className="text-lg font-serif font-black text-[#171717] leading-none">
              {inProductionCount}
            </span>
            <span className="text-[9.5px] font-medium text-[#77736B] mt-1 leading-tight">
              In Production
            </span>
          </button>

          {/* 4. Scheduled Posts */}
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="p-3 rounded-2xl bg-white border border-[#E7E4DD] flex flex-col items-center justify-center text-center shadow-sm active:scale-95 transition-transform"
          >
            <Calendar className="w-5 h-5 text-[#B72B25] stroke-[1.8] mb-1.5" />
            <span className="text-lg font-serif font-black text-[#171717] leading-none">
              {metrics.reelsScheduledCount}
            </span>
            <span className="text-[9.5px] font-medium text-[#77736B] mt-1 leading-tight">
              Scheduled Posts
            </span>
          </button>
        </div>
      ) : (
        /* DARK THEME OPERATIONS: 5 Squircle Cards */
        <div className="grid grid-cols-5 gap-2">
          {/* 1. Clients */}
          <button
            type="button"
            onClick={() => onNavigate('clients')}
            className="p-2.5 rounded-2xl bg-[#B72B25]/15 border border-[#B72B25]/35 flex flex-col items-center justify-center text-center active:scale-95 transition-transform shadow-sm"
          >
            <Users className="w-5 h-5 text-[#B72B25] stroke-[2.2] mb-1.5" />
            <span className="text-base font-serif font-black text-[var(--text-primary)] leading-none">
              {metrics.activeClientsCount}
            </span>
            <span className="text-[9.5px] font-medium text-[var(--text-secondary)] mt-1">
              Clients
            </span>
          </button>

          {/* 2. Shoots */}
          <button
            type="button"
            onClick={() => onNavigate('shoots')}
            className="p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center active:scale-95 transition-transform shadow-sm hover:border-[var(--border-strong)]"
          >
            <Camera className="w-5 h-5 text-[var(--text-secondary)] stroke-[2] mb-1.5" />
            <span className="text-base font-serif font-black text-[var(--text-primary)] leading-none">
              {metrics.upcomingShootsCount}
            </span>
            <span className="text-[9.5px] font-medium text-[var(--text-secondary)] mt-1">
              Shoots
            </span>
          </button>

          {/* 3. In Production */}
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center active:scale-95 transition-transform shadow-sm hover:border-[var(--border-strong)]"
          >
            <Clapperboard className="w-5 h-5 text-[var(--text-secondary)] stroke-[2] mb-1.5" />
            <span className="text-base font-serif font-black text-[var(--text-primary)] leading-none">
              {inProductionCount}
            </span>
            <span className="text-[9px] font-medium text-[var(--text-secondary)] mt-1 leading-tight">
              Production
            </span>
          </button>

          {/* 4. Scheduled */}
          <button
            type="button"
            onClick={() => onNavigate('calendar')}
            className="p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center active:scale-95 transition-transform shadow-sm hover:border-[var(--border-strong)]"
          >
            <Send className="w-5 h-5 text-[var(--text-secondary)] stroke-[2] mb-1.5" />
            <span className="text-base font-serif font-black text-[var(--text-primary)] leading-none">
              {metrics.reelsScheduledCount}
            </span>
            <span className="text-[9px] font-medium text-[var(--text-secondary)] mt-1">
              Scheduled
            </span>
          </button>

          {/* 5. Posted */}
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col items-center justify-center text-center active:scale-95 transition-transform shadow-sm hover:border-[var(--border-strong)]"
          >
            <CheckCircle2 className="w-5 h-5 text-[var(--text-secondary)] stroke-[2] mb-1.5" />
            <span className="text-base font-serif font-black text-[var(--text-primary)] leading-none">
              {metrics.reelsPostedCount}
            </span>
            <span className="text-[9.5px] font-medium text-[var(--text-secondary)] mt-1">
              Posted
            </span>
          </button>
        </div>
      )}

      {/* =========================================================================
          SECTION: NEXT SHOOT / TODAY'S SHOOT (DYNAMIC WITH CLEAN EMPTY STATE)
          ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <div className="flex items-center gap-2">
            {theme === 'light' ? (
              <span className="w-2 h-2 rounded-full bg-[#B72B25] inline-block" />
            ) : (
              <span className="w-1 h-3.5 rounded-full bg-[#B72B25] inline-block" />
            )}
            <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--text-primary)]">
              {theme === 'light' ? "TODAY'S SHOOT" : 'NEXT SHOOT'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shoots')}
            className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-0.5"
          >
            View All <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {nextShoot ? (
          /* Real Next Shoot Card */
          <div
            onClick={() => {
              if (onSelectShoot) onSelectShoot(nextShoot.id);
              else onNavigate('shoots');
            }}
            className="p-3.5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-3.5 cursor-pointer active:scale-[0.99] transition-all shadow-sm hover:border-[var(--border-strong)]"
          >
            <div className="relative w-28 h-24 rounded-2xl overflow-hidden bg-black shrink-0 border border-[var(--border-subtle)]">
              <img
                src="https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=600&auto=format&fit=crop&q=80"
                alt="Cinema Camera"
                loading="lazy"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/logo.png';
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <span className="inline-block px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider bg-[#7050D8]/15 text-[#A78BFA] border border-[#7050D8]/30">
                {nextShoot.status}
              </span>

              <h4 className="text-sm font-serif font-bold text-[var(--text-primary)] truncate">
                {nextShootClient?.name || nextShoot.title}
              </h4>

              <div className="space-y-0.5 text-[11px] text-[var(--text-secondary)] font-mono">
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3 h-3 text-[var(--accent-primary)] shrink-0" />
                  <span>{formatDate(nextShoot.shoot_date)}</span>
                  <Clock className="w-3 h-3 text-[var(--accent-primary)] shrink-0 ml-1.5" />
                  <span>{nextShoot.start_time || '10:00 AM'}</span>
                </div>
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin className="w-3 h-3 text-[var(--accent-primary)] shrink-0" />
                  <span className="truncate">{nextShoot.location || 'Studio Location'}</span>
                </div>
              </div>
            </div>

            <div className="w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] shrink-0">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        ) : (
          /* Clean Empty State */
          <div
            onClick={() => onOpenQuickAdd('shoot')}
            className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] flex flex-col items-center justify-center text-center cursor-pointer active:scale-[0.99] transition-all hover:border-[var(--border-strong)]"
          >
            <Camera className="w-6 h-6 text-[var(--text-secondary)] mb-2 stroke-[1.5]" />
            <p className="text-xs font-serif font-bold text-[var(--text-primary)]">
              No upcoming shoots scheduled
            </p>
            <p className="text-[10px] text-[var(--text-secondary)] font-mono mt-0.5 flex items-center gap-1">
              <Plus className="w-3 h-3 text-[#B72B25]" /> Tap here to schedule a production shoot
            </p>
          </div>
        )}
      </div>

      {/* =========================================================================
          SECTION: PAYMENTS / PENDING INVOICES (DYNAMIC WITH CLEAN EMPTY STATE)
          ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <div className="flex items-center gap-2">
            {theme === 'light' ? (
              <span className="w-2 h-2 rounded-full bg-[#B72B25] inline-block" />
            ) : (
              <span className="w-1 h-3.5 rounded-full bg-[#B72B25] inline-block" />
            )}
            <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--text-primary)]">
              {theme === 'light' ? 'PENDING INVOICES' : 'PAYMENTS'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('finance')}
            className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-0.5"
          >
            {theme === 'light' ? 'View All' : 'Manage'} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {pendingInvoices.length > 0 ? (
          <div className="space-y-2">
            {pendingInvoices.slice(0, 2).map((inv) => {
              const client = getClient(inv.client_id);
              const progressPct = inv.amount > 0 ? Math.min(100, (inv.amount_paid / inv.amount) * 100) : 0;
              return (
                <div
                  key={inv.id}
                  onClick={() => onNavigate('finance')}
                  className="p-3.5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-2 cursor-pointer active:scale-[0.99] transition-all shadow-sm hover:border-[var(--border-strong)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-serif font-black shadow-sm border"
                        style={{
                          backgroundColor: client?.brand_color ? `${client.brand_color}15` : 'var(--bg-elevated)',
                          borderColor: client?.brand_color ? `${client.brand_color}35` : 'var(--border-subtle)',
                          color: client?.brand_color || 'var(--text-primary)',
                        }}
                      >
                        {client?.name ? client.name.charAt(0) : '₹'}
                      </div>
                      <div>
                        <h4 className="text-xs font-serif font-bold text-[var(--text-primary)]">
                          {client?.name || 'Client Invoice'}
                        </h4>
                        <p className="text-[10px] font-mono text-[var(--text-secondary)] mt-0.5">
                          {inv.invoice_number}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <span className="text-xs font-serif font-bold text-[var(--text-primary)] block">
                          {formatINR(inv.outstanding_amount)}
                        </span>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                            inv.status === 'Partially Paid'
                              ? 'bg-[#EAB66B]/15 text-[#EAB66B] border border-[#EAB66B]/30'
                              : 'bg-[#7050D8]/15 text-[#A78BFA] border border-[#7050D8]/30'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
                    </div>
                  </div>

                  {inv.status === 'Partially Paid' && (
                    <div className="w-full bg-[var(--bg-elevated)] rounded-full h-1.5 overflow-hidden">
                      <div
                        className="h-1.5 rounded-full bg-gradient-to-r from-[var(--accent-primary)] to-[#C4B5FD]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* Clean Empty State */
          <div
            onClick={() => onOpenQuickAdd('invoice')}
            className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] flex flex-col items-center justify-center text-center cursor-pointer active:scale-[0.99] transition-all hover:border-[var(--border-strong)]"
          >
            <DollarSign className="w-6 h-6 text-[var(--text-secondary)] mb-2 stroke-[1.5]" />
            <p className="text-xs font-serif font-bold text-[var(--text-primary)]">
              All client invoices settled
            </p>
            <p className="text-[10px] text-[var(--text-secondary)] font-mono mt-0.5 flex items-center gap-1">
              <Plus className="w-3 h-3 text-[#B72B25]" /> Tap here to issue a new client invoice
            </p>
          </div>
        )}
      </div>

      {/* =========================================================================
          SECTION: CONTENT PIPELINE (100% REAL FROM DATABASE WITH CLEAN EMPTY STATE)
          ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <div className="flex items-center gap-2">
            {theme === 'light' ? (
              <span className="w-2 h-2 rounded-full bg-[#B72B25] inline-block" />
            ) : (
              <span className="w-1 h-3.5 rounded-full bg-[#B72B25] inline-block" />
            )}
            <h3 className="text-xs font-mono font-bold tracking-wider uppercase text-[var(--text-primary)]">
              {theme === 'light' ? 'CONTENT IN PROGRESS' : 'CONTENT PIPELINE'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('content')}
            className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-0.5"
          >
            {theme === 'light' ? 'See Pipeline' : 'View Board'} <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {contentItems.length > 0 ? (
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar snap-x snap-mandatory">
            {contentItems.slice(0, 8).map((reel) => {
              const client = getClient(reel.client_id);
              return (
                <div
                  key={reel.id}
                  onClick={() => {
                    if (onSelectContent) onSelectContent(reel.id);
                    else onNavigate('content');
                  }}
                  className="min-w-[130px] max-w-[130px] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] overflow-hidden shrink-0 snap-start cursor-pointer active:scale-95 transition-transform shadow-sm group"
                >
                  <div className="relative aspect-[4/5] bg-black overflow-hidden">
                    <img
                      src={reel.media_url || 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=500&auto=format&fit=crop&q=80'}
                      alt={reel.title}
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/logo.png';
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                    <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-white text-[9px] font-mono">
                      <Play className="w-2.5 h-2.5 fill-current" />
                      <span>{reel.content_type}</span>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2">
                      <span className="block text-center py-1 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider backdrop-blur-md border shadow-sm bg-[#7050D8]/20 border-[#7050D8]/40 text-[#A78BFA]">
                        {reel.status}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Clean Empty State */
          <div
            onClick={() => onOpenQuickAdd('content')}
            className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-subtle)] flex flex-col items-center justify-center text-center cursor-pointer active:scale-[0.99] transition-all hover:border-[var(--border-strong)]"
          >
            <Film className="w-6 h-6 text-[var(--text-secondary)] mb-2 stroke-[1.5]" />
            <p className="text-xs font-serif font-bold text-[var(--text-primary)]">
              No content in production
            </p>
            <p className="text-[10px] text-[var(--text-secondary)] font-mono mt-0.5 flex items-center gap-1">
              <Plus className="w-3 h-3 text-[#B72B25]" /> Tap here to add a new reel idea or deliverable
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
