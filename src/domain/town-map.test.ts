import { describe, expect, it } from 'vitest';
import {
  mapLinks,
  pickScaleM,
  projectTownMap,
  toLocalMeters,
  zoomLevels,
  type TownMapData,
} from './town-map';

const center = { lat: 6.05735, lon: -75.50265 };

describe('toLocalMeters', () => {
  it('puts the origin at 0, 0', () => {
    expect(toLocalMeters([center.lat, center.lon], center)).toEqual({
      x: 0,
      y: -0,
    });
  });

  it('measures north as up (negative y) and east as right', () => {
    const north = toLocalMeters([center.lat + 0.001, center.lon], center);
    const east = toLocalMeters([center.lat, center.lon + 0.001], center);
    expect(north.y).toBeCloseTo(-110.6, 1);
    // Near the equator a degree of longitude is almost as long as one of
    // latitude: cos(6°) ≈ 0.9945.
    expect(east.x).toBeCloseTo(110.7, 1);
  });
});

describe('pickScaleM', () => {
  it('takes the largest round length within a quarter of the width', () => {
    expect(pickScaleM(600)).toBe(100);
    expect(pickScaleM(440)).toBe(100);
    expect(pickScaleM(399)).toBe(50);
    expect(pickScaleM(5000)).toBe(1000);
  });

  it('never goes below the smallest step', () => {
    expect(pickScaleM(10)).toBe(20);
  });
});

describe('projectTownMap', () => {
  const data: TownMapData = {
    center,
    streets: [
      // Crosses the pin from west to east.
      {
        kind: 'main',
        points: [
          [center.lat, center.lon - 0.001],
          [center.lat, center.lon + 0.001],
        ],
      },
      // Far away to the north: outside a 300 m window.
      {
        kind: 'street',
        points: [
          [center.lat + 0.01, center.lon],
          [center.lat + 0.011, center.lon],
        ],
      },
      // Crosses the window from north to south with both ends outside.
      {
        kind: 'path',
        points: [
          [center.lat + 0.01, center.lon + 0.0005],
          [center.lat - 0.01, center.lon + 0.0005],
        ],
      },
      // A single point cannot be drawn.
      { kind: 'street', points: [[center.lat, center.lon]] },
    ],
    areas: [
      {
        kind: 'park',
        name: 'Parque',
        points: [
          [center.lat + 0.0002, center.lon - 0.0002],
          [center.lat + 0.0002, center.lon + 0.0002],
          [center.lat - 0.0002, center.lon + 0.0002],
          [center.lat - 0.0002, center.lon - 0.0002],
          [center.lat + 0.0002, center.lon - 0.0002],
        ],
      },
      // A church with a name, far outside the window.
      {
        kind: 'church',
        name: 'Iglesia lejana',
        points: [
          [center.lat + 0.01, center.lon],
          [center.lat + 0.0101, center.lon],
          [center.lat + 0.0101, center.lon + 0.0001],
        ],
      },
      {
        kind: 'water',
        points: [
          [center.lat - 0.0005, center.lon - 0.001],
          [center.lat - 0.0005, center.lon + 0.001],
        ],
      },
    ],
  };
  const view = projectTownMap(data, { halfWidthM: 150, halfHeightM: 100 });

  it('centers the pin in a viewBox measured in meters', () => {
    expect(view.width).toBe(300);
    expect(view.height).toBe(200);
    expect(view.pin).toEqual({ x: 150, y: 100 });
    expect(view.scaleM).toBe(50);
  });

  it('draws the lines that enter the window and drops the rest', () => {
    expect(view.streets.map((street) => street.kind)).toEqual(['main', 'path']);
    expect(view.streets[0]?.d).toBe('M39.3 100L260.7 100');
  });

  it('closes the park and the church, but not a river', () => {
    expect(view.areas[0]?.d.endsWith('Z')).toBe(true);
    expect(view.areas[1]?.d.endsWith('Z')).toBe(false);
  });

  it('names the park at its middle and leaves out what is outside', () => {
    expect(view.landmarks).toEqual([
      { kind: 'park', name: 'Parque', x: 150, y: 100 },
    ]);
  });

  it('rejects an empty window', () => {
    expect(() =>
      projectTownMap(data, { halfWidthM: 0, halfHeightM: 100 }),
    ).toThrow(RangeError);
  });
});

describe('zoomLevels', () => {
  const view = { width: 900, height: 600, pin: { x: 450, y: 300 } };

  it('shows a smaller part around the pin at each level, with its scale', () => {
    expect(zoomLevels(view, [1, 1.5, 3])).toEqual([
      { zoom: 1, viewBox: '0 0 900 600', scaleM: 200, scaleShare: 22.2 },
      { zoom: 1.5, viewBox: '150 100 600 400', scaleM: 100, scaleShare: 16.7 },
      { zoom: 3, viewBox: '300 200 300 200', scaleM: 50, scaleShare: 16.7 },
    ]);
  });

  it('rejects a level farther than the whole view', () => {
    expect(() => zoomLevels(view, [0.5])).toThrow(RangeError);
  });
});

describe('mapLinks', () => {
  it('points every service at the pin', () => {
    const links = mapLinks(center);
    expect(links.google).toBe(
      'https://www.google.com/maps/dir/?api=1&destination=6.05735,-75.50265',
    );
    expect(links.waze).toBe(
      'https://waze.com/ul?ll=6.05735,-75.50265&navigate=yes',
    );
    expect(links.openStreetMap).toBe(
      'https://www.openstreetmap.org/?mlat=6.05735&mlon=-75.50265#map=17/6.05735/-75.50265',
    );
  });
});
