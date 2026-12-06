type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

export type UserProperties = Readonly<Record<string, string>>;

// Set before GA starts (e.g. signed in on the first render): handed over when it does
let pending: Record<string, string> = {};

// gtag left these out of events when they sat only in config, so every event carries them itself
let shared: Record<string, string | boolean> = {};

export interface GtagOptions {
  readonly measurementId: string;
  /** Sent with every hit, e.g. `data_source`. */
  readonly defaults: Readonly<Record<string, string>>;
  readonly userProperties: UserProperties;
  readonly debug: boolean;
  /** `internal` keeps our own visits out of reports through a GA data filter. */
  readonly trafficType?: string;
}

/** Google's gtag.js loader, run only after a yes: consent first, then the tag; page views are sent by hand. */
export function startGtag({ measurementId, defaults, userProperties, debug, trafficType }: GtagOptions): void {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js reads the `arguments` objects it finds in dataLayer, not arrays
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments);
  };
  const gtag = window.gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
  gtag('consent', 'update', { analytics_storage: 'granted' });
  gtag('js', new Date());
  gtag('set', 'user_properties', { ...pending, ...userProperties });
  pending = {};
  shared = { ...defaults, ...(debug ? { debug_mode: true } : {}), ...(trafficType ? { traffic_type: trafficType } : {}) };
  gtag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    ...shared,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

/** Sends to GA once it has started; before a yes, or without a measurement id, nothing goes out. */
export function sendToGa(event: string, params: Readonly<Record<string, unknown>>): void {
  window.gtag?.('event', event, { ...shared, ...params });
}

export function setUserProperties(properties: UserProperties): void {
  if (window.gtag) window.gtag('set', 'user_properties', properties);
  else pending = { ...pending, ...properties };
}
