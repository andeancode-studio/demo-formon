import { describe, expect, it } from 'vitest';
import {
  BEACON_SRC,
  isTrackingBlocked,
  loadBeaconLater,
  type BeaconPage,
} from './analytics';

describe('isTrackingBlocked (D-87)', () => {
  it('lets the beacon load when the browser sends nothing', () => {
    expect(isTrackingBlocked({})).toBe(false);
    expect(isTrackingBlocked({ doNotTrack: null }, undefined)).toBe(false);
    expect(isTrackingBlocked({ globalPrivacyControl: false })).toBe(false);
    expect(isTrackingBlocked({ doNotTrack: '0' }, '0')).toBe(false);
    expect(isTrackingBlocked({ doNotTrack: 'unspecified' })).toBe(false);
  });

  it('respects Global Privacy Control', () => {
    expect(isTrackingBlocked({ globalPrivacyControl: true })).toBe(true);
  });

  it('respects "Do Not Track" in all its forms', () => {
    expect(isTrackingBlocked({ doNotTrack: '1' })).toBe(true);
    expect(isTrackingBlocked({ doNotTrack: 'yes' })).toBe(true);
    expect(isTrackingBlocked({}, '1')).toBe(true);
  });
});

/** A page whose moments happen when the test says. */
function fakePage(signals: BeaconPage['signals'] = {}) {
  const events: string[] = [];
  const later = (name: string) => {
    let done = () => {};
    const promise = new Promise<void>((resolve) => {
      done = () => {
        events.push(name);
        resolve();
      };
    });
    return { promise, done };
  };
  const lcp = later('lcp');
  const load = later('load');
  const idle = later('idle');
  const page: BeaconPage = {
    signals,
    afterLcp: () => lcp.promise,
    afterLoad: () => load.promise,
    whenIdle: () => {
      events.push('waiting for idle');
      return idle.promise;
    },
    insertScript: (src, beacon) => events.push(`insert ${src} ${beacon}`),
  };
  return { page, events, lcp, load, idle };
}

describe('loadBeaconLater (D-87)', () => {
  it('inserts the beacon after the LCP, the load and an idle moment', async () => {
    const { page, events, lcp, load, idle } = fakePage();
    const result = loadBeaconLater('abc', page);
    load.done();
    await Promise.resolve();
    expect(events).toEqual(['load']);
    lcp.done();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(events).toEqual(['load', 'lcp', 'waiting for idle']);
    idle.done();
    expect(await result).toBe(true);
    expect(events.at(-1)).toBe(`insert ${BEACON_SRC} {"token":"abc"}`);
  });

  it('never inserts it with a privacy signal', async () => {
    const { page, events } = fakePage({ globalPrivacyControl: true });
    expect(await loadBeaconLater('abc', page)).toBe(false);
    expect(events).toEqual([]);
  });
});
