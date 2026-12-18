'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { AUDIENCE_CONTENT } from '@/data/capabilities';
import { cn } from '@/lib/utils';

const RADIAL_POSITIONS = [
  { x: 50, y: 12 },
  { x: 81, y: 37 },
  { x: 72, y: 81 },
  { x: 28, y: 81 },
  { x: 19, y: 37 },
] as const;

export function AudienceSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const { heading, subhead, groups } = AUDIENCE_CONTENT;

  return (
    <section
      id="audience"
      aria-label="Who It Is For"
      className="relative overflow-x-clip border-t border-[var(--border)] bg-[var(--background-secondary)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-5 mx-auto max-w-[62ch] font-body text-[length:var(--fs-body)] leading-[1.65] text-[var(--foreground-secondary)]">
            {subhead}
          </p>
        </div>

        {/* Desktop Hover-Responsive Orbital Constellation (lg+ only so 768px tablet never clips side nodes) */}
        <div className="relative mx-auto mt-14 hidden h-[clamp(440px,56vh,540px)] max-w-5xl lg:block">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle
              cx="50"
              cy="50"
              r="32"
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.2"
              strokeDasharray="1 1.5"
            />
            {RADIAL_POSITIONS.map((pos, idx) => {
              const active = idx === activeIdx;
              return (
                <line
                  key={idx}
                  x1="50"
                  y1="50"
                  x2={pos.x}
                  y2={pos.y}
                  stroke={active ? 'var(--accent)' : 'var(--connection-line)'}
                  strokeWidth={active ? '0.55' : '0.25'}
                  strokeDasharray={active ? undefined : '1.2 1.2'}
                />
              );
            })}
          </svg>

          {/* Central SearchEngine Hub */}
          <div className="glass-optical absolute left-1/2 top-1/2 z-10 flex h-28 w-28 xl:h-32 xl:w-32 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center">
            <Search className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
            <span className="mt-1.5 font-display text-[16px] font-medium text-[var(--foreground)]">
              SearchEngine
            </span>
          </div>

          {groups.map((grp, idx) => {
            const pos = RADIAL_POSITIONS[idx];
            const active = idx === activeIdx;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                className={cn(
                  'group absolute z-20 w-[clamp(210px,20vw,260px)] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-2xl border p-4 xl:p-5 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                  active
                    ? 'glass-optical scale-[1.03] border-[var(--accent)] shadow-[0_18px_52px_-16px_var(--ambient-glow)]'
                    : 'border-[var(--border)] bg-[var(--surface)]/80 hover:border-[var(--accent)]'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'pointer-events-none -inset-1.5 absolute rounded-[20px] border border-[var(--accent)]/40 transition-opacity duration-300',
                    active ? 'opacity-100' : 'opacity-0'
                  )}
                />
                <span className="block font-display text-[18px] xl:text-[19px] font-medium leading-[1.25] text-[var(--foreground)]">
                  {grp.label}
                </span>
                <span className="mt-1.5 block font-body text-[14.5px] xl:text-[15px] leading-[1.45] text-[var(--foreground-secondary)]">
                  {grp.description}
                </span>
              </button>
            );
          })}
        </div>

        {/* Responsive Tablet Grid + Mobile Open Editorial List */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:hidden">
          {groups.map((grp, idx) => (
            <div
              key={grp.id}
              className="border-t border-[var(--border)] pt-5 pb-2 sm:rounded-2xl sm:border sm:p-5"
            >
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-[14px] text-[var(--accent-amber)]">
                  0{idx + 1}
                </span>
                <h3 className="font-display text-[21px] font-medium text-[var(--foreground)]">
                  {grp.label}
                </h3>
              </div>
              <p className="mt-2 font-body text-[16px] leading-[1.55] text-[var(--foreground-secondary)]">
                {grp.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
