// utils/numerology.ts

// Keep same reduction rules as your app: reduce to single digit, but preserve 11 & 22
export const reduceNumber = (n: number) => {
    let v = Math.abs(Math.floor(n));
    while (v > 9 && v !== 11 && v !== 22) {
      v = String(v)
        .split('')
        .reduce((s, d) => s + Number(d), 0);
    }
    return v;
  };
  
  export const sumDigitsOfString = (s: string) =>
    s.replace(/\D/g, '').split('').reduce((sum, ch) => sum + Number(ch || 0), 0);
  
  /**
   * Compute name -> root (Namank) using letter mapping A=1..I=9 J=1..R=9 S=1..Z=8 (repeating 1..9 cycle then 1..8).
   * Non-letters are ignored.
   */
  export function computeRootFromName(name: string): number | null {
    if (!name || !name.trim()) return null;
    const map: Record<string, number> = {
      A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
      J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
      S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8
    };
  
    const letters = name.toUpperCase().replace(/[^A-Z]/g, '').split('');
    if (letters.length === 0) return null;
    const total = letters.reduce((acc, ch) => acc + (map[ch] ?? 0), 0);
    return reduceNumber(total);
  }
  
  /**
   * Compute Destiny number from DOB string (accepted formats: YYYY-MM-DD or DD/MM/YYYY or similar).
   * Algorithm: parse dob -> destiny = reduceNumber(day + month + sumDigits(year))
   * Returns null if dob can't be parsed.
   */
  export function parseDOB(text: string): { day: number; month: number; year: number } | null {
    if (!text) return null;
    const iso = /^\d{4}-\d{2}-\d{2}$/;
    const slashes = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/;
    const digits6or8 = /^\d{6,8}$/;
  
    if (iso.test(text)) {
      const [y, m, d] = text.split('-').map(Number);
      return { day: d, month: m, year: y };
    }
    if (slashes.test(text)) {
      const [d, m, yRaw] = text.split('/').map(Number);
      const y = yRaw < 100 ? (yRaw > 20 ? 1900 + yRaw : 2000 + yRaw) : yRaw;
      return { day: d, month: m, year: y };
    }
    if (digits6or8.test(text)) {
      if (text.length === 6) {
        const d = Number(text.slice(0, 2));
        const m = Number(text.slice(2, 4));
        const yRaw = Number(text.slice(4, 6));
        const y = yRaw > 20 ? 1900 + yRaw : 2000 + yRaw;
        return { day: d, month: m, year: y };
      } else {
        const d = Number(text.slice(0, 2));
        const m = Number(text.slice(2, 4));
        const y = Number(text.slice(4));
        return { day: d, month: m, year: y };
      }
    }
    return null;
  }
  
  export function computeDestinyFromDob(dobText: string): number | null {
    const p = parseDOB(dobText);
    if (!p) return null;
    const { day, month, year } = p;
    const s = day + month + sumDigitsOfString(String(year));
    return reduceNumber(s);
  }
  
  /**
   * Moolank = reduceNumber(day)
   */
  export function computeMoolankFromDob(dobText: string): number | null {
    const p = parseDOB(dobText);
    if (!p) return null;
    return reduceNumber(p.day);
  }
  
export function computeRootFromDOB(dobText: string): number | null {
    // reuse parseDOB if you already have it in file
    const p = parseDOB(dobText);
    if (!p) return null;
    const { day, month, year } = p;
  
    // Build a digit string from day (2 digits), month (2 digits), year (4 digits or as given)
    // Ensure day/month padded to 2 digits so 1 -> '01' producing expected digits
    const dayStr = String(day).padStart(2, '0');
    const monthStr = String(month).padStart(2, '0');
    const yearStr = String(year);
  
    const digitString = `${dayStr}${monthStr}${yearStr}`; // e.g. "14071990"
    const sum = sumDigitsOfString(digitString); // sums all digits
    return reduceNumber(sum);
  }
  