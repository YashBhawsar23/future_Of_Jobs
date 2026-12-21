export type ResearchIdKind = 'FIG' | 'TBL' | 'BOX' | 'VL';

export interface ParsedResearchId {
  kind: ResearchIdKind;
  code: string;
  normalized: string;
}

const KIND_MAP: Readonly<Record<string, ResearchIdKind>> = {
  fig: 'FIG',
  figure: 'FIG',
  tbl: 'TBL',
  table: 'TBL',
  box: 'BOX',
  vl: 'VL',
};

const EXACT_ID_PATTERN =
  /^(fig(?:ure)?|tbl|table|box|vl)[\s._-]*(b?\d+\.\d+|a\d+|\d{1,3})$/i;

const EMBEDDED_ID_PATTERN =
  /\b(fig(?:ure)?|tbl|table|box|vl)[\s._-]*(b?\d+\.\d+|a\d+|\d{1,3})\b/gi;

function buildParsedId(rawKind: string, rawCode: string): ParsedResearchId | null {
  const kind = KIND_MAP[rawKind.toLowerCase()];
  if (!kind) return null;
  let code = rawCode.toUpperCase();
  if (kind === 'VL') {
    if (!/^\d{1,3}$/.test(code)) return null;
    code = code.padStart(3, '0');
  } else if (!/^(B?\d+\.\d+|A\d+)$/.test(code)) {
    return null;
  }
  return { kind, code, normalized: `${kind}-${code}` };
}

/**
 * Parses a query if and only if the entire trimmed input is a single explicit
 * report or ledger identifier (e.g. "Figure 5.12", "FIG-5.12", "Fig. B3.2",
 * "Table 4.1", "Table A1", "Box 1.1", "VL-001", "vl 001").
 */
export function isExactIdentifierQuery(raw: string): ParsedResearchId | null {
  const trimmed = raw.trim().replace(/[.,;:!?]+$/, '');
  if (!trimmed) return null;
  const match = EXACT_ID_PATTERN.exec(trimmed);
  if (!match) return null;
  return buildParsedId(match[1]!, match[2]!);
}

/**
 * Extracts all normalized research identifiers present in an entry ID or label
 * (e.g. "Box 1.1 / Fig B1.1" -> ["BOX-1.1", "FIG-B1.1"]).
 */
export function extractIdentifiersFromLabel(text: string): string[] {
  const found = new Set<string>();
  if (!text) return [];
  EMBEDDED_ID_PATTERN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = EMBEDDED_ID_PATTERN.exec(text)) !== null) {
    const parsed = buildParsedId(m[1]!, m[2]!);
    if (parsed) found.add(parsed.normalized);
  }
  return Array.from(found);
}

/**
 * Returns true if any candidate identifier string (entry ID, alias, or label)
 * resolves to the exact normalized target identifier.
 */
export function matchesResearchIdentifier(
  target: ParsedResearchId,
  candidates: (string | undefined)[],
): boolean {
  for (const c of candidates) {
    if (!c) continue;
    if (extractIdentifiersFromLabel(c).includes(target.normalized)) {
      return true;
    }
  }
  return false;
}
