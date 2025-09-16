// app/api/numerology/route.ts
import { NextRequest, NextResponse } from 'next/server';
import {
  NUMEROLOGY_REFERENCE,
  AnalysisResult,
  SystemResult,
} from '@/lib/numerology';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin':
    process.env.NODE_ENV === 'production'
      ? 'https://your-domain.com'
      : '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Preflight
export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

/* ------------------------------
   Small helpers (digit sums, reduction, dob parsing)
   ------------------------------ */
function sumDigitsFromString(s: string) {
  return s
    .replace(/\D/g, '')
    .split('')
    .reduce((acc, ch) => acc + Number(ch || 0), 0);
}
function sumDigits(n: number | string) {
  return sumDigitsFromString(String(n));
}
function reduceToSingleDigit(n: number, preserveMasters = false) {
  if (preserveMasters && [11, 22, 33].includes(n)) return n;
  let val = Number(n) || 0;
  while (val > 9) {
    val = String(val)
      .split('')
      .reduce((a, ch) => a + Number(ch), 0);
    if (preserveMasters && [11, 22, 33].includes(val)) break;
  }
  return val;
}

type DOB = { day: number; month: number; year: number } | null;
function parseDobString(dob: string): DOB {
  if (!dob || typeof dob !== 'string') return null;
  dob = dob.trim();
  const iso = /^\d{4}-\d{2}-\d{2}$/; // YYYY-MM-DD
  const slashes = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/; // DD/MM/YYYY or YYYY/MM/DD
  if (iso.test(dob)) {
    const [y, m, d] = dob.split('-');
    return { day: Number(d), month: Number(m), year: Number(y) };
  }
  if (slashes.test(dob)) {
    const parts = dob.split('/');
    if (parts.length === 3) {
      // heuristic: if first part is 4 digits, assume YYYY/MM/DD
      if (parts[0].length === 4) {
        return { day: Number(parts[2]), month: Number(parts[1]), year: Number(parts[0]) };
      } else {
        return { day: Number(parts[0]), month: Number(parts[1]), year: Number(parts[2]) };
      }
    }
  }
  const digits = dob.replace(/\D/g, '');
  if (digits.length === 8) {
    // assume DDMMYYYY
    return {
      day: Number(digits.slice(0, 2)),
      month: Number(digits.slice(2, 4)),
      year: Number(digits.slice(4)),
    };
  }
  return null;
}

/* ------------------------------
   Pinnacles & cycles (DOB)
   ------------------------------ */
function personalYearFromRoot(root: number, year = new Date().getFullYear()) {
  return reduceToSingleDigit(root + sumDigits(year));
}
function personalMonthFromPersonalYear(personalYear: number, month: number) {
  return reduceToSingleDigit(personalYear + month);
}
function pinnaclesFromDob(dob: DOB) {
  if (!dob) return null;
  const daySum = sumDigits(dob.day);
  const monthSum = sumDigits(dob.month);
  const yearSum = sumDigits(dob.year);

  const p1 = daySum + monthSum;
  const p2 = daySum + yearSum;
  const p3 = p1 + p2;

  return {
    p1: { compound: p1, root: reduceToSingleDigit(p1) },
    p2: { compound: p2, root: reduceToSingleDigit(p2) },
    p3: { compound: p3, root: reduceToSingleDigit(p3) },
  };
}

/* ------------------------------
   Lucky numbers utilities
   ------------------------------ */

type LuckyResult = { numbers: number[]; reason: string };

function lookupScoreForNumber(systemKey: keyof typeof NUMEROLOGY_REFERENCE.numbers, n: number) {
  const sys = (NUMEROLOGY_REFERENCE.numbers as any)[systemKey] as Record<string, any>;
  if (!sys) return 0;
  const entry = sys[n];
  if (entry && typeof entry === 'object') {
    return (entry.auspicious || 0) + (entry.wealth || 0);
  }
  const reduced = reduceToSingleDigit(n);
  const reducedEntry = sys[reduced];
  if (reducedEntry && typeof reducedEntry === 'object') {
    return (reducedEntry.auspicious || 0) + (reducedEntry.wealth || 0) * 0.8;
  }
  return 0;
}

