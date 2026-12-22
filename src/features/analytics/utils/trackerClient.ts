export interface ClientTrackDecisionInput {
  pathname: string;
  isProduction: boolean;
  forceEnableInDev?: boolean;
  globalPrivacyControl?: boolean;
  optOutStored?: boolean;
}

export function shouldSendClientAnalytics(
  input: ClientTrackDecisionInput
): boolean {
  const path = (input.pathname || '/').toLowerCase();
  if (
    path === '/admin' ||
    path.startsWith('/admin/') ||
    path === '/api' ||
    path.startsWith('/api/') ||
    path.startsWith('/_next/')
  ) {
    return false;
  }

  if (!input.isProduction && !input.forceEnableInDev) {
    return false;
  }

  if (input.globalPrivacyControl || input.optOutStored) {
    return false;
  }

  return true;
}

export function extractUtmParams(searchParams: {
  get: (key: string) => string | null;
}) {
  return {
    utmSource: searchParams.get('utm_source')?.trim() || undefined,
    utmMedium: searchParams.get('utm_medium')?.trim() || undefined,
    utmCampaign: searchParams.get('utm_campaign')?.trim() || undefined,
  };
}

export function extractClientProductSlug(pathname: string): string | undefined {
  const match = pathname.match(/^\/product\/([^/?#]+)/i);
  if (!match?.[1]) return undefined;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

export class ClientNavigationDedup {
  private lastKey = '';
  private lastAt = 0;

  constructor(private readonly windowMs = 2500) {}

  shouldDispatch(key: string, now = Date.now()): boolean {
    if (this.lastKey === key && now - this.lastAt < this.windowMs) {
      return false;
    }
    this.lastKey = key;
    this.lastAt = now;
    return true;
  }
}
