// lib/lucky-number.ts

import { NUMEROLOGY_REFERENCE, SystemResult } from "./numerology";


type SystemKey = 'chaldean' | 'pythagorean' | 'kabbalah' | 'vedic' | 'chinese';

export interface LuckyNumberResult {
  numbers: number[]; // ordered: best -> less-recommended
  reason: string; // short explanation you can show in UI
}

/**
 * Compute lucky number(s) from a SystemResult (your AnalysisResult.*.chaldean etc).
 * Preferred behavior:
 *  1. If compound exists and has high auspicious/wealth, prefer it.
 *  2. Else prefer root if it's strong.
 *  3. Else return the top-scoring number from the system reference (by wealth+auspicious).
 */
export function getLuckyNumbersFromSystemResult(
  sys: SystemResult | null | undefined,
  system: SystemKey = 'chaldean'
): LuckyNumberResult {
  if (!sys) return { numbers: [], reason: 'No system data provided' };

  const root = Number(sys.root);
  const compound = Number(sys.compound);
  const ref = (NUMEROLOGY_REFERENCE as any).numbers[system] || {};

  const candidates: Array<{ n: number; score: number; source: string }> = [];

  // helper to get score from reference (wealth + auspicious)
  const scoreFromRef = (num: number) => {
    const r = ref[num];
    if (!r) return 0;
    return (Number(r.wealth || 0) + Number(r.auspicious || 0)) / 2; // average
  };

  // prefer compound if valid
  if (!Number.isNaN(compound) && ref[compound]) {
    const sc = scoreFromRef(compound);
    candidates.push({ n: compound, score: sc, source: 'compound' });
  }

  // root fallback
  if (!Number.isNaN(root) && ref[root]) {
    const sc = scoreFromRef(root);
    candidates.push({ n: root, score: sc, source: 'root' });
  }

  // top scoring number in the reference as backup
  const allKeys = Object.keys(ref)
    .map(k => Number(k))
    .filter(k => !Number.isNaN(k));

  // build array of top-scoring numbers
  const scored = allKeys.map(k => ({ n: k, score: scoreFromRef(k) }));
  scored.sort((a, b) => b.score - a.score);

  // pick top 3 as backup candidates
  for (let i = 0; i < Math.min(3, scored.length); i++) {
    const s = scored[i];
    // avoid duplicates
    if (!candidates.find(c => c.n === s.n)) {
      candidates.push({ n: s.n, score: s.score, source: 'top' });
    }
  }

  // final order by score
  candidates.sort((a, b) => b.score - a.score);

  const numbers = candidates.map(c => c.n);
  const reason = (() => {
    if (candidates.length === 0) return 'No candidate numbers found in reference';
    const top = candidates[0];
    if (top.source === 'compound') return `Compound (${top.n}) is top candidate based on reference scores.`;
    if (top.source === 'root') return `Root (${top.n}) is top candidate based on reference scores.`;
    return `Top scoring number in ${system} system is ${top.n}.`;
  })();

  return { numbers, reason };
}

/**
 * Compute lucky numbers directly from root/compound numbers + system key.
 * Useful when UI only has root/compound (not full SystemResult).
 */
export function getLuckyNumbersFromRootCompound(
  root?: number | null,
  compound?: number | null,
  system: SystemKey = 'chaldean'
): LuckyNumberResult {
  // build a fake SystemResult-like object
  const fakeSys: SystemResult = {
    root: root ?? 0,
    compound: compound ?? 0,
    codeword: '',
    wealth: 0,
    auspicious: 0,
    positiveTraits: '',
    negativeTraits: '',
  };
  return getLuckyNumbersFromSystemResult(fakeSys, system);
}

/**
 * Small convenience: get only the single most-lucky number (or undefined).
 */
export function getTopLuckyNumber(
  sys: SystemResult | null | undefined,
  system: SystemKey = 'chaldean'
): number | undefined {
  const res = getLuckyNumbersFromSystemResult(sys, system);
  return res.numbers.length ? res.numbers[0] : undefined;
}
