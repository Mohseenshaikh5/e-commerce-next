import type {
  AnalyticsBrowser,
  AnalyticsDatePreset,
  AnalyticsDeviceType,
  AnalyticsKpiComparison,
  AnalyticsPageType,
} from './analytics.types';

export const ANALYTICS_TIMEZONE = 'Asia/Kolkata' as const;
export const ANALYTICS_SESSION_TTL_MS = 30 * 60 * 1000;
export const ANALYTICS_ACTIVE_WINDOW_MINUTES = 5;
export const ANALYTICS_ACTIVITY_THROTTLE_MS = 30 * 1000;
export const ANALYTICS_DEDUP_WINDOW_MS = 3 * 1000;
export const ANALYTICS_DEFAULT_RETENTION_DAYS = 90;

const BOT_USER_AGENT_REGEX =
  /bot|crawler|spider|crawling|slurp|bingpreview|lighthouse|headlesschrome|phantomjs|puppeteer|playwright|curl|wget|python-requests|go-http-client|pingdom|uptimerobot|facebookexternalhit|twitterbot|whatsapp|linkedinbot|applebot|semrush|ahrefs|mj12bot/i;

const SEARCH_HOSTS = [
  'google.',
  'bing.com',
  'search.yahoo.',
  'duckduckgo.com',
  'ecosia.org',
  'search.brave.com',
  'baidu.com',
  'yandex.',
];

const SOCIAL_HOSTS = [
  'instagram.com',
  'l.instagram.com',
  'facebook.com',
  'm.facebook.com',
  'l.facebook.com',
  'fb.com',
  'twitter.com',
  'x.com',
  't.co',
  'youtube.com',
  'youtu.be',
  'pinterest.',
  'linkedin.com',
  'lnkd.in',
  'reddit.com',
  'threads.net',
];

const istDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: ANALYTICS_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const istLabelFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: ANALYTICS_TIMEZONE,
  day: 'numeric',
  month: 'short',
});

export function formatIstDateKey(date: Date): string {
  return istDateFormatter.format(date);
}

export function formatIstShortLabel(dateKey: string): string {
  return istLabelFormatter.format(new Date(`${dateKey}T12:00:00.000+05:30`));
}

export function istDayStart(dateKey: string): Date {
  return new Date(`${dateKey}T00:00:00.000+05:30`);
}

export function istDayEnd(dateKey: string): Date {
  return new Date(`${dateKey}T23:59:59.999+05:30`);
}

export function shiftIstDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function enumerateIstDateKeys(startKey: string, endKey: string): string[] {
  const keys: string[] = [];
  let cursor = startKey;
  let guard = 0;
  while (cursor <= endKey && guard < 370) {
    keys.push(cursor);
    cursor = shiftIstDateKey(cursor, 1);
    guard += 1;
  }
  return keys;
}

export interface ResolvedAnalyticsRange {
  preset: AnalyticsDatePreset;
  label: string;
  startKey: string;
  endKey: string;
  from: Date;
  to: Date;
  prevFrom: Date;
  prevTo: Date;
  dayKeys: string[];
}

