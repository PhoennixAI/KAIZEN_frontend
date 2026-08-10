'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import api from '@/lib/api';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Avoid hydration mismatch
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div
        className={`w-9 h-9 rounded-full border border-stone/30 ${className}`}
        aria-hidden="true"
      />
    );
  }

  const isDark = theme === 'dark';

  const handleToggle = async () => {
    const nextTheme = isDark ? 'light' : 'dark';
    setTheme(nextTheme);
    try {
      if (localStorage.getItem('kaizen_access_token')) {
        await api.put('/users/me', { theme_preference: nextTheme });
      }
    } catch (err) {
      console.error('Failed to sync theme preference globally:', err);
    }
  };

  return (
    <button
      id="theme-toggle"
      type="button"
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={handleToggle}
      className={`
        group relative flex items-center justify-center
        w-9 h-9 rounded-full
        border border-stone/30 dark:border-slate/50
        bg-white/70 dark:bg-ink-2/80
        backdrop-blur-sm
        text-ink-4 dark:text-slate-light
        hover:border-olive/60 hover:text-ink dark:hover:text-off-white
        transition-all duration-200 shadow-sm
        ${className}
      `}
    >
      {/* Sun icon — visible in light mode */}
      <Sun
        className={`absolute w-4 h-4 transition-all duration-300 ${
          isDark ? 'opacity-0 scale-50 rotate-90' : 'opacity-100 scale-100 rotate-0'
        }`}
      />
      {/* Moon icon — visible in dark mode */}
      <Moon
        className={`absolute w-4 h-4 transition-all duration-300 ${
          isDark ? 'opacity-100 scale-100 rotate-0' : 'opacity-0 scale-50 -rotate-90'
        }`}
      />
    </button>
  );
}
