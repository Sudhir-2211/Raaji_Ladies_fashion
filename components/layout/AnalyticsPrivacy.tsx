'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { activateAnalytics, analyticsOrigin, analyticsPreference, publicAnalyticsPage, stopAnalytics, trackAnalyticsLink } from '@/lib/analytics';

type Preference = 'granted' | 'denied' | null;

function readPreference() {
  try {
    const value = localStorage.getItem(analyticsPreference);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function AnalyticsPrivacy({ measurementId }: { measurementId: string }) {
  const pathname = usePathname();
  const [onProductionOrigin, setOnProductionOrigin] = useState(false);
  const [preference, setPreference] = useState<Preference>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const noticeTitle = useRef<HTMLHeadingElement>(null);
  const page = publicAnalyticsPage(pathname);

  useEffect(() => {
    if (window.location.origin !== analyticsOrigin) return;
    setPreference(readPreference());
    setOnProductionOrigin(true);

    function syncPreference(event: StorageEvent) {
      if (event.key !== analyticsPreference && event.key !== null) return;
      const saved = readPreference();
      if (saved !== 'granted') stopAnalytics(measurementId, true);
      setPreference(saved);
    }

    window.addEventListener('storage', syncPreference);
    document.addEventListener('click', trackAnalyticsLink, true);
    document.addEventListener('auxclick', trackAnalyticsLink, true);
    return () => {
      stopAnalytics(measurementId);
      window.removeEventListener('storage', syncPreference);
      document.removeEventListener('click', trackAnalyticsLink, true);
      document.removeEventListener('auxclick', trackAnalyticsLink, true);
    };
  }, [measurementId]);

  useEffect(() => {
    if (onProductionOrigin && page && preference === 'granted') activateAnalytics(measurementId);
    else if (onProductionOrigin) stopAnalytics(measurementId);
  }, [onProductionOrigin, page, preference, measurementId]);

  useEffect(() => {
    if (settingsOpen) noticeTitle.current?.focus({ preventScroll: true });
  }, [settingsOpen]);

  function choose(next: Exclude<Preference, null>) {
    if (next === 'denied') stopAnalytics(measurementId, true);
    try {
      localStorage.setItem(analyticsPreference, next);
    } catch {
      // The choice still applies to this visit when browser storage is unavailable.
    }
    setPreference(next);
    if (settingsOpen) settingsButton.current?.focus({ preventScroll: true });
    setSettingsOpen(false);
  }

  if (!onProductionOrigin || !page) return null;

  const showNotice = preference === null || settingsOpen;
  return (
    <>
      <button ref={settingsButton} type="button" aria-expanded={showNotice} aria-controls={showNotice ? 'analytics-privacy' : undefined}
        onClick={() => setSettingsOpen(true)}
        className="min-h-11 self-start text-wine underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2">
        Analytics privacy
      </button>
      {showNotice && (
        <section id="analytics-privacy" aria-labelledby="analytics-privacy-title"
          className="fixed inset-x-3 bottom-3 z-40 max-h-[calc(100dvh-1.5rem)] overflow-auto rounded-2xl border border-rose-soft bg-cream p-4 text-sm text-charcoal shadow-xl sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-md sm:p-5">
          <h2 id="analytics-privacy-title" ref={noticeTitle} tabIndex={-1} className="font-serif text-xl font-bold">Analytics privacy</h2>
          <p className="mt-2 leading-relaxed">
            With your permission, we use Google Analytics cookies to understand page visits and interactions with our services, gallery and contact options. Google Analytics receives a count of successful enquiries. We keep your name, phone number and message separate so our team can reply.
          </p>
          <p className="mt-2 leading-relaxed">
            You can change your choice from the footer.{' '}
            <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-wine underline underline-offset-2">
              How Google uses this data
            </a>
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => choose('granted')}
              className="min-h-11 flex-1 rounded-lg border border-wine px-3 py-2 font-semibold text-wine hover:bg-blush focus-visible:outline-2 focus-visible:outline-offset-2">
              Allow analytics
            </button>
            <button type="button" onClick={() => choose('denied')}
              className="min-h-11 flex-1 rounded-lg border border-wine px-3 py-2 font-semibold text-wine hover:bg-blush focus-visible:outline-2 focus-visible:outline-offset-2">
              Decline analytics
            </button>
          </div>
        </section>
      )}
    </>
  );
}
