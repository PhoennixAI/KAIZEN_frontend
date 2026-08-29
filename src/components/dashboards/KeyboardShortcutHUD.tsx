'use client';

import React from 'react';

export interface ShortcutHUDData {
  keys: string[];
  title: string;
}

interface KeyboardShortcutHUDProps {
  hud: ShortcutHUDData | null;
}

export function KeyboardShortcutHUD({ hud }: KeyboardShortcutHUDProps) {
  if (!hud) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-none p-4">
      <div className="flex flex-col items-center gap-4 px-10 py-7 rounded-3xl bg-black/40 dark:bg-black/40 backdrop-blur-xl border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.4)] text-white animate-in zoom-in-90 fade-in duration-150">
        {/* Shortcut Keys Badge Sequence - 40% Transparent Glassmorphism */}
        <div className="flex items-center gap-2.5">
          {hud.keys.map((key, idx) => (
            <kbd
              key={idx}
              className="min-w-[46px] h-12 px-3.5 flex items-center justify-center rounded-xl bg-white/10 border border-white/20 font-mono text-xl font-bold text-white shadow-md tracking-wider"
            >
              {key}
            </kbd>
          ))}
        </div>

        {/* Action Title - Bold, Centered */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="font-serif text-lg md:text-xl font-bold text-emerald-400 dark:text-emerald-300 tracking-wide drop-shadow-md">
            {hud.title}
          </span>
        </div>
      </div>
    </div>
  );
}
