'use client';

import React from 'react';
import {
  Users,
  Video,
  Film,
  DollarSign,
  CheckSquare,
  ArrowRight,
} from 'lucide-react';
import { MobileBottomSheet } from './MobileBottomSheet';

interface QuickAddSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction: (action: 'client' | 'shoot' | 'content' | 'invoice' | 'task') => void;
}

export function QuickAddSheet({
  isOpen,
  onClose,
  onSelectAction,
}: QuickAddSheetProps) {
  const actions = [
    {
      id: 'content' as const,
      title: 'New Reel / Content',
      subtitle: 'Add to Content Studio pipeline',
      icon: Film,
      color: 'var(--accent-primary)',
    },
    {
      id: 'shoot' as const,
      title: 'Schedule Shoot',
      subtitle: 'Set date, location & gear list',
      icon: Video,
      color: 'var(--accent-secondary)',
    },
    {
      id: 'invoice' as const,
      title: 'Create Invoice',
      subtitle: 'Bill client retainer or production fee',
      icon: DollarSign,
      color: 'var(--status-success)',
    },
    {
      id: 'task' as const,
      title: 'Add Quick Task',
      subtitle: 'Production or client action item',
      icon: CheckSquare,
      color: 'var(--status-warning)',
    },
    {
      id: 'client' as const,
      title: 'Add New Client',
      subtitle: 'Onboard new brand retainer',
      icon: Users,
      color: 'var(--status-info)',
    },
  ];

  const handleSelect = (action: 'client' | 'shoot' | 'content' | 'invoice' | 'task') => {
    onSelectAction(action);
    onClose();
  };

  return (
    <MobileBottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title="Quick Create"
      subtitle="What would you like to log in Akari OS?"
    >
      <div className="space-y-2 pt-1">
        {actions.map((act) => {
          const Icon = act.icon;
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => handleSelect(act.id)}
              className="w-full p-3.5 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-left transition-all btn-press flex items-center justify-between"
            >
              <div className="flex items-center gap-3.5">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${act.color} 15%, transparent)`,
                    borderColor: `color-mix(in srgb, ${act.color} 30%, transparent)`,
                    color: act.color,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-xs text-[var(--text-primary)]">{act.title}</h4>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">{act.subtitle}</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[var(--text-secondary)]" />
            </button>
          );
        })}
      </div>
    </MobileBottomSheet>
  );
}
