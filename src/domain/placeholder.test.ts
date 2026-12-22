import { describe, expect, it } from 'vitest';
import {
  blurredMiniUrl,
  placeholderStyle,
  toHex,
  type Mini,
} from './placeholder';

const mini: Mini = {
  base64: 'UklGRhIAAABXRUJQ',
  format: 'webp',
  width: 16,
  height: 11,
};

describe('toHex', () => {
  it('writes each channel with two digits', () => {
    expect(toHex({ r: 236, g: 227, b: 212 })).toBe('#ece3d4');
    expect(toHex({ r: 0, g: 5, b: 15 })).toBe('#00050f');
  });

  it('rounds the averages and keeps them between 0 and 255', () => {
    expect(toHex({ r: 127.6, g: -3, b: 300 })).toBe('#8000ff');
  });
});

describe('blurredMiniUrl', () => {
  const svg = decodeURIComponent(
    blurredMiniUrl(mini).replace('data:image/svg+xml,', ''),
  );

  it('is an SVG data URL, with nothing left unescaped for url("…")', () => {
    const url = blurredMiniUrl(mini);
    expect(url.startsWith('data:image/svg+xml,')).toBe(true);
    expect(url).not.toMatch(/["\s<>#]/);
  });

  it('draws the mini at its own size, blurred, filling the box', () => {
    expect(svg).toContain("viewBox='0 0 16 11'");
    expect(svg).toContain("preserveAspectRatio='none'");
    expect(svg).toContain('<feGaussianBlur');
    expect(svg).toContain(`href='data:image/webp;base64,${mini.base64}'`);
  });
});

describe('placeholderStyle', () => {
  const color = { r: 120, g: 80, b: 40 };

  it('is only the color for the cards', () => {
    expect(placeholderStyle(color)).toBe('background-color:#785028');
  });

  it('adds the blurred mini, covering the box, for the large photos', () => {
    const style = placeholderStyle(color, mini);
    expect(style.startsWith('background-color:#785028;')).toBe(true);
    expect(style).toContain(`background-image:url("${blurredMiniUrl(mini)}")`);
    expect(style).toContain('background-size:cover');
    expect(style).toContain('background-position:center');
  });
});
