import { describe, expect, it } from 'vitest';
import {
  counterText,
  isZoomed,
  maxZoomLevel,
  stepZoomLevel,
  tapZoomLevel,
  visibleRect,
  zoomAnnouncement,
  zoomButtons,
} from './zoom';

// A 2000 px image on a 390 px phone and on a 1300 px wide PC viewer.
const PHONE_FIT = 0.195;
const PC_FIT = 0.65;

describe('maxZoomLevel', () => {
  it('lets a phone enlarge four times', () => {
    expect(maxZoomLevel(PHONE_FIT)).toBeCloseTo(0.78);
  });

  it('stops at twice the fit on a wide screen', () => {
    expect(maxZoomLevel(PC_FIT)).toBeCloseTo(1.3);
  });

  it('reaches the image pixels when they lie between ×2 and ×4', () => {
    expect(maxZoomLevel(0.4)).toBe(1);
  });
});

describe('tapZoomLevel', () => {
  it('enlarges ×2.5 on a phone', () => {
    expect(tapZoomLevel(PHONE_FIT)).toBeCloseTo(0.4875);
  });

  it('never passes the maximum', () => {
    expect(tapZoomLevel(PC_FIT)).toBeCloseTo(1.3);
  });
});

describe('stepZoomLevel', () => {
  it('+ multiplies by 1.5 up to the maximum', () => {
    expect(stepZoomLevel(PHONE_FIT, PHONE_FIT, 1)).toBeCloseTo(0.2925);
    expect(stepZoomLevel(0.7, PHONE_FIT, 1)).toBeCloseTo(0.78);
  });

  it('− divides by 1.5 and snaps back to the fit', () => {
    expect(stepZoomLevel(0.78, PHONE_FIT, -1)).toBeCloseTo(0.52);
    expect(stepZoomLevel(0.25, PHONE_FIT, -1)).toBe(PHONE_FIT);
  });
});

describe('isZoomed and zoomButtons', () => {
  it('at the fitted size only + works', () => {
    expect(isZoomed(PHONE_FIT, PHONE_FIT)).toBe(false);
    expect(zoomButtons(PHONE_FIT, PHONE_FIT)).toEqual({
      zoomIn: true,
      zoomOut: false,
      reset: false,
    });
  });

  it('at the maximum + is dimmed', () => {
    expect(zoomButtons(maxZoomLevel(PHONE_FIT), PHONE_FIT)).toEqual({
      zoomIn: false,
      zoomOut: true,
      reset: true,
    });
  });
});

describe('zoomAnnouncement', () => {
  it('says the size in tens of percent', () => {
    expect(zoomAnnouncement(PHONE_FIT * 2.5, PHONE_FIT)).toBe(
      'Ampliada al 250 %',
    );
    expect(zoomAnnouncement(PHONE_FIT * 1.52, PHONE_FIT)).toBe(
      'Ampliada al 150 %',
    );
  });

  it('says "Tamaño normal" at the fit', () => {
    expect(zoomAnnouncement(PHONE_FIT, PHONE_FIT)).toBe('Tamaño normal');
  });
});

describe('counterText', () => {
  it('counts from 1', () => {
    expect(counterText(1, 5)).toBe('2 de 5');
  });
});

describe('visibleRect', () => {
  const image = { imageWidth: 2000, imageHeight: 1000 };

  it('is the whole image when it fits', () => {
    expect(
      visibleRect({
        ...image,
        zoom: 0.5,
        pan: { x: 0, y: 100 },
        viewport: { x: 1000, y: 700 },
      }),
    ).toEqual({ x: 0, y: 0, width: 1, height: 1 });
  });

  it('marks the part on screen when enlarged', () => {
    // Shown at 2000 × 1000, moved 500 px left and 250 px up.
    const rect = visibleRect({
      ...image,
      zoom: 1,
      pan: { x: -500, y: -250 },
      viewport: { x: 1000, y: 500 },
    });
    expect(rect).toEqual({ x: 0.25, y: 0.25, width: 0.5, height: 0.5 });
  });

  it('stays inside the image when dragged past an edge', () => {
    const rect = visibleRect({
      ...image,
      zoom: 1,
      pan: { x: -1500, y: 0 },
      viewport: { x: 1000, y: 500 },
    });
    expect(rect.x).toBe(0.75);
    expect(rect.x + rect.width).toBe(1);
  });

  it('is the whole image for an image without size', () => {
    expect(
      visibleRect({
        imageWidth: 0,
        imageHeight: 0,
        zoom: 1,
        pan: { x: 0, y: 0 },
        viewport: { x: 10, y: 10 },
      }),
    ).toEqual({ x: 0, y: 0, width: 1, height: 1 });
  });
});
