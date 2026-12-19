/**
 * The map of El Retiro (D-65): the OpenStreetMap extract that
 * scripts/fetch-town-map.mjs saved, checked and typed for the domain. The
 * JSON stores kinds as plain strings; anything unknown is left out.
 */
import raw from './el-retiro-map.json';
import type {
  AreaKind,
  LatLon,
  StreetKind,
  TownMapData,
} from '../domain/town-map';

const STREET_KINDS: readonly string[] = ['main', 'street', 'path'];
const AREA_KINDS: readonly string[] = ['park', 'church', 'water'];

const isStreetKind = (kind: string): kind is StreetKind =>
  STREET_KINDS.includes(kind);
const isAreaKind = (kind: string): kind is AreaKind =>
  AREA_KINDS.includes(kind);
const toPoints = (points: readonly number[][]): LatLon[] =>
  points.flatMap(([lat, lon]) =>
    lat === undefined || lon === undefined ? [] : [[lat, lon] as const],
  );

export const townMap: TownMapData = {
  center: raw.center,
  streets: raw.streets.flatMap(({ kind, points }) =>
    isStreetKind(kind) ? [{ kind, points: toPoints(points) }] : [],
  ),
  areas: raw.areas.flatMap(({ kind, points, name }) =>
    isAreaKind(kind) ? [{ kind, points: toPoints(points), name }] : [],
  ),
};

/** When the data was downloaded from OpenStreetMap. */
export const townMapDate = raw.fetched;
