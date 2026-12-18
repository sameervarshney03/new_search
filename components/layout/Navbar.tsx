'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Menu, Search, X } from 'lucide-react';
import GlassSurface from '@/components/ui/GlassSurface';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { useTheme } from '@/components/providers/ThemeProvider';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/#how-it-works', targetId: 'how-it-works', label: 'How it works' },
  { href: '/#capabilities', targetId: 'capabilities', label: 'Capabilities' },
  { href: '/#developers', targetId: 'developers', label: 'Developers' },
  { href: '/#where-it-fits', targetId: 'where-it-fits', label: 'Where it fits' },
  { href: '/status', targetId: null, label: 'Status' },
];

function mapSectionToNavTarget(sectionId: string): string {
  if (sectionId === 'explore' || sectionId === 'how-it-works' || sectionId === 'our-approach') {
    return 'how-it-works';
  }
  if (sectionId === 'capabilities') return 'capabilities';
  if (sectionId === 'developers') return 'developers';
  if (sectionId === 'where-it-fits' || sectionId === 'audience') return 'where-it-fits';
  return '';
}

function handleAnchorNav(e: React.MouseEvent<HTMLAnchorElement>, targetId: string | null) {
  if (!targetId || typeof window === 'undefined' || window.location.pathname !== '/') return;
  const target = document.getElementById(targetId);
  if (!target) return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: `#${targetId}` }));
}

function subscribeEmpty() {
  return () => {};
}

function getSvgGlassSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent;
  return !/Firefox\//.test(ua) && /Chrome|Chromium|Edg\//.test(ua);
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNavTarget, setActiveNavTarget] = useState<string>('');
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const useSvgRefraction = useSyncExternalStore(subscribeEmpty, getSvgGlassSnapshot, () => false);
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  useEffect(() => {
    const onActiveSection = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (!detail) return;
      setActiveNavTarget(mapSectionToNavTarget(detail));
    };

    window.addEventListener('searchengine:activesection', onActiveSection);
    return () => window.removeEventListener('searchengine:activesection', onActiveSection);
  }, []);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6" data-autoplay-exempt="true">
      <div className="mx-auto max-w-6xl">
        <GlassSurface
          width="100%"
          height={58}
          borderRadius={999}
          borderWidth={0.05}
          backgroundOpacity={isLight ? 0.76 : 0.62}
          brightness={isLight ? 92 : 14}
          opacity={0.94}
          blur={16}
          displace={0.22}
          distortionScale={-14}
          redOffset={0}
          greenOffset={0}
          blueOffset={0}
          saturation={1.2}
          refraction={useSvgRefraction}
          renderer="auto"
          className="nav-icy-glass glass-optical shadow-[0_12px_36px_-12px_var(--ambient-glow)]"
        >
          <div className="flex w-full items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
            <Link
              href="/#home"
              onClick={(e) => handleAnchorNav(e, 'home')}
              aria-label="SearchEngine home"
              className="inline-flex shrink-0 items-center gap-2 rounded-full py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-soft)] border border-[var(--glass-border)]">
                <Search className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              </span>
              <span className="font-display text-[16px] font-medium tracking-[-0.02em] text-[var(--foreground)] sm:text-[17px]">
                SearchEngine
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-5 xl:gap-7 lg:flex">
              {NAV_LINKS.map((item) => {
                const isActive =
                  hoveredHref === item.href ||
                  (!hoveredHref && item.targetId !== null && item.targetId === activeNavTarget);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={item.href === '/status' ? false : undefined}
                    onMouseEnter={() => setHoveredHref(item.href)}
                    onMouseLeave={() => setHoveredHref(null)}
                    onClick={(e) => handleAnchorNav(e, item.targetId)}
                    className={cn(
                      'relative whitespace-nowrap py-1.5 font-body text-[15px] font-normal transition-colors lg:text-[16px]',
                      isActive
                        ? 'text-[var(--foreground)]'
                        : 'text-[var(--foreground-secondary)] hover:text-[var(--foreground)]'
                    )}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[var(--accent)]"
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2">
              <ThemeSwitcher />

              <Link
                href="/#waitlist"
                onClick={(e) => handleAnchorNav(e, 'waitlist')}
                className="btn-primary-gloss group hidden sm:inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--accent)] px-4 py-2 font-body text-[14px] font-medium text-white shadow-[0_8px_24px_-6px_rgba(59,130,246,0.55)] transition-all hover:brightness-110 active:scale-[0.98] lg:px-5 lg:text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                <span>Join the Waitlist</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-background)] text-[var(--foreground)] lg:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </GlassSurface>

        {mobileOpen && (
          <div className="glass-optical mt-2 max-h-[calc(100svh-88px)] overflow-y-auto rounded-2xl p-5 lg:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-3.5">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.href === '/status' ? false : undefined}
                  onClick={(e) => {
                    setMobileOpen(false);
                    handleAnchorNav(e, item.targetId);
                  }}
                  className="py-1 font-body text-[16px] text-[var(--foreground-secondary)] transition-colors hover:text-[var(--foreground)]"
                >
                  {item.label}
                </Link>
              ))}
              <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
                <span className="font-body text-[15px] text-[var(--foreground-secondary)]">
                  Theme
                </span>
                <ThemeSwitcher showAllMobile />
              </div>
              <Link
                href="/#waitlist"
                onClick={(e) => {
                  setMobileOpen(false);
                  handleAnchorNav(e, 'waitlist');
                }}
                className="btn-primary-gloss mt-1 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 font-body text-[16px] font-medium text-white"
              >
                <span>Join the Waitlist</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