export function resolveAnalyticsDateRange(params: {
  preset?: AnalyticsDatePreset;
  startDate?: string;
  endDate?: string;
  now?: Date;
}): ResolvedAnalyticsRange {
  const now = params.now ?? new Date();
  const todayKey = formatIstDateKey(now);
  const requestedPreset: AnalyticsDatePreset = params.preset ?? '7d';

  let startKey = todayKey;
  let endKey = todayKey;
  let label = 'Last 7 Days';

  switch (requestedPreset) {
    case 'today': {
      startKey = todayKey;
      endKey = todayKey;
      label = 'Today';
      break;
    }
    case 'yesterday': {
      const yest = shiftIstDateKey(todayKey, -1);
      startKey = yest;
      endKey = yest;
      label = 'Yesterday';
      break;
    }
    case '7d': {
      startKey = shiftIstDateKey(todayKey, -6);
      endKey = todayKey;
      label = 'Last 7 Days';
      break;
    }
    case '30d': {
      startKey = shiftIstDateKey(todayKey, -29);
      endKey = todayKey;
      label = 'Last 30 Days';
      break;
    }
    case '90d': {
      startKey = shiftIstDateKey(todayKey, -89);
      endKey = todayKey;
      label = 'Last 90 Days';
      break;
    }
    case 'this_month': {
      const [y, m] = todayKey.split('-');
      startKey = `${y}-${m}-01`;
      endKey = todayKey;
      label = 'This Month';
      break;
    }
    case 'last_month': {
      const [y, m] = todayKey.split('-').map(Number);
      const firstOfThisMonthUtc = new Date(Date.UTC(y, m - 1, 1));
      const lastDayPrevMonth = new Date(firstOfThisMonthUtc.getTime() - 86_400_000);
      const py = lastDayPrevMonth.getUTCFullYear();
      const pm = String(lastDayPrevMonth.getUTCMonth() + 1).padStart(2, '0');
      startKey = `${py}-${pm}-01`;
      endKey = lastDayPrevMonth.toISOString().slice(0, 10);
      label = 'Last Month';
      break;
    }
    case 'custom': {
      const rawStart = params.startDate;
      const rawEnd = params.endDate;
      if (rawStart && rawEnd && /^\d{4}-\d{2}-\d{2}$/.test(rawStart) && /^\d{4}-\d{2}-\d{2}$/.test(rawEnd)) {
        if (rawStart <= rawEnd) {
          startKey = rawStart;
          endKey = rawEnd;
        } else {
          startKey = rawEnd;
          endKey = rawStart;
        }
        // Clamp custom span to max 365 days
        const minAllowedStart = shiftIstDateKey(endKey, -364);
        if (startKey < minAllowedStart) {
          startKey = minAllowedStart;
        }
        label = `${formatIstShortLabel(startKey)} – ${formatIstShortLabel(endKey)}`;
      } else {
        startKey = shiftIstDateKey(todayKey, -6);
        endKey = todayKey;
        label = 'Last 7 Days';
      }
      break;
    }
  }

  const dayKeys = enumerateIstDateKeys(startKey, endKey);
  const spanDays = Math.max(1, dayKeys.length);
  const prevEndKey = shiftIstDateKey(startKey, -1);
  const prevStartKey = shiftIstDateKey(prevEndKey, -(spanDays - 1));

  return {
    preset: requestedPreset,
    label,
    startKey,
    endKey,
    from: istDayStart(startKey),
    to: istDayEnd(endKey),
    prevFrom: istDayStart(prevStartKey),
    prevTo: istDayEnd(prevEndKey),
    dayKeys,
  };
}

export function buildKpiComparison(
  value: number,
  previousValue: number
): AnalyticsKpiComparison {
  if (previousValue <= 0) {
    return {
      value,
      previousValue,
      deltaPercent: null,
      hasBaseline: false,
    };
  }
  const deltaPercent =
    Math.round(((value - previousValue) / previousValue) * 1000) / 10;
  return {
    value,
    previousValue,
    deltaPercent,
    hasBaseline: true,
  };
}

