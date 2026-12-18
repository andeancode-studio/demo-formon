import { describe, expect, it } from 'vitest';
import { drawingStaysOnTop } from './sticky-drawing';

describe('drawingStaysOnTop (D-55)', () => {
  it('keeps the drawing on top of a phone held upright', () => {
    expect(
      drawingStaysOnTop({ visiblePx: 844, screenPx: 844, remPx: 16 }),
    ).toBe(true);
  });

  it('keeps it with the keyboard open, as a strip', () => {
    expect(
      drawingStaysOnTop({ visiblePx: 470, screenPx: 844, remPx: 16 }),
    ).toBe(true);
  });

  it('lets it go when little is visible over the keyboard', () => {
    expect(
      drawingStaysOnTop({ visiblePx: 359, screenPx: 780, remPx: 16 }),
    ).toBe(false);
    expect(
      drawingStaysOnTop({ visiblePx: 360, screenPx: 780, remPx: 16 }),
    ).toBe(true);
  });

  it('lets it go on a screen lower than 30 rem', () => {
    // A laptop at 200 % zoom (683 × 384) and a phone on its side.
    expect(
      drawingStaysOnTop({ visiblePx: 384, screenPx: 384, remPx: 16 }),
    ).toBe(false);
    expect(
      drawingStaysOnTop({ visiblePx: 479, screenPx: 479, remPx: 16 }),
    ).toBe(false);
    expect(
      drawingStaysOnTop({ visiblePx: 480, screenPx: 480, remPx: 16 }),
    ).toBe(true);
  });

  it('grows the 30 rem with the text', () => {
    // With the text at 200 %, 30 rem is 960 px.
    expect(
      drawingStaysOnTop({ visiblePx: 844, screenPx: 844, remPx: 32 }),
    ).toBe(false);
  });
});
