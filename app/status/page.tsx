'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, Loader2, Search, ShieldCheck, XCircle } from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';
import {
  lookupWaitlistStatusByEmail,
  updateWaitlistEmailPreferences,
} from '@/lib/services/waitlist.service';
import { formatFirestoreDate } from '@/lib/crypto-utils';
import type { EmailPreferences, WaitlistLookup } from '@/types/leedscout';

export default function WaitlistStatusPage() {
  const [email, setEmail] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WaitlistLookup | null>(null);
  const [searched, setSearched] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSearched(false);
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const record = await lookupWaitlistStatusByEmail(trimmedEmail, referenceId);
      setResult(record);
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check waitlist status.');
    } finally {
      setLoading(false);
    }
  };

  const handleTogglePref = async (key: 'roadmap' | 'announcements', val: boolean) => {
    if (!result) return;
    const nextPrefs: EmailPreferences = {
      ...result.emailPreferences,
      [key]: val,
    };
    setResult({ ...result, emailPreferences: nextPrefs });
    setSavingPrefs(true);
    try {
      await updateWaitlistEmailPreferences(result.applicantId, nextPrefs);
    } catch {
      // ignore transient error
    } finally {
      setSavingPrefs(false);
    }
  };

  const renderStatusIcon = (status: WaitlistLookup['status']) => {
    if (status === 'Verified') return <CheckCircle2 className="w-6 h-6 text-success" />;
    if (status === 'Rejected') return <XCircle className="w-6 h-6 text-error" />;
    return <Clock className="w-6 h-6 text-warning" />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <PublicNavbar />
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-16 flex flex-col gap-8">
        <div>
          <span className="font-label text-xs font-medium text-secondary tracking-wide">
            Waitlist Status Tracker
          </span>
          <h1 className="font-headline text-3xl font-bold text-on-surface mt-2">
            Check Your Registration Status
          </h1>
          <p className="font-body text-sm text-on-surface-variant mt-2">
            Enter your registered email address and optional Reference ID to view your current
            review stage and update communication preferences.
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">
              Registered Email Address *
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena@company.com"
              className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-body text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-medium text-on-surface">
              Reference ID (Optional verification)
            </span>
            <input
              type="text"
              value={referenceId}
              onChange={(e) => setReferenceId(e.target.value)}
              placeholder="LS-2026-XXXXXX"
              className="rounded bg-surface-container-low border border-outline px-3.5 py-2.5 font-mono text-sm text-on-surface focus:border-primary focus:outline-none"
            />
          </label>

          {error && (
            <div className="rounded bg-error-container border border-error/40 px-4 py-2.5 text-xs text-on-error-container">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary font-label text-sm font-medium hover:bg-secondary transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            <span>Check Status</span>
          </button>
        </form>

        {searched && !result && (
          <div className="rounded-xl bg-surface-container border border-outline p-6 text-center flex flex-col gap-3">
            <p className="font-title text-base font-semibold text-on-surface">
              No matching registration found
            </p>
            <p className="font-body text-xs text-on-surface-variant">
              Double-check your email address or Reference ID, or submit a new waitlist application.
            </p>
            <Link
              href="/#waitlist"
              className="self-center px-4 py-2 rounded bg-primary text-on-primary text-xs font-medium"
            >
              Join Waitlist
            </Link>
          </div>
        )}

        {result && (
          <div className="rounded-xl bg-surface-container border border-outline p-6 flex flex-col gap-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-outline-variant">
              <div className="flex items-center gap-3">
                {renderStatusIcon(result.status)}
                <div>
                  <p className="font-label text-xs text-on-surface-variant">Current Status</p>
                  <p className="font-headline text-xl font-bold text-on-surface">{result.status}</p>
                </div>
              </div>
              <span className="font-mono text-sm text-secondary tabular-nums">
                {result.referenceId}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5">
                <p className="text-on-surface-variant">Registered Role</p>
                <p className="font-medium text-on-surface mt-1">{result.role}</p>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant p-3.5">
                <p className="text-on-surface-variant">Registered On</p>
                <p className="font-mono text-on-surface mt-1 tabular-nums">
                  {formatFirestoreDate(result.createdAt)}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-surface-container-low border border-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-title text-sm font-semibold text-on-surface">
                  <ShieldCheck className="w-4 h-4 text-secondary" />
                  Communication Preferences
                </span>
                {savingPrefs && <span className="text-xs text-secondary">Saving...</span>}
              </div>

              <label className="flex items-center justify-between cursor-pointer text-xs text-on-surface-variant">
                <span>Development Progress &amp; Roadmap Updates</span>
                <input
                  type="checkbox"
                  checked={result.emailPreferences.roadmap}
                  onChange={(e) => handleTogglePref('roadmap', e.target.checked)}
                  className="rounded bg-surface-container border-outline text-primary"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer text-xs text-on-surface-variant">
                <span>Beta Launch &amp; Product Announcements</span>
                <input
                  type="checkbox"
                  checked={result.emailPreferences.announcements}
                  onChange={(e) => handleTogglePref('announcements', e.target.checked)}
                  className="rounded bg-surface-container border-outline text-primary"
                />
              </label>
            </div>
          </div>
        )}
      </main>
      <PublicFooter />
    </div>
  );
}
