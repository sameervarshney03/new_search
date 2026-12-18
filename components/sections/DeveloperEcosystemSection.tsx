'use client';

import React from 'react';
import { Code2 } from 'lucide-react';
import { DEVELOPER_ECOSYSTEM_CONTENT } from '@/data/capabilities';

export function DeveloperEcosystemSection() {
  const { heading, subhead, disclaimer, cards, illustrativePayload } =
    DEVELOPER_ECOSYSTEM_CONTENT;

  return (
    <section
      id="developers"
      aria-label="Developer Ecosystem"
      className="relative overflow-x-clip border-t border-[var(--border)] bg-[var(--background-secondary)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="max-w-3xl">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-5 max-w-[62ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {subhead}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Open editorial list for Search API & MCP Tools */}
          <div className="min-w-0 divide-y divide-[var(--border)] border-t border-b border-[var(--border)] lg:col-span-6">
            {cards.map((card) => (
              <div key={card.title} className="py-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full border border-[var(--accent-amber)]/35 bg-[var(--accent-amber)]/10 px-3.5 py-1 font-body text-[14px] font-medium text-[var(--accent-amber)]">
                    {card.status}
                  </span>
                  <span className="font-mono text-[14px] text-[var(--foreground-muted)]">
                    {card.tag}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-[clamp(24px,2.4vw,32px)] font-medium tracking-[-0.025em] text-[var(--foreground)]">
                  {card.title}
                </h3>
                <p className="mt-2.5 font-body text-[17px] leading-[1.6] text-[var(--foreground-secondary)] sm:text-[18px]">
                  {card.description}
                </p>
              </div>
            ))}

            <p className="pt-5 font-body text-[15px] text-[var(--foreground-muted)]">
              {disclaimer}
            </p>
          </div>

          {/* Code preview surface */}
          <div className="glass-frosted min-w-0 overflow-hidden rounded-3xl lg:col-span-6">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                <span className="font-mono text-[14px] text-[var(--foreground)]">
                  Illustrative payload preview
                </span>
              </div>
              <span className="font-body text-[14px] text-[var(--accent-amber)]">
                In development
              </span>
            </div>
            <pre className="overflow-x-auto p-6 font-mono text-[14px] leading-[1.68] text-[var(--foreground-secondary)] sm:text-[15px]">
              <code>{illustrativePayload}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}
