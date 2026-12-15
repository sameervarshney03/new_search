import React from 'react';
import Link from 'next/link';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';

export function Footer() {
  const { footer } = SEARCH_ENGINE_CONTENT;

  return (
    <footer className="relative z-10 border-t border-[#AFC8FA]/12 bg-[#08090F]">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-6 py-16 text-center">
        <p className="font-display text-[16px] font-medium tracking-[-0.02em] text-[#F2F0EA]">
          {footer.tagline}
        </p>
        <p className="font-body text-sm text-[#B3B9C7]">{footer.sub}</p>

        <nav
          aria-label="Footer Legal and Access Links"
          className="mt-3 flex flex-wrap items-center justify-center gap-x-7 gap-y-2 font-body text-[14px] text-[#B3B9C7]"
        >
          <Link href="/status" prefetch={false} className="transition-colors hover:text-[#F2F0EA]">
            Check Waitlist Status
          </Link>
          <Link href="/privacy" prefetch={false} className="transition-colors hover:text-[#F2F0EA]">
            Privacy Policy
          </Link>
          <Link href="/terms" prefetch={false} className="transition-colors hover:text-[#F2F0EA]">
            Terms of Service
          </Link>
          <Link
            href="/admin/login"
            prefetch={false}
            className="transition-colors hover:text-[#F2F0EA]"
          >
            Admin Console
          </Link>
          <a href="mailto:hello@leedscout.dev" className="transition-colors hover:text-[#F2F0EA]">
            hello@leedscout.dev
          </a>
        </nav>

        <p className="mt-4 font-body text-[13px] text-[#939BAC]">{footer.copyright}</p>
      </div>
    </footer>
  );
}
