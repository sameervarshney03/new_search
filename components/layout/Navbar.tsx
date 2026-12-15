'use client';

import React, { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Menu, Search, X } from 'lucide-react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import GlassSurface from '@/components/ui/GlassSurface';

const NAV_LINKS = [
  { href: '/#features', targetId: 'features', label: 'Features' },
  { href: '/#how-it-works', targetId: 'how-it-works', label: 'How it works' },
  { href: '/#audience', targetId: 'audience', label: 'Who it is for' },
  { href: '/status', targetId: null, label: 'Status' },
];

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
  const useSvgRefraction = useSyncExternalStore(subscribeEmpty, getSvgGlassSnapshot, () => false);

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <GlassSurface
          width="100%"
          height={56}
          borderRadius={999}
          borderWidth={0.05}
          backgroundOpacity={0.58}
          brightness={14}
          opacity={0.9}
          blur={14}
          displace={0.25}
          distortionScale={-16}
          redOffset={0}
          greenOffset={0}
          blueOffset={0}
          saturation={1.15}
          refraction={useSvgRefraction}
          renderer="auto"
          className="border border-[#AFC8FA]/15 bg-[#0D1220]/70 shadow-[0_8px_32px_rgba(8,9,15,0.55)]"
        >
          <div className="flex w-full items-center justify-between px-3 sm:px-5">
            <Link
              href="/#hero"
              onClick={(e) => handleAnchorNav(e, 'hero')}
              aria-label="SearchEngine home"
              className="inline-flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AFC8FA]"
            >
              <Search className="h-4 w-4 text-[#AFC8FA]" aria-hidden="true" />
              <span className="font-body text-[15px] font-medium tracking-[-0.02em] text-[#F2F0EA]">
                {SEARCH_ENGINE_CONTENT.brandName}
              </span>
            </Link>

            <nav aria-label="Primary Navigation" className="hidden items-center gap-7 md:flex">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.href === '/status' ? false : undefined}
                  onClick={(e) => handleAnchorNav(e, item.targetId)}
                  className="font-body text-[14px] font-normal text-[#B3B9C7] transition-colors hover:text-[#F2F0EA]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2.5">
              <Link
                href="/#waitlist"
                onClick={(e) => handleAnchorNav(e, 'waitlist')}
                className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#F2F0EA] px-4 py-1.5 font-body text-[13px] font-medium text-[#08090F] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AFC8FA]"
              >
                Join the Waitlist
              </Link>

              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#AFC8FA]/15 bg-[#151C2C]/80 text-[#F2F0EA] md:hidden"
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </GlassSurface>

        {mobileOpen && (
          <div className="mt-2 rounded-2xl border border-[#AFC8FA]/15 bg-[#0D1220]/95 p-5 backdrop-blur-md md:hidden">
            <nav aria-label="Mobile Navigation" className="flex flex-col gap-3">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={item.href === '/status' ? false : undefined}
                  onClick={(e) => {
                    setMobileOpen(false);
                    handleAnchorNav(e, item.targetId);
                  }}
                  className="py-1 font-body text-[15px] text-[#B3B9C7] transition-colors hover:text-[#F2F0EA]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/#waitlist"
                onClick={(e) => {
                  setMobileOpen(false);
                  handleAnchorNav(e, 'waitlist');
                }}
                className="mt-1 inline-flex w-full items-center justify-center rounded-full bg-[#F2F0EA] px-5 py-2.5 font-body text-sm font-medium text-[#08090F]"
              >
                Join the Waitlist
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
