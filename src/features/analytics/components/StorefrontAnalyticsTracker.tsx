'use client';

import * as React from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  ClientNavigationDedup,
  extractClientProductSlug,
  extractUtmParams,
  shouldSendClientAnalytics,
} from '../utils/trackerClient';

const navDedup = new ClientNavigationDedup(2500);
const HEARTBEAT_INTERVAL_MS = 120_000;

function dispatchAnalyticsBeacon(payload: Record<string, unknown>): void {
  try {
    const json = JSON.stringify(payload);
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([json], { type: 'application/json' });
      const queued = navigator.sendBeacon('/api/v1/analytics/track', blob);
      if (queued) return;
    }
    if (typeof fetch === 'function') {
      void fetch('/api/v1/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: json,
        credentials: 'include',
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    // Analytics failure must never affect storefront UX or checkout
  }
}

function getOptOutPreference(): { gpc: boolean; optOutStored: boolean } {
  if (typeof window === 'undefined') {
    return { gpc: false, optOutStored: false };
  }
  const navWithGpc = navigator as Navigator & { globalPrivacyControl?: boolean };
  let optOutStored = false;
  try {
    optOutStored = window.localStorage.getItem('glow_analytics_optout') === '1';
  } catch {
    optOutStored = false;
  }
  return {
    gpc: Boolean(navWithGpc.globalPrivacyControl),
    optOutStored,
  };
}

export function StorefrontAnalyticsTracker() {
  const pathname = usePathname() || '/';
  const searchParams = useSearchParams();
  const isProd = process.env.NODE_ENV === 'production';
  const forceEnableInDev = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === 'true';

  React.useEffect(() => {
    const { gpc, optOutStored } = getOptOutPreference();
    if (
      !shouldSendClientAnalytics({
        pathname,
        isProduction: isProd,
        forceEnableInDev,
        globalPrivacyControl: gpc,
        optOutStored,
      })
    ) {
      return;
    }

    const utm = extractUtmParams(searchParams);
    const dedupKey = `${pathname}|${utm.utmSource || ''}|${utm.utmMedium || ''}|${utm.utmCampaign || ''}`;
    if (!navDedup.shouldDispatch(dedupKey)) {
      return;
    }

    dispatchAnalyticsBeacon({
      path: pathname,
      referrer: typeof document !== 'undefined' ? document.referrer || null : null,
      utmSource: utm.utmSource ?? null,
      utmMedium: utm.utmMedium ?? null,
      utmCampaign: utm.utmCampaign ?? null,
      productSlug: extractClientProductSlug(pathname) ?? null,
      viewportWidth: typeof window !== 'undefined' ? window.innerWidth : undefined,
      heartbeat: false,
    });
  }, [pathname, searchParams, isProd, forceEnableInDev]);

  React.useEffect(() => {
    const { gpc, optOutStored } = getOptOutPreference();
    if (
      !shouldSendClientAnalytics({
        pathname,
        isProduction: isProd,
        forceEnableInDev,
        globalPrivacyControl: gpc,
        optOutStored,
      })
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      dispatchAnalyticsBeacon({
        path: pathname,
        heartbeat: true,
      });
    }, HEARTBEAT_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [pathname, isProd, forceEnableInDev]);

  return null;
}
