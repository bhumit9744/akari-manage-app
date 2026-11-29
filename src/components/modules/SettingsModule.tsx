'use client';

import React, { useState } from 'react';
import {
  Settings,
  Database,
  Download,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Globe,
  DollarSign,
  Clock,
  Sparkles,
  Copy,
  Check,
  Play,
} from 'lucide-react';
import { useAkariStore } from '@/lib/data/storage';

export function SettingsModule({ onPlayIntro }: { onPlayIntro?: () => void } = {}) {
  const {
    settings,
    isSupabaseConnected,
    updateSettings,
    resetToDemoData,
    clearAllData,
    exportDataJSON,
    importDataJSON,
  } = useAkariStore();

  const [copiedMigration, setCopiedMigration] = useState(false);

  const handleClearData = async () => {
    if (confirm('Clear all mock records and reset database to empty production state?')) {
      await clearAllData();
      alert('All mock data removed! Akari OS is now clean.');
    }
  };

  const handleExport = () => {
    const json = exportDataJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `akari_os_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const success = importDataJSON(content);
      if (success) {
        alert('Database successfully restored from backup file!');
      } else {
        alert('Invalid backup JSON format.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetDemo = async () => {
    if (confirm('Reset entire Akari OS database to realistic demo records? Current custom records will be restored to template.')) {
      await resetToDemoData();
      alert('Akari OS reset to realistic studio demo state.');
    }
  };

  const handleCopyMigrationSQL = () => {
    const sql = `-- Akari OS Supabase SQL Migration
-- Run in Supabase SQL editor:
CREATE TABLE IF NOT EXISTS clients (id UUID PRIMARY KEY DEFAULT uuid_generate_v4(), name TEXT, business_name TEXT, contact_person TEXT, phone TEXT, email TEXT, address TEXT, category TEXT, services JSONB, monthly_retainer NUMERIC, contract_start_date DATE, contract_end_date DATE, payment_terms TEXT, notes TEXT, status TEXT, brand_logo TEXT, brand_color TEXT, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW());
-- Full schema available in /supabase/migrations/001_initial_schema.sql`;

    navigator.clipboard.writeText(sql);
    setCopiedMigration(true);
    setTimeout(() => setCopiedMigration(false), 2000);
  };

  return (
    <div className="space-y-4 pb-12">
      {/* 1. Header */}
      <div className="pt-1">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
          <h2 className="text-sm font-mono font-black tracking-widest text-[var(--text-primary)] uppercase">
            SYSTEM & SETTINGS
          </h2>
        </div>
        <p className="text-xs text-[var(--text-secondary)] font-medium mt-0.5">
          Akari Studios • Founder Edition Management
        </p>
      </div>

      {/* 2. Studio Identity */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Agency Profile</span>
          </div>
          {onPlayIntro && (
            <button
              type="button"
              onClick={onPlayIntro}
              className="px-3 py-1.5 rounded-xl bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] text-[10px] font-mono font-bold border border-[var(--accent-primary)]/30 active:scale-95 flex items-center gap-1 shadow-sm"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Play Intro</span>
            </button>
          )}
        </div>
        <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
          <img
            src="/logo.png"
            alt="Akari OS Logo"
            className="w-14 h-14 rounded-2xl object-cover border border-[#B72B25]/40 shadow-md shrink-0"
          />
          <div>
            <h4 className="text-sm font-serif font-bold text-[var(--text-primary)]">
              Akari Studios
            </h4>
            <p className="text-[11px] font-mono text-[var(--text-secondary)] mt-0.5">
              AKARI OS • Founder Edition
            </p>
          </div>
        </div>

        <div className="space-y-2 text-xs font-medium">
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Agency</span>
            <span className="font-bold text-[var(--text-primary)]">{settings.agency_name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Edition</span>
            <span className="font-bold font-mono text-[var(--accent-primary)]">{settings.edition}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Default Currency</span>
            <span className="font-bold font-mono text-[var(--color-success)]">INR (₹)</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-secondary)]">Timezone</span>
            <span className="font-bold text-[var(--text-primary)]">Asia/Kolkata</span>
          </div>
        </div>
      </div>

      {/* 3. Supabase Database Connection Status */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider">
            <Database className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Database Storage Engine</span>
          </div>
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
              isSupabaseConnected
                ? 'bg-[var(--color-success)]/15 text-[var(--color-success)] border-[var(--color-success)]/30'
                : 'bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] border-[var(--accent-primary)]/30'
            }`}
          >
            {isSupabaseConnected ? 'Supabase PostgreSQL' : 'Local Storage Engine'}
          </span>
        </div>

        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          {isSupabaseConnected
            ? 'Connected to live Supabase backend. All tables and assets synchronize automatically.'
            : 'Running on local persistent database engine with full offline resilience. Configure your Supabase credentials in .env.local to enable real-time cloud synchronization.'}
        </p>

        <button
          type="button"
          onClick={handleCopyMigrationSQL}
          className="w-full py-2.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs font-mono font-bold text-[var(--accent-primary)] flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
        >
          {copiedMigration ? <Check className="w-3.5 h-3.5 text-[var(--color-success)]" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedMigration ? 'SQL Copied to Clipboard!' : 'Copy Supabase Migration SQL'}
        </button>
      </div>

      {/* 4. Backup & Data Management */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--text-primary)] uppercase tracking-wider">
          <Download className="w-4 h-4 text-[var(--color-success)]" />
          <span>Data Portability & Backup</span>
        </div>

        <p className="text-xs text-[var(--text-secondary)]">
          Export your entire studio database (clients, invoices, shoots, reels, calendar) as a single JSON file.
        </p>

        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
          <button
            type="button"
            onClick={handleExport}
            className="py-2.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 active:scale-95 shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-[var(--color-success)]" />
            Export JSON
          </button>

          <label className="py-2.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] font-bold text-[var(--text-primary)] flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 text-center shadow-sm">
            <Upload className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Restore Backup
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
        </div>
      </div>

      {/* 5. Data Reset & Demo Controls */}
      <div className="p-4 rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-[var(--color-danger)] uppercase tracking-wider">
          <AlertTriangle className="w-4 h-4 text-[var(--color-danger)]" />
          <span>Production Database Controls</span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          Manage database records. Clear all mock records to start completely fresh, or load realistic studio demo records.
        </p>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={handleClearData}
            className="w-full py-2.5 rounded-2xl bg-[#B72B25] text-white font-mono font-bold text-xs active:scale-95 transition-all shadow-sm"
          >
            Clear All Data
          </button>

          <button
            type="button"
            onClick={handleResetDemo}
            className="w-full py-2.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-mono font-bold text-xs active:scale-95 transition-all"
          >
            Load Demo Records
          </button>
        </div>
      </div>
    </div>
  );
}
