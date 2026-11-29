'use client';

import React from 'react';
import { Home, Users, Calendar, Film, LayoutGrid } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';

export type MainNavTab = 'home' | 'clients' | 'calendar' | 'content' | 'more';

interface MobileBottomNavProps {
  currentTab?: string;
  activeTab?: string;
  onSelectTab: (tab: MainNavTab) => void;
  onOpenMore?: () => void;
  isMoreOpen?: boolean;
}

export function MobileBottomNav({
  currentTab,
  activeTab,
  onSelectTab,
  onOpenMore,
  isMoreOpen,
}: MobileBottomNavProps) {
  const effectiveTab = activeTab || currentTab || 'home';
  const { theme } = useTheme();

  const navItems = [
    { id: 'home' as MainNavTab, label: 'Home', icon: Home },
    { id: 'clients' as MainNavTab, label: 'Clients', icon: Users },
    { id: 'calendar' as MainNavTab, label: 'Calendar', icon: Calendar },
    { id: 'content' as MainNavTab, label: 'Content', icon: Film },
    { id: 'more' as MainNavTab, label: 'More', icon: LayoutGrid },
  ];

  const handleTabClick = (id: MainNavTab) => {
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(10);
      }
    } catch {
      // Safe fallback if vibration is blocked or unsupported
    }

    if (id === 'more') {
      if (onOpenMore) onOpenMore();
      else onSelectTab('more');
    } else {
      onSelectTab(id);
    }
  };

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none px-4 pb-[max(env(safe-area-inset-bottom,0px),12px)]"
    >
      {/* Floating Glassmorphic Dock */}
      <div className="w-full max-w-[440px] akari-glass rounded-[28px] p-2 flex items-center justify-between pointer-events-auto border border-[var(--border-subtle)] shadow-2xl transition-colors">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'more'
              ? isMoreOpen || ['finance', 'shoots', 'buffer', 'tasks', 'analytics', 'settings'].includes(effectiveTab)
              : effectiveTab === item.id && !isMoreOpen;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-2xl cursor-pointer touch-manipulation active:scale-95 transition-all duration-200 select-none ${
                isActive
                  ? 'text-[#B72B25] font-bold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-medium'
              }`}
            >
              <div
                className={`flex flex-col items-center justify-center px-3.5 py-1.5 rounded-2xl transition-all duration-300 ${
                  isActive
                    ? theme === 'light'
                      ? 'bg-[#B72B25]/12 text-[#B72B25] shadow-xs font-bold'
                      : 'bg-[#B72B25]/20 border border-[#B72B25]/35 shadow-sm text-white font-bold'
                    : ''
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform ${
                    isActive
                      ? theme === 'light'
                        ? 'text-[#B72B25] scale-105 stroke-[2.2]'
                        : 'text-[#F5F5F5] scale-105 stroke-[2.2]'
                      : 'stroke-[1.8]'
                  }`}
                />
                <span
                  className={`text-[10px] tracking-tight mt-1 leading-none ${
                    isActive
                      ? theme === 'light'
                        ? 'text-[#B72B25] font-bold'
                        : 'text-[#F5F5F5] font-bold'
                      : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
