/**
 * Cloudflare Web Analytics, loaded late and only when the visitor did not
 * ask not to be measured (D-87). The beacon is inserted after the LCP and
 * the `load` event, when the browser is idle: loaded at the start, it
 * pushed Musgo's LCP from 1.4 s to 2.1 s. With Global Privacy Control or
 * "Do Not Track" it is never inserted (the privacy notice says so).
 */

export const BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

/** The privacy signals a browser may send (only Firefox and Brave send GPC). */
export interface PrivacySignals {
  readonly globalPrivacyControl?: boolean;
  readonly doNotTrack?: string | null;
}

/**
 * True when the browser asks not to be tracked: Global Privacy Control, or
 * "Do Not Track" as `navigator.doNotTrack` or the old `window.doNotTrack`
 * ("1", or "yes" in old Firefox).
 */
export function isTrackingBlocked(
  signals: PrivacySignals,
  windowDoNotTrack?: string | null,
): boolean {
  if (signals.globalPrivacyControl === true) return true;
  return [signals.doNotTrack, windowDoNotTrack].some(
    (value) => value === '1' || value === 'yes',
  );
}

/** What the loader needs from the page; the tests pass a fake one. */
export interface BeaconPage {
  readonly signals: PrivacySignals;
  readonly windowDoNotTrack?: string | null;
  afterLcp(): Promise<void>;
  afterLoad(): Promise<void>;
  whenIdle(): Promise<void>;
  insertScript(src: string, beacon: string): void;
}

/**
 * Inserts the beacon once the page has painted its main content and
 * finished loading, when the browser is idle. Resolves to whether it was
 * inserted.
 */
export async function loadBeaconLater(
  token: string,
  page: BeaconPage = browserPage(),
): Promise<boolean> {
  if (isTrackingBlocked(page.signals, page.windowDoNotTrack)) return false;
  await Promise.all([page.afterLcp(), page.afterLoad()]);
  await page.whenIdle();
  page.insertScript(BEACON_SRC, JSON.stringify({ token }));
  return true;
}

/** The real page. Not unit tested: it only wraps browser APIs. */
function browserPage(): BeaconPage {
  return {
    signals: navigator as PrivacySignals,
    windowDoNotTrack: (window as { doNotTrack?: string | null }).doNotTrack,
    afterLcp: () =>
      new Promise((resolve) => {
        // Safari has no LCP: nothing to wait for.
        const types = PerformanceObserver.supportedEntryTypes ?? [];
        if (!types.includes('largest-contentful-paint')) {
          resolve();
          return;
        }
        // `buffered` also reports an LCP that happened before this script.
        const observer = new PerformanceObserver(() => {
          observer.disconnect();
          resolve();
        });
        observer.observe({ type: 'largest-contentful-paint', buffered: true });
      }),
    afterLoad: () =>
      new Promise((resolve) => {
        if (document.readyState === 'complete') resolve();
        else window.addEventListener('load', () => resolve(), { once: true });
      }),
    whenIdle: () =>
      new Promise((resolve) => {
        if ('requestIdleCallback' in window) {
          requestIdleCallback(() => resolve(), { timeout: 2000 });
        } else {
          setTimeout(resolve, 2000);
        }
      }),
    insertScript: (src, beacon) => {
      const script = document.createElement('script');
      script.src = src;
      script.defer = true;
      script.dataset.cfBeacon = beacon;
      document.body.append(script);
    },
  };
}
