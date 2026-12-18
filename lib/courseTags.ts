const CANONICAL_DEGREE_MAP: Record<string, string> = {
  BE: 'B.E',
  ME: 'M.E',
  BTECH: 'B.Tech',
  MTECH: 'M.Tech',
  BSC: 'BSc',
  MSC: 'MSc',
  BCOM: 'B.Com',
  MCOM: 'M.Com',
  BBA: 'BBA',
  MBA: 'MBA',
  BCA: 'BCA',
  MCA: 'MCA',
  BPT: 'BPT',
  MPT: 'MPT',
  BOT: 'BOT',
  BHA: 'BHA',
  MHA: 'MHA',
  BHS: 'BHS',
  BSW: 'BSW',
  MSW: 'MSW',
  MPSW: 'M.PSW',
  MMSW: 'M.MSW',
  MPH: 'MPH',
  BASLP: 'BASLP',
  MASLP: 'MASLP',
  MLIBISC: 'M.Lib.I.Sc',
  MLIBLSC: 'M.Lib.I.Sc',
  BPHARM: 'B.Pharm',
  DPHARM: 'D.Pharm',
  MPHARM: 'M.Pharm',
  PHARMD: 'Pharm.D',
  BARCH: 'B.Arch',
  BOPTOM: 'B.Optom',
  BED: 'B.Ed',
  MED: 'M.Ed',
  DED: 'D.Ed',
  BDES: 'B.Des',
  MDES: 'M.Des',
  LLB: 'LLB',
  LLM: 'LLM',
  BALLB: 'BA LLB',
  BBALLB: 'BBA LLB',
  MBBS: 'MBBS',
  BDS: 'BDS',
  BAMS: 'BAMS',
  BHMS: 'BHMS',
  BUMS: 'BUMS',
  BNYS: 'BNYS',
  MD: 'MD',
  MS: 'MS',
  MDS: 'MDS',
  PHD: 'Ph.D',
  GNM: 'GNM',
  ANM: 'ANM',
  DMLT: 'DMLT',
  PGDM: 'PGDM',
  BMS: 'BMS',
  BHM: 'BHM',
  BA: 'BA',
  MA: 'MA',
  PBBSCNURSING: 'PB BSc Nursing',
  POSTBASICBSCNURSING: 'PB BSc Nursing',
  BSCNURSING: 'BSc Nursing',
  MSCNURSING: 'MSc Nursing',
  BSCMLT: 'BSc MLT',
  BMLT: 'BSc MLT',
  BSCCARDIACCARE: 'BSc Cardiac Care',
  BSCOTTECHNOLOGY: 'BSc OT Technology',
  BSCRADIOLOGY: 'BSc Radiology',
  BSCAGRICULTURE: 'BSc Agriculture',
  PGDIPLOMA: 'PG Diploma',
  POSTGRADUATEDIPLOMA: 'PG Diploma',
  DIPLOMA: 'Diploma',
  POLYTECHNIC: 'Polytechnic',
};

