import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { scanProductionAssets } from '../../../scripts/audit/check_dist_safety.mjs';

describe('FC-001 Production Asset Safety & Metadata Exclusion', () => {
  it('excludes source_pdf_fingerprint.json from vite.config.ts public metadata while preserving local copy', () => {
    const viteCfg = readFileSync(resolve(process.cwd(), 'vite.config.ts'), 'utf-8');
    expect(viteCfg).not.toContain('source_pdf_fingerprint.json');
    expect(existsSync(resolve(process.cwd(), 'data/metadata/source_pdf_fingerprint.json'))).toBe(true);
  });

  it('detects synthetic filesystem paths, usernames, PDFs, secrets, and forbidden dev files', () => {
    const dir = mkdtempSync(join(tmpdir(), 'fw2032-safety-'));
    try {
      mkdirSync(join(dir, 'data'), { recursive: true });
      writeFileSync(join(dir, 'source_pdf_fingerprint.json'), '{}');
      writeFileSync(join(dir, 'leak.json'), '{"p":"c:\\\\Users\\\\Yash\\\\Videos\\\\WEF_Future_of_Jobs_Report_2027.pdf"}');
      writeFileSync(join(dir, 'unix.js'), 'const home = "/Users/dev/project";');
      writeFileSync(join(dir, 'key.txt'), '-----BEGIN RSA PRIVATE KEY-----');
      writeFileSync(join(dir, 'report.pdf'), 'fake-pdf');

      const result = scanProductionAssets(dir);
      const rules = new Set(result.violations.map((v: { rule: string }) => v.rule));
      expect(rules.has('forbidden_dev_file')).toBe(true);
      expect(rules.has('windows_drive_path')).toBe(true);
      expect(rules.has('developer_username_path')).toBe(true);
      expect(rules.has('source_pdf_filename')).toBe(true);
      expect(rules.has('unix_home_path')).toBe(true);
      expect(rules.has('private_key_header')).toBe(true);
      expect(rules.has('pdf_file_in_dist')).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