function computeLuckyNumbersForSystem(
  systemKey: keyof typeof NUMEROLOGY_REFERENCE.numbers,
  compoundVal: number | undefined,
  extraCandidates: number[] = [],
  pick = 3
): LuckyResult {
  const candidatesSet = new Set<number>();

  if (typeof compoundVal === 'number' && compoundVal > 0) {
    candidatesSet.add(compoundVal);
    candidatesSet.add(reduceToSingleDigit(compoundVal));
  }

  for (const c of extraCandidates) {
    if (typeof c === 'number' && c > 0) {
      candidatesSet.add(c);
      candidatesSet.add(reduceToSingleDigit(c));
    }
  }

  for (let i = 1; i <= 9; i++) candidatesSet.add(i);

  const scored = Array.from(candidatesSet).map((n) => ({
    n,
    score: lookupScoreForNumber(systemKey, n),
  }));

  scored.sort((a, b) => b.score - a.score || a.n - b.n);

  const top = scored.slice(0, Math.max(pick, 5)).map(s => s.n);
  const uniqueTop = Array.from(new Set(top)).slice(0, pick);

  const reason = `Top picks for ${String(systemKey)} based on reference auspicious+wealth ranking.`;
  return { numbers: uniqueTop, reason };
}

/* ------------------------------
   Shared SystemResult default template
   ------------------------------ */
function makeEmptySystemResult(): SystemResult {
  return {
    root: 0,
    compound: 0,
    codeword: 'N/A',
    wealth: 0,
    auspicious: 0,
    positiveTraits: '—',
    negativeTraits: '—',
  };
}

/**
 * analyzeNumerology({ name?, dob? })
 * - name: optional full name string
 * - dob: optional dob string in accepted formats (YYYY-MM-DD, DD/MM/YYYY, DDMMYYYY, etc.)
 *
 * Returns:
 *  { result: AnalysisResult, practical?: { personalYear, personalMonth, pinnacles, lifePath, birthdayNumber, birthdayReduced, luckyNumbersSummary } }
 *
 * If dob is provided, `practical` is returned. If only name is provided, `practical` is undefined.
 */
