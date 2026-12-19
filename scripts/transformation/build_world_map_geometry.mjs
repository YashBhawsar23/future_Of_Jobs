/**
 * Reproducibly generates pre-projected Natural Earth 1:110m SVG geometry for the
 * FutureWork 2032 Economy Explorer (/economies).
 *
 * Source attribution:
 * - Geographic boundaries: Natural Earth 1:110m Admin 0 Countries (Public Domain / CC0)
 *   packaged by world-atlas v2.0.2 (ISC License).
 * - Projection: d3-geo geoNaturalEarth1 fitted to 960x480 SVG viewBox (Antarctica excluded
 *   to prioritize populated labour-market territories).
 * - Small city-states / SAR territories absent from 1:110m polygons (Bahrain 048,
 *   Hong Kong SAR China 344, Singapore 702) receive exact projected centroid pin markers.
 */

/* global console */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import * as topojson from 'topojson-client';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const WORLD_ATLAS_PATH = path.join(ROOT, 'node_modules/world-atlas/countries-110m.json');
const GEO_META_PATH = path.join(ROOT, 'data/validated/part2/geographic-metadata.json');
const OUT_PATH = path.join(ROOT, 'data/metadata/worldMap110m.json');

const SMALL_TERRITORY_COORDS = {
  '048': { name: 'Bahrain', coords: [50.5577, 26.0667] },
  '344': { name: 'Hong Kong SAR, China', coords: [114.1694, 22.3193] },
  '702': { name: 'Singapore', coords: [103.8198, 1.3521] },
};

function round1(n) {
  return Math.round(n * 10) / 10;
}

function roundSvgPath(d) {
  if (!d) return '';
  return d.replace(/-?\d+\.\d+/g, (m) => {
    const val = round1(parseFloat(m));
    return Number.isInteger(val) ? String(val) : String(val);
  });
}

function main() {
  const world = JSON.parse(fs.readFileSync(WORLD_ATLAS_PATH, 'utf8'));
  const geoMeta = JSON.parse(fs.readFileSync(GEO_META_PATH, 'utf8'));

  const allFeatures = topojson.feature(world, world.objects.countries).features;
  // Exclude Antarctica (ISO numeric 010) to maximize readable inhabited land area
  const populatedFeatures = allFeatures.filter((f) => String(f.id ?? '').padStart(3, '0') !== '010');

  const collection = { type: 'FeatureCollection', features: populatedFeatures };
  const projection = geoNaturalEarth1().fitExtent(
    [
      [12, 14],
      [948, 466],
    ],
    collection,
  );
  const pathGen = geoPath(projection);

  const coveredSet = new Set(geoMeta.economies.map((e) => e.isoNumeric));
  const polygonIds = new Set();

  const features = populatedFeatures
    .map((f) => {
      const isoNumeric = String(f.id ?? '').padStart(3, '0');
      polygonIds.add(isoNumeric);
      const rawD = pathGen(f);
      if (!rawD) return null;
      const d = roundSvgPath(rawD);
      const centroid = pathGen.centroid(f);
      const bounds = pathGen.bounds(f);
      const width = Math.abs(bounds[1][0] - bounds[0][0]);
      const height = Math.abs(bounds[1][1] - bounds[0][1]);
      const bboxArea = round1(width * height);
      const cx = Number.isFinite(centroid[0]) ? round1(centroid[0]) : 0;
      const cy = Number.isFinite(centroid[1]) ? round1(centroid[1]) : 0;

      return {
        isoNumeric,
        neName: String(f.properties?.name ?? isoNumeric),
        covered: coveredSet.has(isoNumeric),
        d,
        cx,
        cy,
        pointOnly: false,
        smallAreaPin: coveredSet.has(isoNumeric) && bboxArea < 48,
      };
    })
    .filter(Boolean);

  for (const [isoNumeric, info] of Object.entries(SMALL_TERRITORY_COORDS)) {
    if (!polygonIds.has(isoNumeric)) {
      const projected = projection(info.coords);
      if (!projected) continue;
      features.push({
        isoNumeric,
        neName: info.name,
        covered: coveredSet.has(isoNumeric),
        d: '',
        cx: round1(projected[0]),
        cy: round1(projected[1]),
        pointOnly: true,
        smallAreaPin: true,
      });
    }
  }

  const coveredRendered = features.filter((f) => f.covered);
  if (coveredRendered.length !== 55) {
    throw new Error(`Expected 55 covered economies on map, got ${coveredRendered.length}`);
  }

  const output = {
    schemaVersion: '1.0.0',
    projection: 'Natural Earth (d3.geoNaturalEarth1)',
    viewBox: '0 0 960 480',
    attribution: {
      boundaries: 'Natural Earth 1:110m Admin 0 Countries (Public Domain / CC0)',
      package: 'world-atlas v2.0.2 (ISC License)',
      policyNote:
        'Unshaded hatched territories reflect absence of WEF >=20 employer response threshold (VL-010), never zero change or political endorsement.',
    },
    coveredCount: coveredRendered.length,
    totalFeatures: features.length,
    features,
  };

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, JSON.stringify(output), 'utf8');
  console.log(
    `Wrote ${features.length} features (${coveredRendered.length} covered) to ${OUT_PATH} (${fs.statSync(OUT_PATH).size} bytes)`,
  );
}

main();
