import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';
import { defineConfig, type Plugin } from 'vite';

const ROOT_DIR = __dirname;
const VALIDATED_DIR = resolve(ROOT_DIR, 'data/validated');
const METADATA_PUBLIC_FILES = [
  'data/metadata/source_pdf_fingerprint.json',
  'data/metadata/geoExplorerIndex.json',
  'data/metadata/sectorExplorerIndex.json',
  'data/metadata/worldMap110m.json',
  'data/verification/verification_summary.json',
  'data/verification/coverage_summary.json',
];

function serveAndCopyValidatedDatasets(): Plugin {
  let outDir = resolve(ROOT_DIR, 'dist');

  const handleDataRequest = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const urlPath = (req.url ?? '').split('?')[0] ?? '';
    if (!urlPath.startsWith('/data/')) return next();
    if (urlPath.startsWith('/data/design/') || urlPath.startsWith('/data/schemas/')) {
      return next();
    }

    const rel = urlPath.replace(/^\/data\//, '');
    const candidate = rel.startsWith('meta/')
      ? resolve(ROOT_DIR, 'data', rel.replace(/^meta\//, ''))
      : resolve(VALIDATED_DIR, rel);

    const safeValidated = candidate.startsWith(VALIDATED_DIR + sep);
    const safeMeta = METADATA_PUBLIC_FILES.some((m) => resolve(ROOT_DIR, m) === candidate);
    if ((!safeValidated && !safeMeta) || extname(candidate) !== '.json' || !existsSync(candidate)) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Dataset not found', path: urlPath }));
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.end(readFileSync(candidate));
  };

  return {
    name: 'fw2032-validated-data',
    configResolved(config) {
      outDir = resolve(ROOT_DIR, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(handleDataRequest);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleDataRequest);
    },
    closeBundle() {
      const distData = resolve(outDir, 'data');
      mkdirSync(distData, { recursive: true });
      cpSync(resolve(VALIDATED_DIR, 'part1'), resolve(distData, 'part1'), { recursive: true });
      cpSync(resolve(VALIDATED_DIR, 'part2'), resolve(distData, 'part2'), { recursive: true });
      for (const rel of METADATA_PUBLIC_FILES) {
        const dest = resolve(distData, 'meta', rel.replace(/^data\//, ''));
        mkdirSync(resolve(dest, '..'), { recursive: true });
        cpSync(resolve(ROOT_DIR, rel), dest);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const analyze = mode === 'analyze' || process.env.ANALYZE === 'true';

  return {
    plugins: [
      react(),
      tailwindcss(),
      serveAndCopyValidatedDatasets(),
      ...(analyze
        ? [
            visualizer({
              filename: resolve(ROOT_DIR, 'audit/bundle-stats.html'),
              gzipSize: true,
              brotliSize: true,
            }),
          ]
        : []),
    ],
    resolve: {
      alias: {
        '@': resolve(ROOT_DIR, 'src'),
        '@schemas': resolve(ROOT_DIR, 'data/schemas'),
        '@design': resolve(ROOT_DIR, 'data/design'),
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/echarts') || id.includes('node_modules/zrender')) {
              return 'vendor-echarts';
            }
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('node_modules/fuse.js')) {
              return 'vendor-fuse';
            }
            if (id.includes('node_modules/d3-')) {
              return 'vendor-d3';
            }
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router')
            ) {
              return 'vendor-react';
            }
          },
        },
      },
    },
  };
});
