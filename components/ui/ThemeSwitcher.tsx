'use client';

import React from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';

const THEME_OPTIONS: {
  id: ThemePreference;
  label: string;
  Icon: typeof Moon;
  mobileHide?: boolean;
}[] = [
  { id: 'dark', label: 'Midnight Glass (Dark)', Icon: Moon },
  { id: 'light', label: 'Arctic Glass (Light)', Icon: Sun },
  { id: 'system', label: 'System theme', Icon: Monitor, mobileHide: true },
];

export function ThemeSwitcher({
  className,
  showAllMobile = false,
}: {
  className?: string;
  showAllMobile?: boolean;
}) {
  const { preference, setTheme } = useTheme();

  const handleSelect = (e: React.MouseEvent<HTMLButtonElement>, next: ThemePreference) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTheme(next, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <div
      role="group"
      aria-label="Color theme"
      data-autoplay-exempt="true"
      className={cn(
        'glass-subtle inline-flex items-center gap-0.5 rounded-full border border-[var(--glass-border)] bg-[var(--glass-background)] p-0.5 backdrop-blur-md transition-colors',
        className
      )}
    >
      {THEME_OPTIONS.map(({ id, label, Icon, mobileHide }) => {
        const active = preference === id;
        return (
          <button
            key={id}
            type="button"
            onClick={(e) => handleSelect(e, id)}
            aria-label={label}
            aria-pressed={active}
            title={label}
            data-autoplay-exempt="true"
            className={cn(
              'h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
              mobileHide && !showAllMobile ? 'hidden sm:flex' : 'flex',
              active
                ? 'btn-primary-gloss bg-[var(--accent)] text-white shadow-[0_2px_10px_rgba(59,130,246,0.35)]'
                : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
            )}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}