export function analyzeNumerology(opts: { name?: string | null; dob?: string | null }) {
  const nameRaw = opts?.name ?? null;
  const dobRaw = opts?.dob ?? null;

  const nameTrim = typeof nameRaw === 'string' && nameRaw.trim().length > 0 ? nameRaw.trim() : null;
  const dobTrim = typeof dobRaw === 'string' && dobRaw.trim().length > 0 ? dobRaw.trim() : null;

  // helper to coerce optional numeric results
  const asOptNumber = (v: any): number | undefined => {
    if (v === null || v === undefined) return undefined;
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && /^\d+$/.test(v.trim())) return Number(v.trim());
    return undefined;
  };

  // prepare empty containers
  const baseDefault = makeEmptySystemResult();
  let nameResult: AnalysisResult | null = null;
  let dobResult: AnalysisResult | null = null;
  let practical: any = null;

  /* ------------------------------
     NAME PART (if given)
     ------------------------------ */
  if (nameTrim) {
    const resultName: AnalysisResult = {
      chaldean: { ...baseDefault },
      pythagorean: { ...baseDefault },
      kabbalah: { ...baseDefault },
      vedic: { ...baseDefault },
      chinese: { ...baseDefault },
    };

    const filteredName = nameTrim.toUpperCase().replace(/[^A-Z]/g, '');
    if (filteredName) {
      const sums: Record<string, number> = { chaldean: 0, pythagorean: 0, kabbalah: 0, vedic: 0, chinese: 0 };

      for (const ch of filteredName) {
        sums.chaldean += (NUMEROLOGY_REFERENCE.letters.chaldean as any)[ch] || 0;
        sums.pythagorean += (NUMEROLOGY_REFERENCE.letters.pythagorean as any)[ch] || 0;
        sums.kabbalah += (NUMEROLOGY_REFERENCE.letters.kabbalah as any)[ch] || 0;
        sums.vedic += (NUMEROLOGY_REFERENCE.letters.vedic as any)[ch] || 0;
        sums.chinese += (NUMEROLOGY_REFERENCE.letters.chinese as any)[ch] || 0;
      }

      resultName.chaldean.compound = Number(sums.chaldean || 0);
      resultName.pythagorean.compound = Number(sums.pythagorean || 0);
      resultName.kabbalah.compound = Number(sums.kabbalah || 0);
      resultName.vedic.compound = Number(sums.vedic || 0);
      resultName.chinese.compound = Number(sums.chinese || 0);

      const VOWELS = new Set(['A','E','I','O','U','Y']);
      let vowelsSumChaldean = 0;
      let consonantsSumChaldean = 0;
      for (const ch of filteredName) {
        const val = (NUMEROLOGY_REFERENCE.letters.chaldean as any)[ch] || 0;
        if (VOWELS.has(ch)) vowelsSumChaldean += val;
        else consonantsSumChaldean += val;
      }

      const chCompoundVal = resultName.chaldean.compound as number;
      const nameNumberRaw = reduceToSingleDigit(chCompoundVal, false);
      const soulNumberRaw = reduceToSingleDigit(vowelsSumChaldean, false);
      const personalityNumberRaw = reduceToSingleDigit(consonantsSumChaldean, false);

      (resultName.chaldean as any).nameNumber = asOptNumber(nameNumberRaw);
      (resultName.chaldean as any).destinyNumber = asOptNumber(nameNumberRaw);
      (resultName.chaldean as any).soulNumber = asOptNumber(soulNumberRaw);
      (resultName.chaldean as any).personalityNumber = asOptNumber(personalityNumberRaw);

      (resultName.chaldean as any).soul = typeof (resultName.chaldean as any).soulNumber === 'number' ? (resultName.chaldean as any).soulNumber : undefined;
      (resultName.chaldean as any).personality = typeof (resultName.chaldean as any).personalityNumber === 'number' ? (resultName.chaldean as any).personalityNumber : undefined;
      (resultName.chaldean as any).name = typeof (resultName.chaldean as any).nameNumber === 'number' ? (resultName.chaldean as any).nameNumber : undefined;
      (resultName.chaldean as any).destiny = typeof (resultName.chaldean as any).destinyNumber === 'number' ? (resultName.chaldean as any).destinyNumber : undefined;

      const chInfo = (NUMEROLOGY_REFERENCE.numbers.chaldean as any)[chCompoundVal];
      if (chInfo) {
        resultName.chaldean = { ...resultName.chaldean, ...chInfo, compound: chCompoundVal, root: resultName.chaldean.root || reduceToSingleDigit(chCompoundVal, false) } as any;
      } else {
        const chRoot = reduceToSingleDigit(chCompoundVal, false);
        resultName.chaldean.root = chRoot;
        const chRootInfo = (NUMEROLOGY_REFERENCE.numbers.chaldean as any)[chRoot];
        if (chRootInfo) Object.assign(resultName.chaldean, chRootInfo);
      }
      if (!resultName.chaldean.root) resultName.chaldean.root = reduceToSingleDigit(chCompoundVal, false);

      const pCompoundVal = resultName.pythagorean.compound as number;
      const pRoot = reduceToSingleDigit(pCompoundVal, true);
      resultName.pythagorean.root = pRoot;
      if ([11,22,33].includes(pRoot)) {
        resultName.pythagorean.isMaster = true;
        const master = (NUMEROLOGY_REFERENCE.masters as any)[pRoot];
        if (master) {
          resultName.pythagorean.masterTitle = master.title;
          resultName.pythagorean.masterDescription = master.description;
        }
        const masterTraits = (NUMEROLOGY_REFERENCE.numbers.pythagorean as any)[pRoot];
        if (masterTraits) Object.assign(resultName.pythagorean, masterTraits);
      } else if ([13,14,16,19].includes(pCompoundVal)) {
        resultName.pythagorean.isKarmicDebt = true;
        const karmicInfo = (NUMEROLOGY_REFERENCE.karmicDebts as any)[pCompoundVal];
        if (karmicInfo) {
          resultName.pythagorean.karmicDebtTitle = karmicInfo.title;
          resultName.pythagorean.karmicDebtDescription = karmicInfo.description;
        }
        const karmicTraits = (NUMEROLOGY_REFERENCE.numbers.pythagorean as any)[pCompoundVal];
        if (karmicTraits) Object.assign(resultName.pythagorean, karmicTraits);
      } else {
        const rootInfo = (NUMEROLOGY_REFERENCE.numbers.pythagorean as any)[pRoot];
        if (rootInfo) Object.assign(resultName.pythagorean, rootInfo);
      }

      const kRoot = ((sums.kabbalah - 1) % 9) + 1;
      resultName.kabbalah.root = kRoot;
      resultName.kabbalah.compound = sums.kabbalah;
      const kInfo = (NUMEROLOGY_REFERENCE.numbers.kabbalah as any)[kRoot];
      if (kInfo) Object.assign(resultName.kabbalah, kInfo);

      const vRoot = reduceToSingleDigit(sums.vedic, true);
      resultName.vedic.root = vRoot;
      resultName.vedic.compound = sums.vedic;
      const vInfo = (NUMEROLOGY_REFERENCE.numbers.vedic as any)[vRoot];
      if (vInfo) Object.assign(resultName.vedic, vInfo);

      const cRoot = sums.chinese > 0 ? ((sums.chinese - 1) % 9) + 1 : 0;
      resultName.chinese.root = cRoot;
      resultName.chinese.compound = sums.chinese;
      const cInfo = (NUMEROLOGY_REFERENCE.numbers.chinese as any)[cRoot];
      if (cInfo) Object.assign(resultName.chinese, cInfo);

      try {
        (resultName.chaldean as any).luckyNumbers = computeLuckyNumbersForSystem('chaldean', sums.chaldean).numbers || [];
        (resultName.pythagorean as any).luckyNumbers = computeLuckyNumbersForSystem('pythagorean', sums.pythagorean).numbers || [];
        (resultName.kabbalah as any).luckyNumbers = computeLuckyNumbersForSystem('kabbalah', sums.kabbalah).numbers || [];
        (resultName.vedic as any).luckyNumbers = computeLuckyNumbersForSystem('vedic', sums.vedic).numbers || [];
        (resultName.chinese as any).luckyNumbers = computeLuckyNumbersForSystem('chinese', sums.chinese).numbers || [];
      } catch (e) {
        console.error('Lucky computation error (name)', e);
        (resultName.chaldean as any).luckyNumbers = [];
        (resultName.pythagorean as any).luckyNumbers = [];
        (resultName.kabbalah as any).luckyNumbers = [];
        (resultName.vedic as any).luckyNumbers = [];
        (resultName.chinese as any).luckyNumbers = [];
      }
    }

    nameResult = resultName;
  }

  /* ------------------------------
     DOB PART (if given)
     ------------------------------ */
  function parseDobSafe(dobStr: string) {
    try {
      return parseDobString(dobStr);
    } catch (e) {
      return null;
    }
  }

  if (dobTrim) {
    const dob = parseDobSafe(dobTrim);
    if (!dob) {
      throw new Error('Invalid DOB format. Accepts YYYY-MM-DD, DD/MM/YYYY, or DDMMYYYY.');
    }

    const resultDob: AnalysisResult = {
      chaldean: { ...baseDefault },
      pythagorean: { ...baseDefault },
      kabbalah: { ...baseDefault },
      vedic: { ...baseDefault },
      chinese: { ...baseDefault },
    };

    const d = String(dob.day).padStart(2,'0');
    const m = String(dob.month).padStart(2,'0');
    const y = String(dob.year);
    const dobCompound = sumDigitsFromString(`${d}${m}${y}`);

    // Chaldean
    resultDob.chaldean.compound = dobCompound;
    // UPDATED LOGIC HERE: Set Chaldean root from birthdayReduced
    const birthdayReduced = reduceToSingleDigit(dob.day);
    resultDob.chaldean.root = birthdayReduced;
    
    // Look up traits based on the Root number
    const chInfo = (NUMEROLOGY_REFERENCE.numbers.chaldean as any)[birthdayReduced];
    if (chInfo) {
      Object.assign(resultDob.chaldean, chInfo);
    }
    
    // DOB-specific fields
    const lifePath = reduceToSingleDigit(dobCompound, true);
    (resultDob.chaldean as any).lifePath = lifePath;
    (resultDob.chaldean as any).birthdayNumber = dob.day;
    (resultDob.chaldean as any).birthdayReduced = birthdayReduced;

    // Pythagorean
    resultDob.pythagorean.compound = dobCompound;
    const pRoot = reduceToSingleDigit(dobCompound, true);
    resultDob.pythagorean.root = pRoot;
    if ([11,22,33].includes(pRoot)) {
      resultDob.pythagorean.isMaster = true;
      const master = (NUMEROLOGY_REFERENCE.masters as any)[pRoot];
      if (master) {
        resultDob.pythagorean.masterTitle = master.title;
        resultDob.pythagorean.masterDescription = master.description;
      }
      const masterTraits = (NUMEROLOGY_REFERENCE.numbers.pythagorean as any)[pRoot];
      if (masterTraits) Object.assign(resultDob.pythagorean, masterTraits);
    } else if ([13,14,16,19].includes(dobCompound)) {
      resultDob.pythagorean.isKarmicDebt = true;
      const kd = (NUMEROLOGY_REFERENCE.karmicDebts as any)[dobCompound];
      if (kd) {
        resultDob.pythagorean.karmicDebtTitle = kd.title;
        resultDob.pythagorean.karmicDebtDescription = kd.description;
      }
      const karmicTraits = (NUMEROLOGY_REFERENCE.numbers.pythagorean as any)[dobCompound];
      if (karmicTraits) Object.assign(resultDob.pythagorean, karmicTraits);
    } else {
      const rootInfo = (NUMEROLOGY_REFERENCE.numbers.pythagorean as any)[pRoot];
      if (rootInfo) Object.assign(resultDob.pythagorean, rootInfo);
    }

    // Kabbalah
    const kRoot = ((dobCompound - 1) % 9) + 1;
    resultDob.kabbalah.compound = dobCompound;
    resultDob.kabbalah.root = kRoot;
    const kInfo = (NUMEROLOGY_REFERENCE.numbers.kabbalah as any)[kRoot];
    if (kInfo) Object.assign(resultDob.kabbalah, kInfo);

    // Vedic
    resultDob.vedic.compound = dobCompound;
    const vRoot = reduceToSingleDigit(dobCompound, true);
    resultDob.vedic.root = vRoot;
    const vInfo = (NUMEROLOGY_REFERENCE.numbers.vedic as any)[vRoot];
    if (vInfo) Object.assign(resultDob.vedic, vInfo);

    // Chinese
    resultDob.chinese.compound = dobCompound;
    const cRoot = dobCompound > 0 ? ((dobCompound - 1) % 9) + 1 : 0;
    resultDob.chinese.root = cRoot;
    const cInfo = (NUMEROLOGY_REFERENCE.numbers.chinese as any)[cRoot];
    if (cInfo) Object.assign(resultDob.chinese, cInfo);

    // Cycles & Pinnacles
    const personalYear = personalYearFromRoot(resultDob.chaldean.root || resultDob.pythagorean.root || 0);
    const personalMonth = personalMonthFromPersonalYear(personalYear, dob.month);
    const pinnacles = pinnaclesFromDob(dob);

    // Lucky numbers (dob-derived)
    try {
      (resultDob.chaldean as any).luckyNumbers = computeLuckyNumbersForSystem('chaldean', dobCompound, [
        pinnacles?.p1?.compound || 0,
        pinnacles?.p2?.compound || 0,
        pinnacles?.p3?.compound || 0,
      ]).numbers || [];
      (resultDob.pythagorean as any).luckyNumbers = computeLuckyNumbersForSystem('pythagorean', dobCompound).numbers || [];
      (resultDob.kabbalah as any).luckyNumbers = computeLuckyNumbersForSystem('kabbalah', dobCompound).numbers || [];
      (resultDob.vedic as any).luckyNumbers = computeLuckyNumbersForSystem('vedic', dobCompound).numbers || [];
      (resultDob.chinese as any).luckyNumbers = computeLuckyNumbersForSystem('chinese', dobCompound).numbers || [];
    } catch (e) {
      console.error('Lucky computation error (dob)', e);
      (resultDob.chaldean as any).luckyNumbers = [];
      (resultDob.pythagorean as any).luckyNumbers = [];
      (resultDob.kabbalah as any).luckyNumbers = [];
      (resultDob.vedic as any).luckyNumbers = [];
      (resultDob.chinese as any).luckyNumbers = [];
    }

    (resultDob.chaldean as any).soul = undefined;
    (resultDob.chaldean as any).personality = undefined;
    (resultDob.chaldean as any).name = undefined;
    (resultDob.chaldean as any).destiny = undefined;
    (resultDob.chaldean as any).soulNumber = undefined;
    (resultDob.chaldean as any).personalityNumber = undefined;
    (resultDob.chaldean as any).nameNumber = undefined;
    (resultDob.chaldean as any).destinyNumber = undefined;

    practical = {
      personalYear,
      personalMonth,
      pinnacles,
      lifePath: (resultDob.chaldean as any).lifePath,
      birthdayNumber: dob.day,
      birthdayReduced: reduceToSingleDigit(dob.day),
      luckyNumbersSummary: {
        chaldean: (resultDob.chaldean as any).luckyNumbers || [],
        pythagorean: (resultDob.pythagorean as any).luckyNumbers || [],
        kabbalah: (resultDob.kabbalah as any).luckyNumbers || [],
        vedic: (resultDob.vedic as any).luckyNumbers || [],
        chinese: (resultDob.chinese as any).luckyNumbers || [],
      },
    };

    dobResult = resultDob;
  }

  /* ------------------------------
     MERGE/RETURN logic
     ------------------------------ */
  if (!nameResult && dobResult) {
    return { result: dobResult, practical };
  }
  if (nameResult && !dobResult) {
    return { result: nameResult, practical: undefined };
  }

  const mergeUnique = (a: any[] = [], b: any[] = []) => Array.from(new Set([...(a || []), ...(b || [])]));

  const merged: any = {
    chaldean: { ...(baseDefault as any), ...(dobResult?.chaldean || {}), ...(nameResult?.chaldean || {}) },
    pythagorean: { ...(dobResult?.pythagorean || {}), ...(nameResult?.pythagorean || {}) },
    kabbalah: { ...(dobResult?.kabbalah || {}), ...(nameResult?.kabbalah || {}) },
    vedic: { ...(dobResult?.vedic || {}), ...(nameResult?.vedic || {}) },
    chinese: { ...(dobResult?.chinese || {}), ...(nameResult?.chinese || {}) },
  };

  merged.chaldean.root = typeof (dobResult as any)?.chaldean?.root === 'number'
      ? (dobResult as any).chaldean.root
      : typeof (nameResult as any)?.chaldean?.root === 'number'
      ? (nameResult as any).chaldean.root
      : (merged.chaldean.root ?? reduceToSingleDigit(merged.chaldean.compound || 0, false));

  merged.chaldean.compound = typeof (dobResult as any)?.chaldean?.compound === 'number'
      ? (dobResult as any).chaldean.compound
      : typeof (nameResult as any)?.chaldean?.compound === 'number'
      ? (nameResult as any).chaldean.compound
      : (merged.chaldean.compound ?? 0);

  const nSoul = (nameResult as any)?.chaldean?.soul ?? (nameResult as any)?.chaldean?.soulNumber;
  const nPersonality = (nameResult as any)?.chaldean?.personality ?? (nameResult as any)?.chaldean?.personalityNumber;
  const nName = (nameResult as any)?.chaldean?.name ?? (nameResult as any)?.chaldean?.nameNumber;
  const nDestiny = (nameResult as any)?.chaldean?.destiny ?? (nameResult as any)?.chaldean?.destinyNumber;

  merged.chaldean.soulNumber = asOptNumber(nSoul);
  merged.chaldean.personalityNumber = asOptNumber(nPersonality);
  merged.chaldean.nameNumber = asOptNumber(nName);
  merged.chaldean.destinyNumber = asOptNumber(nDestiny);

  merged.chaldean.soul = typeof merged.chaldean.soulNumber === 'number' ? merged.chaldean.soulNumber : undefined;
  merged.chaldean.personality = typeof merged.chaldean.personalityNumber === 'number' ? merged.chaldean.personalityNumber : undefined;
  merged.chaldean.name = typeof merged.chaldean.nameNumber === 'number' ? merged.chaldean.nameNumber : undefined;
  merged.chaldean.destiny = typeof merged.chaldean.destinyNumber === 'number' ? merged.chaldean.destinyNumber : undefined;

  if (dobResult?.chaldean?.lifePath) merged.chaldean.lifePath = dobResult.chaldean.lifePath;
  if (dobResult?.chaldean?.birthdayNumber) merged.chaldean.birthdayNumber = dobResult.chaldean.birthdayNumber;
  if (dobResult?.chaldean?.birthdayReduced) merged.chaldean.birthdayReduced = dobResult.chaldean.birthdayReduced;

  merged.chaldean.luckyNumbers = mergeUnique((dobResult as any)?.chaldean?.luckyNumbers, (nameResult as any)?.chaldean?.luckyNumbers);
  merged.pythagorean.luckyNumbers = mergeUnique((dobResult as any)?.pythagorean?.luckyNumbers, (nameResult as any)?.pythagorean?.luckyNumbers);
  merged.kabbalah.luckyNumbers = mergeUnique((dobResult as any)?.kabbalah?.luckyNumbers, (nameResult as any)?.kabbalah?.luckyNumbers);
  merged.vedic.luckyNumbers = mergeUnique((dobResult as any)?.vedic?.luckyNumbers, (nameResult as any)?.vedic?.luckyNumbers);
  merged.chinese.luckyNumbers = mergeUnique((dobResult as any)?.chinese?.luckyNumbers, (nameResult as any)?.chinese?.luckyNumbers);

  return { result: merged as AnalysisResult, practical };
}