const DEGREE_NAME_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\b(?:PB|P\.?\s*B\.?|Post[\s-]+Basic)[\s.]+(?:B\.?\s*Sc\.?|Bachelor\s+of\s+Science)(?:\s+in|\s*[-–—(])?\s*Nursing\b/i, label: 'PB BSc Nursing' },
  { pattern: /\b(?:B\.?\s*Sc\.?|Bachelor\s+of\s+Science)(?:\s+in|\s*[-–—(])?\s*Nursing\b/i, label: 'BSc Nursing' },
  { pattern: /\b(?:M\.?\s*Sc\.?|Master\s+of\s+Science)(?:\s+in|\s*[-–—(])?\s*Nursing\b/i, label: 'MSc Nursing' },
  { pattern: /\b(?:B\.?\s*Sc\.?\s*MLT|BMLT)\b/i, label: 'BSc MLT' },
  { pattern: /\b(?:PG|P\.?\s*G\.?|Post[\s-]+Graduate)\s*Diploma\b/i, label: 'PG Diploma' },
  { pattern: /\bBBA\s*LL\.?B\b/i, label: 'BBA LLB' },
  { pattern: /\bBA\s*LL\.?B\b/i, label: 'BA LLB' },
  { pattern: /\bPharm\.?\s*D\b|\bDoctor\s+of\s+Pharmacy\b/i, label: 'Pharm.D' },
  { pattern: /\bB\.?\s*Pharm\b|\bBachelor\s+of\s+Pharmacy\b/i, label: 'B.Pharm' },
  { pattern: /\bD\.?\s*Pharm\b|\bDiploma\s+in\s+Pharmacy\b/i, label: 'D.Pharm' },
  { pattern: /\bM\.?\s*Pharm\b|\bMaster\s+of\s+Pharmacy\b/i, label: 'M.Pharm' },
  { pattern: /\bM\.?\s*Lib\.?\s*[Il]\.?\s*Sc\.?\b/i, label: 'M.Lib.I.Sc' },
  { pattern: /\bM\.?\s*PSW\b|\bMaster\s+of\s+Psychiatric\s+Social\s+Work\b/i, label: 'M.PSW' },
  { pattern: /\bM\.?\s*MSW\b|\bMaster\s+of\s+Medical\s+Social\s+Work\b/i, label: 'M.MSW' },
  { pattern: /\bB\.?\s*Arch\b|\bBachelor\s+of\s+Architecture\b/i, label: 'B.Arch' },
  { pattern: /\bB\.?\s*Optom\b|\bBachelor\s+of\s+Optometry\b/i, label: 'B.Optom' },
  { pattern: /\bB\.?\s*Tech\b|\bBachelor\s+of\s+Technology\b/i, label: 'B.Tech' },
  { pattern: /\bM\.?\s*Tech\b|\bMaster\s+of\s+Technology\b/i, label: 'M.Tech' },
  { pattern: /\bB\.?\s*Com\b|\bBachelor\s+of\s+Commerce\b/i, label: 'B.Com' },
  { pattern: /\bM\.?\s*Com\b|\bMaster\s+of\s+Commerce\b/i, label: 'M.Com' },
  { pattern: /\bB\.?\s*Des\b|\bBachelor\s+of\s+Design\b/i, label: 'B.Des' },
  { pattern: /\bM\.?\s*Des\b|\bMaster\s+of\s+Design\b/i, label: 'M.Des' },
  { pattern: /\bB\.?\s*Ed\b|\bBachelor\s+of\s+Education\b/i, label: 'B.Ed' },
  { pattern: /\bM\.?\s*Ed\b|\bMaster\s+of\s+Education\b/i, label: 'M.Ed' },
  { pattern: /\bD\.?\s*Ed\b/i, label: 'D.Ed' },
  { pattern: /\bB\.?\s*B\.?\s*A\b|\bBachelor\s+of\s+Business\s+Administration\b/i, label: 'BBA' },
  { pattern: /\bM\.?\s*B\.?\s*A\b|\bMaster\s+of\s+Business\s+Administration\b/i, label: 'MBA' },
  { pattern: /\bB\.?\s*C\.?\s*A\b|\bBachelor\s+of\s+Computer\s+Applications?\b/i, label: 'BCA' },
  { pattern: /\bM\.?\s*C\.?\s*A\b|\bMaster\s+of\s+Computer\s+Applications?\b/i, label: 'MCA' },
  { pattern: /\bB\.?\s*P\.?\s*T\b|\bBachelor\s+of\s+Physiotherapy\b/i, label: 'BPT' },
  { pattern: /\bM\.?\s*P\.?\s*T\b|\bMaster\s+of\s+Physiotherapy\b/i, label: 'MPT' },
  { pattern: /\bB\.?\s*O\.?\s*T\b|\bBachelor\s+of\s+Occupational\s+Therapy\b/i, label: 'BOT' },
  { pattern: /\bB\.?\s*H\.?\s*A\b|\bBachelor\s+of\s+Hospital\s+Administration\b/i, label: 'BHA' },
  { pattern: /\bM\.?\s*H\.?\s*A\b|\bMaster\s+of\s+Hospital\s+Administration\b/i, label: 'MHA' },
  { pattern: /\bB\.?\s*H\.?\s*S\b/i, label: 'BHS' },
  { pattern: /\bB\.?\s*S\.?\s*W\b|\bBachelor\s+of\s+Social\s+Work\b/i, label: 'BSW' },
  { pattern: /\bM\.?\s*S\.?\s*W\b|\bMaster\s+of\s+Social\s+Work\b/i, label: 'MSW' },
  { pattern: /\b(?:M\.?\s*P\.?\s*H|Master\s+of\s+Public\s+Health)\b/i, label: 'MPH' },
  { pattern: /\bB\.?\s*A\.?\s*S\.?\s*L\.?\s*P\b|\bBachelor\s+of\s+Audiology\s*(?:&|and)\s*Speech(?:\s*[-–—]?\s*Language\s+Pathology)?\b/i, label: 'BASLP' },
  { pattern: /\bM\.?\s*A\.?\s*S\.?\s*L\.?\s*P\b|\bMaster\s+of\s+Audiology\s*(?:&|and)\s*Speech(?:\s*[-–—]?\s*Language\s+Pathology)?\b/i, label: 'MASLP' },
  { pattern: /\bB\.?\s*Sc\.?\b|\bBachelor\s+of\s+Science\b/i, label: 'BSc' },
  { pattern: /\bM\.?\s*Sc\.?\b|\bMaster\s+of\s+Science\b/i, label: 'MSc' },
  { pattern: /\bMBBS\b|\bBachelor\s+of\s+Medicine\s*(?:&|and)\s*Bachelor\s+of\s+Surgery\b/i, label: 'MBBS' },
  { pattern: /\bBDS\b|\bBachelor\s+of\s+Dental\s+Surgery\b/i, label: 'BDS' },
  { pattern: /\bBAMS\b/i, label: 'BAMS' },
  { pattern: /\bBHMS\b/i, label: 'BHMS' },
  { pattern: /\bGNM\b/i, label: 'GNM' },
  { pattern: /\bANM\b/i, label: 'ANM' },
  { pattern: /\bDMLT\b/i, label: 'DMLT' },
  { pattern: /\bPGDM\b/i, label: 'PGDM' },
  { pattern: /\bBMS\b/i, label: 'BMS' },
  { pattern: /\bBHM\b|\bBachelor\s+of\s+Hotel\s+Management\b/i, label: 'BHM' },
  { pattern: /\bLL\.?B\b|\bBachelor\s+of\s+Laws?\b/i, label: 'LLB' },
  { pattern: /\bLL\.?M\b|\bMaster\s+of\s+Laws?\b/i, label: 'LLM' },
  { pattern: /\bDiploma\b/i, label: 'Diploma' },
  { pattern: /\bBachelor\s+of\s+Engineering\b|\bB\.E\b|\bB\s+E\b|\bBE\b/, label: 'B.E' },
  { pattern: /\bMaster\s+of\s+Engineering\b|\bM\.E\b|\bM\s+E\b|\bME\b/, label: 'M.E' },
  { pattern: /\bBachelor\s+of\s+Arts\b|\bB\.A\b|^BA\b/, label: 'BA' },
  { pattern: /\bMaster\s+of\s+Arts\b|\bM\.A\b|^MA\b/, label: 'MA' },
];

const PRESERVED_ACRONYMS = new Set(['OT', 'ICU', 'CT', 'MRI', 'MLT', 'AI', 'IT', 'EV']);

function splitOutsideParens(input: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  for (const ch of input) {
    if (ch === '(') depth += 1;
    else if (ch === ')' && depth > 0) depth -= 1;
    if ((ch === ',' || ch === '/') && depth === 0) {
      if (current.trim()) parts.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function matchDegreePattern(text: string): string | null {
  for (const { pattern, label } of DEGREE_NAME_PATTERNS) {
    if (pattern.test(text)) return label;
  }
  return null;
}

function canonicalizeDegreeToken(token: string): string {
  const trimmed = token.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  const compact = trimmed.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (CANONICAL_DEGREE_MAP[compact]) return CANONICAL_DEGREE_MAP[compact];
  const matched = matchDegreePattern(trimmed);
  if (matched) return matched;
  return trimmed;
}

function formatCleanTitleFallback(rawName: string): string {
  const withoutParens = rawName
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s\-–—,/]+|[\s\-–—,/]+$/g, '');

  if (!withoutParens) return '';

  const needsTitleCase = !/[a-z]/.test(withoutParens);
  let formatted = withoutParens;
  if (needsTitleCase) {
    formatted = withoutParens
      .split(' ')
      .map((word) => {
        const upper = word.toUpperCase();
        if (upper === '&') return '&';
        if (PRESERVED_ACRONYMS.has(upper)) return upper;
        if (word.length <= 1) return word.toLowerCase();
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ');
  }

  if (formatted.length > 36) {
    const sliced = formatted.slice(0, 36);
    const lastSpace = sliced.lastIndexOf(' ');
    formatted = (lastSpace > 12 ? sliced.slice(0, lastSpace) : sliced).trim();
  }

  return formatted;
}

export function normalizeCourseTags(course: { name?: string; degreeType?: string }): string[] {
  const degreeType =
    typeof course.degreeType === 'string' ? course.degreeType.trim().replace(/\s+/g, ' ') : '';
  if (degreeType && !/^(?:other|n\/?a|none|-+)$/i.test(degreeType)) {
    return splitOutsideParens(degreeType)
      .map((part) => canonicalizeDegreeToken(part))
      .filter(Boolean);
  }

  const rawName = typeof course.name === 'string' ? course.name.trim().replace(/\s+/g, ' ') : '';
  if (!rawName) return [];

  const prefixMatch = rawName.match(/^(.+?)(?:\s+(?:WITH|IN)\b|\s*[-–—]|$)/i);
  const prefix = prefixMatch ? prefixMatch[1].trim() : '';
  if (prefix) {
    const segments = splitOutsideParens(prefix);
    if (segments.length >= 2) {
      const mapped = segments.map((s) => {
        const withoutParens = s.replace(/\([^)]*\)/g, ' ').trim();
        const compact = withoutParens.toUpperCase().replace(/[^A-Z0-9]/g, '');
        return CANONICAL_DEGREE_MAP[compact] || null;
      });
      if (mapped.every(Boolean)) {
        return mapped as string[];
      }
    }
  }

  const matched = matchDegreePattern(rawName);
  if (matched) return [matched];

  const fallback = formatCleanTitleFallback(rawName);
  return fallback ? [fallback] : [];
}
