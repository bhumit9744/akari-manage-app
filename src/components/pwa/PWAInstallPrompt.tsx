'use client';

import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if already dismissed or already running standalone
    if (typeof window !== 'undefined') {
      if (window.matchMedia('(display-mode: standalone)').matches) return;
      if (localStorage.getItem('akari_pwa_dismissed') === 'true') return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      // Do not auto-popup aggressively over user interface
    };

    window.addEventListener('beforeinstallprompt', handler);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch((err) => {
        console.warn('SW registration skipped:', err);
      });
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('akari_pwa_dismissed', 'true');
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      handleDismiss();
    }
    setDeferredPrompt(null);
  };

  // Only render if explicitly made visible and not permanently dismissed
  if (!isVisible) return null;

  return (
    <div className="fixed top-14 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none">
      <div className="w-full max-w-[440px] bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-3 shadow-2xl flex items-center justify-between pointer-events-auto backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Akari OS"
            className="w-9 h-9 rounded-xl object-cover border border-[#B72B25]/40 shadow-md shrink-0"
          />
          <div>
            <h4 className="text-xs font-semibold text-[var(--text-primary)]">Install Akari OS</h4>
            <p className="text-[10px] text-[var(--text-secondary)]">Add to phone home screen for standalone feel</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-xl bg-[#B72B25] text-white font-mono font-bold text-xs flex items-center gap-1 active:scale-95 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            className="w-7 h-7 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] active:scale-90"
            aria-label="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
