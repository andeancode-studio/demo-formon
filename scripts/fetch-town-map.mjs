/**
 * Downloads the center of El Retiro from OpenStreetMap (D-65) and saves it
 * as src/data/el-retiro-map.json. It runs once, by hand, not in the build:
 *
 *   node scripts/fetch-town-map.mjs
 *
 * The data is © OpenStreetMap contributors, under the ODbL 1.0. The JSON is
 * a derived database, so it keeps that license; the drawn map carries the
 * attribution (CREDITOS.md). Uses Node's own fetch: no dependencies.
 */
import { writeFile } from 'node:fs/promises';

/** The main park of El Retiro: the pin of the map (CONTENIDO.md §8). */
const CENTER = { lat: 6.05735, lon: -75.50265 };
/** Half the side of the box, in degrees (about 450 m). */
const HALF = 0.0041;

const ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

const bbox = [
  CENTER.lat - HALF,
  CENTER.lon - HALF,
  CENTER.lat + HALF,
  CENTER.lon + HALF,
].join(',');

const QUERY = `[out:json][timeout:60];
(
  way["highway"~"^(primary|secondary|tertiary|unclassified|residential|living_street|service|pedestrian|footway)$"](${bbox});
  way["leisure"="park"](${bbox});
  way["amenity"="place_of_worship"](${bbox});
  way["waterway"~"^(river|stream)$"](${bbox});
);
out geom tags;`;

/** Street classes the map draws, from widest to thinnest. */
const STREET_KIND = {
  primary: 'main',
  secondary: 'main',
  tertiary: 'main',
  unclassified: 'street',
  residential: 'street',
  living_street: 'street',
  pedestrian: 'path',
  footway: 'path',
  service: 'path',
};

const round = (n) => Math.round(n * 1e6) / 1e6;

async function query() {
  for (const url of ENDPOINTS) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'User-Agent': 'formon-demo-map/1.0' },
      body: new URLSearchParams({ data: QUERY }),
    });
    if (response.ok) return response.json();
    console.warn(`${url}: ${response.status}, trying the next one`);
  }
  throw new Error('No Overpass server answered');
}

const data = await query();
const ways = data.elements.filter((e) => e.type === 'way' && e.geometry);
const points = (way) => way.geometry.map((p) => [round(p.lat), round(p.lon)]);

const streets = ways
  .filter((way) => way.tags.highway in STREET_KIND)
  .map((way) => ({
    kind: STREET_KIND[way.tags.highway],
    ...(way.tags.name && { name: way.tags.name }),
    points: points(way),
  }));

const areas = ways
  .filter((way) => !way.tags.highway)
  .map((way) => ({
    kind: way.tags.leisure ? 'park' : way.tags.amenity ? 'church' : 'water',
    ...(way.tags.name && { name: way.tags.name }),
    points: points(way),
  }));

const map = {
  attribution: '© OpenStreetMap contributors',
  license: 'ODbL 1.0 (https://opendatacommons.org/licenses/odbl/1-0/)',
  source: 'https://www.openstreetmap.org/copyright',
  fetched: data.osm3s?.timestamp_osm_base ?? new Date().toISOString(),
  center: CENTER,
  bounds: {
    south: round(CENTER.lat - HALF),
    west: round(CENTER.lon - HALF),
    north: round(CENTER.lat + HALF),
    east: round(CENTER.lon + HALF),
  },
  streets,
  areas,
};

await writeFile(
  new URL('../src/data/el-retiro-map.json', import.meta.url),
  `${JSON.stringify(map)}\n`,
);
console.log(`${streets.length} streets and ${areas.length} areas saved`);
