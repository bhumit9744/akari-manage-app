'use client';

import React from 'react';
import {
  DollarSign,
  Video,
  Layers,
  CheckSquare,
  BarChart3,
  Settings,
  ChevronRight,
  Database,
} from 'lucide-react';
import { MobileBottomSheet } from './MobileBottomSheet';
import { useAkariStore } from '@/lib/data/storage';
import { formatINR } from '@/lib/utils/formatters';

interface MobileMoreSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (module: string) => void;
  currentModule: string;
}

export function MobileMoreSheet({
  isOpen,
  onClose,
  onNavigate,
  currentModule,
}: MobileMoreSheetProps) {
  const { metrics, tasks, isSupabaseConnected } = useAkariStore();

  const pendingTasksCount = tasks.filter((t) => t.status !== 'Done').length;
  const criticalBuffersCount = metrics.reelBufferMetrics.filter((m) => m.status === 'Critical').length;

  const modules = [
    {
      id: 'finance',
      title: 'Finance & Invoicing',
      description: `Revenue, expenses & invoices • ${formatINR(metrics.monthlyRevenue)} MTD`,
      icon: DollarSign,
      color: 'var(--status-success)',
      badge: metrics.pendingPayments > 0 ? `${formatINR(metrics.pendingPayments)} pending` : undefined,
      badgeColor: 'var(--status-warning)',
    },
    {
      id: 'shoots',
      title: 'Shoot Management',
      description: 'Production schedules, crew & equipment checklists',
      icon: Video,
      color: 'var(--accent-primary)',
      badge: metrics.upcomingShootsCount > 0 ? `${metrics.upcomingShootsCount} upcoming` : undefined,
      badgeColor: 'var(--accent-primary)',
    },
    {
      id: 'buffer',
      title: 'Reel Buffer Manager',
      description: 'Client content inventory & burn rate health',
      icon: Layers,
      color: 'var(--accent-secondary)',
      badge: criticalBuffersCount > 0 ? `${criticalBuffersCount} critical` : 'All healthy',
      badgeColor: criticalBuffersCount > 0 ? 'var(--status-danger)' : 'var(--status-success)',
    },
    {
      id: 'tasks',
      title: 'Tasks & Reminders',
      description: 'Production action items & due dates',
      icon: CheckSquare,
      color: 'var(--status-warning)',
      badge: pendingTasksCount > 0 ? `${pendingTasksCount} pending` : undefined,
      badgeColor: 'var(--status-warning)',
    },
    {
      id: 'analytics',
      title: 'Analytics & Reports',
      description: 'Revenue trends, production pace & client metrics',
      icon: BarChart3,
      color: 'var(--status-info)',
      badge: 'Live',
      badgeColor: 'var(--status-info)',
    },
    {
      id: 'settings',
      title: 'Settings & Database',
      description: 'Supabase connection, backup & agency profile',
      icon: Settings,
      color: 'var(--text-secondary)',
      badge: isSupabaseConnected ? 'Cloud Active' : 'Local Storage',
      badgeColor: isSupabaseConnected ? 'var(--status-success)' : 'var(--accent-primary)',
    },
  ];

  const handleSelect = (id: string) => {
    onNavigate(id);
    onClose();
  };

  return (
    <MobileBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Akari Studio Navigation"
      subtitle="Founder Edition Command Modules"
    >
      <div className="space-y-2 pt-1">
        {modules.map((m) => {
          const Icon = m.icon;
          const isCurrent = currentModule === m.id;

          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelect(m.id)}
              className={`w-full p-3.5 rounded-2xl border text-left transition-all btn-press flex items-center justify-between ${
                isCurrent
                  ? 'bg-[var(--accent-primary)]/10 border-[var(--accent-primary)] shadow-sm'
                  : 'bg-[var(--bg-elevated)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0 pr-2">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${m.color} 15%, transparent)`,
                    borderColor: `color-mix(in srgb, ${m.color} 30%, transparent)`,
                    color: m.color,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[var(--text-primary)] truncate">
                      {m.title}
                    </span>
                    {m.badge && (
                      <span
                        className="px-2 py-0.5 text-[9px] font-bold rounded-full border shrink-0"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${m.badgeColor} 15%, transparent)`,
                          borderColor: `color-mix(in srgb, ${m.badgeColor} 30%, transparent)`,
                          color: m.badgeColor,
                        }}
                      >
                        {m.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)] truncate mt-0.5">
                    {m.description}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] shrink-0" />
            </button>
          );
        })}
      </div>

      {/* Cloud & System Status Footer */}
      <div className="mt-4 p-3 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>Storage: {isSupabaseConnected ? 'Supabase PostgreSQL' : 'Local Persistent Engine'}</span>
        </div>
        <span className="text-[10px] font-mono font-bold text-[var(--status-success)]">ACTIVE</span>
      </div>
    </MobileBottomSheet>
  );
}
