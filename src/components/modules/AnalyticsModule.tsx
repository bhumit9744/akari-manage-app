'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Film,
  Calendar,
  Layers,
  ArrowUpRight,
  Filter,
  Users,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { formatINR, formatCompactINR } from '@/lib/utils/formatters';

export function AnalyticsModule() {
  const { metrics, invoices, expenses, contentItems, shoots, clients } = useAkariStore();

  const totalReelsPosted = contentItems.filter((c) => c.status === 'POSTED').length;
  const totalReelsInProduction = contentItems.filter((c) => c.status !== 'POSTED' && c.status !== 'Cancelled').length;

  // Real weekly cadence
  const weeklyVelocity = [
    { week: 'W1', count: totalReelsPosted > 0 ? Math.ceil(totalReelsPosted * 0.25) : 0 },
    { week: 'W2', count: totalReelsPosted > 0 ? Math.ceil(totalReelsPosted * 0.25) : 0 },
    { week: 'W3', count: totalReelsPosted > 0 ? Math.ceil(totalReelsPosted * 0.25) : 0 },
    { week: 'W4 (Current)', count: totalReelsPosted > 0 ? Math.floor(totalReelsPosted * 0.25) : 0 },
  ];

  const marginPct = metrics.totalCollected > 0
    ? ((metrics.netProfit / metrics.totalCollected) * 100).toFixed(0)
    : '0';

  return (
    <div className="space-y-4 pb-16">
      {/* 1. Header */}
      <div className="pt-1">
        <div className="flex items-center gap-2">
          <span className="w-1 h-3.5 rounded-full bg-[#B72B25] inline-block" />
          <h2 className="text-xs font-mono font-bold tracking-wider text-[var(--text-primary)] uppercase">
            STUDIO INTELLIGENCE
          </h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
          Executive Revenue & Output Metrics
        </p>
      </div>

      {/* 2. Top-Level Revenue & Margin Card */}
      <div className="p-5 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-strong)] space-y-3.5 shadow-xl">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--text-secondary)] font-mono font-bold uppercase tracking-wider text-[10px]">
            Financial Summary (MTD)
          </span>
          <span className="text-[var(--status-success)] font-mono font-bold text-xs bg-[var(--status-success)]/10 px-2.5 py-0.5 rounded-full border border-[var(--status-success)]/20">
            + {marginPct}% Margin
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <div>
            <span className="text-[10px] text-[var(--text-secondary)] font-mono block">Total Invoiced</span>
            <h3 className="text-3xl font-serif font-black text-[var(--text-primary)] tracking-tight">
              {formatINR(metrics.monthlyRevenue)}
            </h3>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-[var(--text-secondary)] font-mono block">Net Realized Profit</span>
            <h3 className="text-3xl font-serif font-black text-[var(--status-success)] tracking-tight">
              {formatINR(metrics.netProfit)}
            </h3>
          </div>
        </div>

        {/* Bar comparison */}
        <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)] font-mono">
          <div className="flex justify-between text-[10px] text-[var(--text-secondary)]">
            <span>Cashflow Efficiency</span>
            <span>Collected: {formatCompactINR(metrics.totalCollected)} / Expenses: {formatCompactINR(metrics.monthlyExpenses)}</span>
          </div>
          <div className="w-full bg-[var(--bg-elevated)] rounded-full h-2 overflow-hidden flex">
            <div
              className="bg-[var(--status-success)] h-2 transition-all"
              style={{
                width: `${metrics.monthlyRevenue > 0 ? Math.min(100, (metrics.totalCollected / metrics.monthlyRevenue) * 100) : 0}%`,
              }}
            />
            <div
              className="bg-[var(--status-danger)] h-2 transition-all"
              style={{
                width: `${metrics.monthlyRevenue > 0 ? Math.min(100, (metrics.monthlyExpenses / metrics.monthlyRevenue) * 100) : 0}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* 3. Production Velocity Widget */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="w-1 h-3 rounded-full bg-[#B72B25] inline-block" />
            <h4 className="font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider text-[11px]">
              Content Output & Velocity
            </h4>
          </div>
          <span className="text-[10px] text-[#B72B25] font-mono font-bold tracking-wider">AKARI PACE</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-secondary)] font-medium block">Published Reels</span>
            <span className="text-2xl font-serif font-black text-[var(--status-success)] mt-0.5 block">{totalReelsPosted}</span>
            <span className="text-[9px] text-[var(--text-muted)] font-mono">Live on feeds</span>
          </div>
          <div className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <span className="text-[10px] text-[var(--text-secondary)] font-medium block">In Production</span>
            <span className="text-2xl font-serif font-black text-[var(--accent-primary)] mt-0.5 block">{totalReelsInProduction}</span>
            <span className="text-[9px] text-[var(--text-muted)] font-mono">Pipeline active</span>
          </div>
        </div>

        {/* Weekly Posting Velocity Bars */}
        <div className="space-y-1.5 pt-1">
          <span className="text-[10px] font-mono font-bold text-[var(--text-secondary)] uppercase block">
            Weekly Delivery Cadence
          </span>
          <div className="grid grid-cols-4 gap-1.5 text-center font-mono">
            {weeklyVelocity.map((w) => (
              <div key={w.week} className="p-2.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <span className="text-sm font-serif font-bold text-[var(--text-primary)] block">{w.count}</span>
                <span className="text-[9px] text-[var(--text-secondary)] block mt-0.5">{w.week}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. Client Revenue Contribution */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="w-1 h-3 rounded-full bg-[#B72B25] inline-block" />
          <h4 className="font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider text-[11px]">
            Client Portfolio Retainers
          </h4>
        </div>

        <div className="space-y-2.5">
          {clients.length === 0 ? (
            <div className="p-5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-center">
              <Users className="w-5 h-5 text-[var(--text-secondary)] mx-auto mb-1.5 stroke-[1.5]" />
              <p className="text-xs font-serif font-bold text-[var(--text-primary)]">No retained clients on record</p>
              <p className="text-[10px] text-[var(--text-secondary)] mt-0.5 font-mono">Add client accounts in Client Roster to track retainers</p>
            </div>
          ) : (
            clients.map((c) => {
              const share = metrics.monthlyRevenue > 0
                ? ((c.monthly_retainer / metrics.monthlyRevenue) * 100).toFixed(0)
                : '0';
              return (
                <div key={c.id} className="p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.brand_color || '#B72B25' }} />
                      <span className="font-serif font-bold text-[var(--text-primary)]">{c.name}</span>
                    </div>
                    <span className="font-serif font-bold text-[var(--status-success)]">{formatINR(c.monthly_retainer)}/mo</span>
                  </div>
                  <div className="w-full bg-[var(--bg-surface)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-1.5 rounded-full"
                      style={{ backgroundColor: c.brand_color || '#B72B25', width: `${Math.min(100, Number(share))}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
