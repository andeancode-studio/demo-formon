/**
 * The map of the town as a plan (D-65): turns OpenStreetMap coordinates into
 * SVG paths in meters around the pin, plus the graphic scale and the links
 * to get there. Pure, so the projection has tests and the component only
 * draws what it gets.
 *
 * At the size of a town center (under 1 km) the Earth is flat enough: a
 * local equirectangular projection is off by less than a pixel.
 */

export interface GeoPoint {
  readonly lat: number;
  readonly lon: number;
}

/** [lat, lon], as the JSON stores it (short, for a 50 KB file). */
export type LatLon = readonly [number, number];

export type StreetKind = 'main' | 'street' | 'path';
export type AreaKind = 'park' | 'church' | 'water';

export interface TownMapData {
  readonly center: GeoPoint;
  readonly streets: readonly {
    readonly kind: StreetKind;
    readonly points: readonly LatLon[];
  }[];
  readonly areas: readonly {
    readonly kind: AreaKind;
    readonly points: readonly LatLon[];
  }[];
}

export interface TownMapWindow {
  /** Meters from the pin to the left and right edges. */
  readonly halfWidthM: number;
  /** Meters from the pin to the top and bottom edges. */
  readonly halfHeightM: number;
}

export interface TownMapView {
  /** The viewBox, in meters: the pin is at the center. */
  readonly width: number;
  readonly height: number;
  readonly streets: readonly {
    readonly kind: StreetKind;
    readonly d: string;
  }[];
  readonly areas: readonly { readonly kind: AreaKind; readonly d: string }[];
  readonly pin: { readonly x: number; readonly y: number };
  /** The graphic scale: a round number of meters (= units of the viewBox). */
  readonly scaleM: number;
}

/** Meters per degree of latitude, and of longitude at the equator. */
const M_PER_DEG_LAT = 110_574;
const M_PER_DEG_LON = 111_320;

/** Round lengths the scale bar can show, in meters. */
const SCALE_STEPS = [20, 50, 100, 200, 500, 1000] as const;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Meters east (x) and south (y) of the origin; y grows down, like SVG. */
export function toLocalMeters(
  point: LatLon,
  origin: GeoPoint,
): { x: number; y: number } {
  const [lat, lon] = point;
  const cos = Math.cos((origin.lat * Math.PI) / 180);
  return {
    x: (lon - origin.lon) * M_PER_DEG_LON * cos,
    y: -(lat - origin.lat) * M_PER_DEG_LAT,
  };
}

/** The largest round length that fits in a quarter of the width. */
export function pickScaleM(widthM: number): number {
  const fits = SCALE_STEPS.filter((step) => step <= widthM / 4);
  return fits.at(-1) ?? SCALE_STEPS[0];
}

/**
 * Projects the map into a window around the pin. Lines that never enter
 * the window are left out (the SVG clips the rest), so a small map does
 * not carry the streets of the whole box.
 */
export function projectTownMap(
  data: TownMapData,
  window: TownMapWindow,
): TownMapView {
  const { halfWidthM, halfHeightM } = window;
  if (!(halfWidthM > 0 && halfHeightM > 0)) {
    throw new RangeError('The map window must be larger than 0 m');
  }
  const toView = (point: LatLon) => {
    const { x, y } = toLocalMeters(point, data.center);
    return { x: x + halfWidthM, y: y + halfHeightM };
  };
  const width = halfWidthM * 2;
  const height = halfHeightM * 2;
  const inside = (p: { x: number; y: number }) =>
    p.x >= 0 && p.x <= width && p.y >= 0 && p.y <= height;
  // A line can cross the window with both ends outside: test its box.
  const touches = (points: readonly { x: number; y: number }[]) => {
    if (points.some(inside)) return true;
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    return (
      Math.min(...xs) <= width &&
      Math.max(...xs) >= 0 &&
      Math.min(...ys) <= height &&
      Math.max(...ys) >= 0
    );
  };
  const path = (points: readonly { x: number; y: number }[], close: boolean) =>
    points
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${round1(p.x)} ${round1(p.y)}`)
      .join('') + (close ? 'Z' : '');

  const streets = data.streets.flatMap((street) => {
    const points = street.points.map(toView);
    return points.length > 1 && touches(points)
      ? [{ kind: street.kind, d: path(points, false) }]
      : [];
  });
  const areas = data.areas.flatMap((area) => {
    const points = area.points.map(toView);
    return points.length > 1 && touches(points)
      ? [{ kind: area.kind, d: path(points, area.kind !== 'water') }]
      : [];
  });

  return {
    width,
    height,
    streets,
    areas,
    pin: { x: halfWidthM, y: halfHeightM },
    scaleM: pickScaleM(width),
  };
}

export interface MapLinks {
  /** Directions in Google Maps (opens the app on the phone). */
  readonly google: string;
  readonly waze: string;
  readonly openStreetMap: string;
}

/** Links to get to the pin; none of them loads anything on our page. */
export function mapLinks(pin: GeoPoint): MapLinks {
  const at = `${pin.lat},${pin.lon}`;
  return {
    google: `https://www.google.com/maps/dir/?api=1&destination=${at}`,
    waze: `https://waze.com/ul?ll=${at}&navigate=yes`,
    openStreetMap: `https://www.openstreetmap.org/?mlat=${pin.lat}&mlon=${pin.lon}#map=17/${pin.lat}/${pin.lon}`,
  };
}
