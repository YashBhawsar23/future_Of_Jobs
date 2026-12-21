/* global process, console */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const TEXT_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.html',
  '.json',
  '.txt',
  '.svg',
  '.xml',
  '.map',
]);

const FORBIDDEN_FILENAMES = [
  'source_pdf_fingerprint.json',
  'dataset_manifest.json',
  'extraction_manifest.json',
  'profile_extraction_manifest.json',
  'profile_extraction_exceptions.json',
  '.env',
];

const FORBIDDEN_PATH_PATTERNS = [
  { name: 'windows_drive_path', regex: /[A-Za-z]:\\+(?:Users|Program Files|Windows|Videos|Desktop|Documents)/i },
  { name: 'windows_drive_slash_path', regex: /[A-Za-z]:\/+(?:Users|Program Files|Windows|Videos|Desktop|Documents)/i },
  { name: 'unix_home_path', regex: /(?:^|[\s"'`])(?:\/Users\/|\/home\/)[A-Za-z0-9._-]+/ },
  { name: 'developer_username_path', regex: /(?:Users|home)[\\/]+Yash\b/i },
  { name: 'source_pdf_filename', regex: /WEF_Future_of_Jobs_Report_2027\.pdf/i },
  { name: 'audit_or_scratch_ref', regex: /(?:audit|scratch)[\\/]+(?:screenshots|renders|stage)/i },
  { name: 'private_key_header', regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/ },
];

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

/**
 * Scans a built production directory (default `dist/`) for non-public assets,
 * internal filesystem paths, original PDF files, audit artifacts, or secrets.
 */
export function scanProductionAssets(distDir = resolve(process.cwd(), 'dist')) {
  const files = walkFiles(distDir);
  const violations = [];
  let totalBytes = 0;

  for (const file of files) {
    const rel = relative(distDir, file).replace(/\\/g, '/');
    const st = statSync(file);
    totalBytes += st.size;
    const ext = extname(file).toLowerCase();
    const base = rel.split('/').pop() ?? '';

    if (ext === '.pdf') {
      violations.push({ file: rel, rule: 'pdf_file_in_dist', detail: 'Original or derived PDF must not ship in dist/' });
    }
    if (FORBIDDEN_FILENAMES.includes(base) || base.startsWith('.env.')) {
      violations.push({ file: rel, rule: 'forbidden_dev_file', detail: `Non-public file "${base}" found in dist/` });
    }
    if (rel.startsWith('audit/') || rel.startsWith('scratch/') || rel.includes('playwright-report') || rel.includes('test-results')) {
      violations.push({ file: rel, rule: 'internal_audit_artifact', detail: 'Internal audit/test artifact found in dist/' });
    }

    if (TEXT_EXTENSIONS.has(ext)) {
      const content = readFileSync(file, 'utf-8');
      for (const pat of FORBIDDEN_PATH_PATTERNS) {
        const match = pat.regex.exec(content);
        if (match) {
          violations.push({
            file: rel,
            rule: pat.name,
            detail: match[0].slice(0, 100),
          });
        }
      }
    }
  }

  return {
    distDir,
    fileCount: files.length,
    totalBytes,
    violations,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const report = scanProductionAssets();
  console.log(
    `dist_files=${report.fileCount} dist_bytes=${report.totalBytes} violations=${report.violations.length}`,
  );
  if (report.violations.length > 0) {
    for (const v of report.violations) {
      console.error(`FAIL [${v.rule}] ${v.file}: ${v.detail}`);
    }
    process.exit(1);
  }
}