export function sanitizeTrackedPath(rawPath: string): string {
  const trimmed = (rawPath || '/').trim();
  const withoutOrigin = trimmed.replace(/^https?:\/\/[^/]+/i, '');
  const withoutQueryAndHash = withoutOrigin.split('?')[0].split('#')[0];
  const withLeadingSlash = withoutQueryAndHash.startsWith('/')
    ? withoutQueryAndHash
    : `/${withoutQueryAndHash}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/');
  const normalized =
    collapsed.length > 1 && collapsed.endsWith('/')
      ? collapsed.slice(0, -1)
      : collapsed;
  return normalized.slice(0, 300) || '/';
}

export function isExcludedRoute(path: string): boolean {
  const clean = sanitizeTrackedPath(path).toLowerCase();
  return (
    clean === '/admin' ||
    clean.startsWith('/admin/') ||
    clean === '/api' ||
    clean.startsWith('/api/') ||
    clean.startsWith('/_next/')
  );
}

export function isBotUserAgent(userAgent?: string | null): boolean {
  if (!userAgent) return false;
  return BOT_USER_AGENT_REGEX.test(userAgent);
}

export function shouldTrackRequest(params: {
  path: string;
  userAgent?: string | null;
  globalPrivacyControl?: string | null;
  optOutHeader?: string | null;
}): { allowed: boolean; reason?: string } {
  if (isExcludedRoute(params.path)) {
    return { allowed: false, reason: 'excluded_route' };
  }
  if (isBotUserAgent(params.userAgent)) {
    return { allowed: false, reason: 'bot_user_agent' };
  }
  if (params.globalPrivacyControl === '1' || params.optOutHeader === '1') {
    return { allowed: false, reason: 'privacy_opt_out' };
  }
  return { allowed: true };
}

export function classifyDeviceType(
  userAgent?: string | null,
  viewportWidth?: number
): AnalyticsDeviceType {
  const ua = (userAgent || '').toLowerCase();
  if (/ipad|tablet|(android(?!.*mobile))|kindle|silk|playbook/i.test(ua)) {
    return 'Tablet';
  }
  if (/mobi|iphone|ipod|android.*mobile|windows phone|blackberry/i.test(ua)) {
    return 'Mobile';
  }
  if (!ua && typeof viewportWidth === 'number') {
    if (viewportWidth < 640) return 'Mobile';
    if (viewportWidth < 1024) return 'Tablet';
  }
  return 'Desktop';
}

export function classifyBrowser(userAgent?: string | null): AnalyticsBrowser {
  const ua = (userAgent || '').toLowerCase();
  if (!ua) return 'Other';
  if (ua.includes('edg/') || ua.includes('edge/')) return 'Edge';
  if (ua.includes('firefox/') || ua.includes('fxios/')) return 'Firefox';
  if (ua.includes('chrome/') || ua.includes('crios/')) return 'Chrome';
  if (ua.includes('safari/') && !ua.includes('chrome')) return 'Safari';
  return 'Other';
}

export function classifyPageType(path: string): AnalyticsPageType {
  const clean = sanitizeTrackedPath(path).toLowerCase();
  if (clean === '/') return 'home';
  if (clean === '/shop') return 'shop';
  if (clean.startsWith('/shop/')) return 'category';
  if (clean.startsWith('/product/')) return 'product';
  if (clean === '/cart' || clean === '/wishlist') return 'cart';
  if (clean.startsWith('/checkout') || clean.startsWith('/order-success')) {
    return 'checkout';
  }
  if (
    clean.startsWith('/account') ||
    clean.startsWith('/orders') ||
    clean.startsWith('/login') ||
    clean.startsWith('/register')
  ) {
    return 'account';
  }
  return 'other';
}

export function extractProductSlugFromPath(path: string): string | null {
  const clean = sanitizeTrackedPath(path);
  const match = clean.match(/^\/product\/([^/]+)$/i);
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]).slice(0, 160);
  } catch {
    return match[1].slice(0, 160);
  }
}

function normalizeUtmToken(value?: string | null): string | null {
  if (!value) return null;
  const cleaned = value.trim().replace(/[^\w.\- ]+/g, '').slice(0, 80);
  return cleaned || null;
}

function mapSourceLabel(raw: string): string {
  const lower = raw.toLowerCase();
  if (lower === 'ig' || lower === 'instagram') return 'Instagram';
  if (lower === 'fb' || lower === 'facebook') return 'Facebook';
  if (lower === 'google' || lower === 'google_ads') return 'Google';
  if (lower === 'youtube' || lower === 'yt') return 'YouTube';
  if (lower === 'whatsapp' || lower === 'wa') return 'WhatsApp';
  if (lower === 'email' || lower === 'newsletter') return 'Email';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function classifyTrafficSource(params: {
  referrer?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  siteHost?: string | null;
}): {
  source: string;
  medium: string | null;
  campaign: string | null;
  referrerHost: string | null;
} {
  const utmSource = normalizeUtmToken(params.utmSource);
  const utmMedium = normalizeUtmToken(params.utmMedium);
  const utmCampaign = normalizeUtmToken(params.utmCampaign);

  let referrerHost: string | null = null;
  if (params.referrer) {
    try {
      const url = new URL(params.referrer);
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        referrerHost = url.hostname.toLowerCase().slice(0, 120);
      }
    } catch {
      referrerHost = null;
    }
  }

  if (utmSource) {
    return {
      source: mapSourceLabel(utmSource),
      medium: utmMedium,
      campaign: utmCampaign,
      referrerHost,
    };
  }

  const normalizedSiteHost = (params.siteHost || '')
    .toLowerCase()
    .split(':')[0];

  if (!referrerHost || (normalizedSiteHost && referrerHost === normalizedSiteHost)) {
    return {
      source: 'Direct',
      medium: null,
      campaign: utmCampaign,
      referrerHost: null,
    };
  }

  if (SEARCH_HOSTS.some((h) => referrerHost!.includes(h))) {
    return {
      source: 'Organic Search',
      medium: utmMedium || 'organic',
      campaign: utmCampaign,
      referrerHost,
    };
  }

  if (SOCIAL_HOSTS.some((h) => referrerHost!.includes(h))) {
    return {
      source: 'Social',
      medium: utmMedium || 'social',
      campaign: utmCampaign,
      referrerHost,
    };
  }

  return {
    source: 'Referral',
    medium: utmMedium || 'referral',
    campaign: utmCampaign,
    referrerHost,
  };
}

export function maskVisitorId(visitorId: string): string {
  const compact = visitorId.replace(/[^a-zA-Z0-9]/g, '');
  return `vis_${compact.slice(0, 8)}`;
}