/* ------------------------------
   POST handler
   Accepts JSON body with either:
     { dob: 'YYYY-MM-DD' } OR { name: 'Full Name' }
   Always returns `data.result` (AnalysisResult). If dob path, also returns `data.practical`.
   ------------------------------ */
   export async function POST(request: NextRequest) {
    try {
      const body = await request.json();
      // normalize body - handle nested shapes where client accidentally sent { name: { name: 'Alice' } }
      const rawName = (body && (body.name ?? body?.input ?? body?.payload)) ?? null;
      const rawDob = (body && (body.dob ?? body?.date)) ?? null;
  
      const nameStr =
        typeof rawName === 'string'
          ? rawName
          : rawName && typeof rawName === 'object' && typeof rawName.name === 'string'
          ? rawName.name
          : null;
  
      const dobStr =
        typeof rawDob === 'string'
          ? rawDob
          : rawDob && typeof rawDob === 'object' && typeof rawDob.dob === 'string'
          ? rawDob.dob
          : null;
  
      // debug log to inspect incoming body if unexpected
      if (!nameStr && !dobStr) {
        console.warn('Numerology POST received unexpected body shape:', JSON.stringify(body));
      }
  
      // Basic validation: at least one of name or dob required
      if ((!nameStr || typeof nameStr !== 'string' || nameStr.trim().length === 0) && (!dobStr || typeof dobStr !== 'string' || dobStr.trim().length === 0)) {
        return NextResponse.json(
          { success: false, error: 'Name or dob is required and cannot be empty' },
          { status: 400, headers: corsHeaders }
        );
      }
  
      // Optional length check for name
      if (nameStr && nameStr.length > 100) {
        return NextResponse.json(
          { success: false, error: 'Name is too long (max 100 characters)' },
          { status: 400, headers: corsHeaders }
        );
      }
  
      // Call unified analyzer
      try {
        const { result, practical } = analyzeNumerology({
          name: nameStr ? String(nameStr).trim() : undefined,
          dob: dobStr ? String(dobStr).trim() : undefined,
        });
  
        const analysisType = nameStr && dobStr ? 'combined' : (dobStr ? 'dob' : 'name');
  
        return NextResponse.json(
          {
            success: true,
            data: {
              result,
              // include practical only when present (DOB)
              ...(practical ? { practical } : {}),
              inputText: nameStr && dobStr ? `${String(nameStr).trim()} | ${String(dobStr).trim()}` : (nameStr ? String(nameStr).trim() : String(dobStr).trim()),
              analysisType,
              timestamp: new Date().toISOString(),
            },
          },
          { status: 200, headers: corsHeaders }
        );
      } catch (err) {
        // If analyzeNumerology throws (e.g. invalid DOB format), return 400
        console.error('Analyze error:', err);
        return NextResponse.json(
          { success: false, error: 'Analysis failed', message: String(err) },
          { status: 400, headers: corsHeaders }
        );
      }
    } catch (error) {
      console.error('Numerology API Error:', error);
      return NextResponse.json(
        {
          success: false,
          error: 'Internal server error',
          message:
            process.env.NODE_ENV === 'development'
              ? String(error)
              : 'Something went wrong',
        },
        { status: 500, headers: corsHeaders }
      );
    }
  }
  

// GET health
export async function GET() {
  return NextResponse.json(
    {
      status: 'healthy',
      service: 'Numero Numerology API',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
    },
    { status: 200, headers: corsHeaders }
  );
}

