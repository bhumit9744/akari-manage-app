'use client';

import React, { useState } from 'react';
import {
  Layers,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  Settings,
  ChevronRight,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';
import { ReelBufferMetrics } from '@/types/database';
import { MobileBottomSheet } from '../mobile/MobileBottomSheet';

export function ReelBufferModule({
  onNavigateToContent,
  onNavigateToShoot,
}: {
  onNavigateToContent?: () => void;
  onNavigateToShoot?: () => void;
}) {
  const { metrics, clients, postingTargets, upsertPostingTarget } = useAkariStore();

  const [selectedClientForTarget, setSelectedClientForTarget] = useState<string | null>(null);
  const [targetForm, setTargetForm] = useState({
    target_type: 'weekly' as 'weekly' | 'monthly',
    target_count: 4,
    preferred_days: ['Tuesday', 'Thursday', 'Saturday'],
  });

  const handleOpenTargetConfig = (clientId: string) => {
    setSelectedClientForTarget(clientId);
    const existing = postingTargets.find((t) => t.client_id === clientId);
    if (existing) {
      setTargetForm({
        target_type: existing.target_type,
        target_count: existing.target_count,
        preferred_days: existing.preferred_days,
      });
    } else {
      setTargetForm({
        target_type: 'weekly',
        target_count: 4,
        preferred_days: ['Tuesday', 'Thursday', 'Saturday'],
      });
    }
  };

  const handleSaveTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientForTarget) return;

    await upsertPostingTarget({
      client_id: selectedClientForTarget,
      target_type: targetForm.target_type,
      target_count: Number(targetForm.target_count),
      preferred_days: targetForm.preferred_days,
    });
    setSelectedClientForTarget(null);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Header & Buffer Rule Notice */}
      <div className="pt-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-success)] animate-pulse" />
          <h2 className="text-sm font-mono font-black tracking-widest text-[var(--text-primary)] uppercase">
            REEL BUFFER MANAGER
          </h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
          Content Runway & Inventory Depletion Safeguard
        </p>

        {/* Studio Buffer Rule Notice */}
        <div className="mt-3 p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] flex items-start gap-2.5 shadow-sm">
          <Sparkles className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-[var(--text-primary)]">Buffer Rule:</strong> Only approved, ready-to-publish reels that are <em>not yet scheduled or posted</em> count as available unscheduled buffer.
          </p>
        </div>
      </div>

      {/* 2. Client Buffer Health Cards */}
      <div className="space-y-3">
        {metrics.reelBufferMetrics.map((buf) => {
          const isHealthy = buf.status === 'Healthy';
          const isCritical = buf.status === 'Critical';

          return (
            <div
              key={buf.client_id}
              className={`p-4 rounded-3xl bg-[var(--bg-surface)] border transition-all space-y-3.5 shadow-sm ${
                isCritical ? 'border-[var(--brand-red)]/50' : 'border-[var(--border-subtle)]'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: buf.brand_color }}
                  />
                  <h3 className="font-bold text-sm text-[var(--text-primary)]">{buf.client_name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                      isHealthy
                        ? 'bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/30'
                        : isCritical
                        ? 'bg-[var(--brand-red)]/15 text-[var(--brand-red)] border-[var(--brand-red)]/30 animate-pulse'
                        : 'bg-[var(--color-warning)]/15 text-[var(--color-warning)] border-[var(--color-warning)]/30'
                    }`}
                  >
                    {buf.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenTargetConfig(buf.client_id)}
                    className="p-1.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-95 shadow-sm"
                  >
                    <Settings className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Main Gauge Numbers */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] text-[var(--text-secondary)] font-medium block">Ready Buffer</span>
                  <span className="text-xl font-black font-mono text-[var(--color-success)] mt-0.5 block">
                    {buf.ready_reel_count}
                  </span>
                  <span className="text-[9px] text-[var(--text-muted)] font-mono">Unscheduled</span>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] text-[var(--text-secondary)] font-medium block">Coverage</span>
                  <span className={`text-xl font-black font-mono mt-0.5 block ${
                    isCritical ? 'text-[var(--brand-red)]' : isHealthy ? 'text-[var(--color-success)]' : 'text-[var(--color-warning)]'
                  }`}>
                    {buf.buffer_coverage_days}d
                  </span>
                  <span className="text-[9px] text-[var(--text-muted)] font-mono">Runway</span>
                </div>

                <div className="p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <span className="text-[10px] text-[var(--text-secondary)] font-medium block">Shortage</span>
                  <span className="text-xl font-black font-mono text-[var(--color-warning)] mt-0.5 block">
                    {buf.buffer_shortage}
                  </span>
                  <span className="text-[9px] text-[var(--text-muted)] font-mono">Needed</span>
                </div>
              </div>

              {/* Pipeline Breakdown Progress */}
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-[11px] text-[var(--text-secondary)] font-medium">
                  <span>Target: {buf.target_count} Reels / {buf.target_type === 'weekly' ? 'Week' : 'Month'}</span>
                  <span>Pipeline: {buf.in_editing_count + buf.awaiting_approval_count}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-[10px] font-mono text-[var(--text-secondary)]">
                  <div className="p-2 rounded-xl bg-[var(--bg-elevated)] text-center border border-[var(--border-subtle)]">
                    <span className="block font-bold text-[var(--color-warning)]">{buf.in_editing_count}</span>
                    <span className="text-[9px]">Editing</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--bg-elevated)] text-center border border-[var(--border-subtle)]">
                    <span className="block font-bold text-[#F5A623]">{buf.awaiting_approval_count}</span>
                    <span className="text-[9px]">Review</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--bg-elevated)] text-center border border-[var(--border-subtle)]">
                    <span className="block font-bold text-[var(--accent-primary)]">{buf.scheduled_count}</span>
                    <span className="text-[9px]">Scheduled</span>
                  </div>
                  <div className="p-2 rounded-xl bg-[var(--bg-elevated)] text-center border border-[var(--border-subtle)]">
                    <span className="block font-bold text-[var(--color-success)]">{buf.posted_count}</span>
                    <span className="text-[9px]">Posted</span>
                  </div>
                </div>
              </div>

              {/* Action Trigger */}
              {isCritical && (
                <div className="pt-1 flex items-center justify-between text-xs">
                  <span className="text-[var(--brand-red)] text-[11px] font-bold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Buffer critically depleted!
                  </span>
                  <button
                    type="button"
                    onClick={onNavigateToShoot}
                    className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-[10px] active:scale-95 shadow-sm"
                  >
                    Schedule Shoot →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Configure Target Sheet */}
      <MobileBottomSheet
        isOpen={Boolean(selectedClientForTarget)}
        onClose={() => setSelectedClientForTarget(null)}
        title="Configure Posting Cadence"
        subtitle={clients.find((c) => c.id === selectedClientForTarget)?.name}
      >
        <form onSubmit={handleSaveTarget} className="space-y-3.5 text-xs">
          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">Pacing Frequency</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTargetForm({ ...targetForm, target_type: 'weekly' })}
                className={`py-2.5 rounded-2xl border text-xs font-bold transition-all ${
                  targetForm.target_type === 'weekly'
                    ? 'bg-[var(--accent-primary)] text-[#09090B] border-[var(--accent-primary)] shadow-sm'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                Weekly Target
              </button>
              <button
                type="button"
                onClick={() => setTargetForm({ ...targetForm, target_type: 'monthly' })}
                className={`py-2.5 rounded-2xl border text-xs font-bold transition-all ${
                  targetForm.target_type === 'monthly'
                    ? 'bg-[var(--accent-primary)] text-[#09090B] border-[var(--accent-primary)] shadow-sm'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                Monthly Target
              </button>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">
              Required Reels Count per {targetForm.target_type === 'weekly' ? 'Week' : 'Month'}
            </label>
            <input
              type="number"
              min="1"
              max="60"
              required
              value={targetForm.target_count}
              onChange={(e) => setTargetForm({ ...targetForm, target_count: Number(e.target.value) })}
              className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-2xl px-3 py-2.5 text-xs text-[var(--text-primary)] font-mono focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>

          <div>
            <label className="text-[11px] font-bold text-[var(--text-secondary)] block mb-1">
              Preferred Publishing Days
            </label>
            <div className="grid grid-cols-4 gap-1.5 font-mono">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                const isSelected = targetForm.preferred_days.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      const next = isSelected
                        ? targetForm.preferred_days.filter((d) => d !== day)
                        : [...targetForm.preferred_days, day];
                      setTargetForm({ ...targetForm, preferred_days: next });
                    }}
                    className={`p-2 rounded-xl text-[10px] font-bold border transition-all ${
                      isSelected
                        ? 'bg-[var(--accent-primary)] text-[#09090B] border-[var(--accent-primary)] shadow-sm'
                        : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                    }`}
                  >
                    {day.substring(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-[var(--accent-primary)] text-[#09090B] font-bold text-xs active:scale-[0.98] transition-all shadow-md"
            >
              Save Posting Target
            </button>
          </div>
        </form>
      </MobileBottomSheet>
    </div>
  );
}
