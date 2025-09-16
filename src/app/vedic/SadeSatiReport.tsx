import React, { useState, useEffect } from 'react';
import * as Astronomy from 'astronomy-engine';

/**
 * SadeSatiReport.tsx
 *
 * Component to compute a Sade Sati report for a natal chart (primaryResult).
 *
 * Usage:
 * <SadeSatiReport
 *   primaryResult={result} // KundaliResult from calculateVedicKundali (sidereal longitudes)
 *   latitude={latitude} // natal birth latitude (optional, used if you want to recompute ephemeris locally)
 *   longitude={longitude} // natal birth longitude (optional)
 *   futureCount={2} // how many future Sade Sati cycles to compute
 * />
 *
 * Notes:
 * - This component computes Sade Sati start/end by using astronomy-engine to
 *   evaluate Saturn's sidereal longitude (Lahiri ayanamsa) over time and finds
 *   the continuous interval when Saturn occupies the sign before natal Moon,
 *   the natal Moon sign, and the sign after (classical Sade Sati). The
 *   algorithm is iterative and refined to hour-level accuracy.
 * - The component will automatically compute the current Sade Sati window and
 *   a number of future cycles (default 2) as soon as `primaryResult` is
 *   provided — no button click required. A compute button is retained to
 *   manually re-run if desired.
 */

type PlanetPosition = {
  longitude: number; // sidereal degrees 0..360
  sign: number; // 1..12
};

type KundaliResult = {
  moonSign: string;
  planetaryPositions: Record<string, PlanetPosition>;
  ascendant: { longitude: number; sign: number; dms: string };
};

function normalize360(a: number) {
  let v = a % 360;
  if (v < 0) v += 360;
  return v;
}

function computeLahiriAyanamsa(jsDate: Date) {
  const year = jsDate.getUTCFullYear();
  const month = jsDate.getUTCMonth() + 1;
  const day = jsDate.getUTCDate();
  const t = year + (month - 0.5) / 12 + day / 365.25 - 1950.0;
  const arcsecBase = 22 * 3600 + 27 * 60;
  const driftArcsecPerYear = 50.290966;
  const ayanArcsec = arcsecBase + driftArcsecPerYear * t;
  return (ayanArcsec / 3600) % 360;
}

function getTropicalEclipticLongitudeSafe(body: Astronomy.Body, jsDate: Date) {
  try {
    if (body === Astronomy.Body.Sun) {
      const s = Astronomy.SunPosition(jsDate);
      return normalize360(s.elon);
    }
  } catch (e) {
    // fallthrough
  }
  const geo = Astronomy.GeoVector(body, jsDate, false);
  const ecl = Astronomy.Ecliptic(geo);
  return normalize360(ecl.elon);
}

function siderealLongitudeOfSaturn(jsDate: Date) {
  const tropical = getTropicalEclipticLongitudeSafe(Astronomy.Body.Saturn, jsDate);
  const ayan = computeLahiriAyanamsa(jsDate);
  return normalize360(tropical - ayan);
}

function signIndexFromSidereal(lon: number) {
  return Math.floor(normalize360(lon) / 30) + 1; // 1..12
}

const RASI_NAMES = [
  'Mesh (Aries)',
  'Vrishabha (Taurus)',
  'Mithuna (Gemini)',
  'Karka (Cancer)',
  'Simha (Leo)',
  'Kanya (Virgo)',
  'Tula (Libra)',
  'Vrishchika (Scorpio)',
  'Dhanu (Sagittarius)',
  'Makara (Capricorn)',
  'Kumbha (Aquarius)',
  'Meena (Pisces)',
];

// find the nearest date (search forwards/backwards) where Saturn's sidereal sign becomes targetSign
// direction: +1 forward in time, -1 backward in time
// limitYears: how many years to search in that direction
async function findSignBoundary(
  targetSign: number,
  startDate: Date,
  direction: 1 | -1,
  limitYears = 50
): Promise<Date | null> {
  const msPerDay = 24 * 3600 * 1000;
  const endDate = new Date(startDate.getTime());
  endDate.setUTCFullYear(endDate.getUTCFullYear() + direction * limitYears);

  // coarse step (days) — use 7 days for speed and reliability
  const stepDays = 7 * direction;
  let cursor = new Date(startDate.getTime());

  // locate interval where sign equals targetSign
  let prevSign = signIndexFromSidereal(siderealLongitudeOfSaturn(cursor));

  while ((direction === 1 && cursor <= endDate) || (direction === -1 && cursor >= endDate)) {
    cursor = new Date(cursor.getTime() + stepDays * msPerDay);
    const s = signIndexFromSidereal(siderealLongitudeOfSaturn(cursor));
    if (s === targetSign && prevSign !== targetSign) {
      // found an interval between cursor - stepDays and cursor where sign changed into targetSign
      const low = new Date(cursor.getTime() - stepDays * msPerDay);
      const high = cursor;

      // binary refine to ~hour accuracy
      let lo = low.getTime();
      let hi = high.getTime();
      for (let i = 0; i < 45; i++) {
        const mid = Math.floor((lo + hi) / 2);
        const midDate = new Date(mid);
        const midSign = signIndexFromSidereal(siderealLongitudeOfSaturn(midDate));
        if (midSign === targetSign) {
          hi = mid;
        } else {
          lo = mid;
        }
      }
      return new Date(hi);
    }
    prevSign = s;
  }
  return null;
}

// find first exit date from a sign (the time when sign != targetSign after a given start)
async function findSignExitAfter(targetSign: number, startDate: Date, limitYears = 50): Promise<Date | null> {
  const msPerDay = 24 * 3600 * 1000;
  const endDate = new Date(startDate.getTime());
  endDate.setUTCFullYear(endDate.getUTCFullYear() + limitYears);
  const stepDays = 7;
  let cursor = new Date(startDate.getTime());

  while (cursor <= endDate) {
    cursor = new Date(cursor.getTime() + stepDays * msPerDay);
    const s = signIndexFromSidereal(siderealLongitudeOfSaturn(cursor));
    if (s !== targetSign) {
      // interval between cursor-step and cursor
      const low = new Date(cursor.getTime() - stepDays * msPerDay);
      const high = cursor;
      let lo = low.getTime();
      let hi = high.getTime();
      for (let i = 0; i < 45; i++) {
        const mid = Math.floor((lo + hi) / 2);
        const midDate = new Date(mid);
        const midSign = signIndexFromSidereal(siderealLongitudeOfSaturn(midDate));
        if (midSign !== targetSign) {
          hi = mid;
        } else {
          lo = mid;
        }
      }
      return new Date(hi);
    }
  }
  return null;
}

export default function SadeSatiReport({
  primaryResult,
  latitude,
  longitude,
  futureCount = 2,
}: {
  primaryResult: KundaliResult | null;
  latitude?: number;
  longitude?: number;
  futureCount?: number; // how many future sade sati cycles to compute
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<any | null>(null);
  const [futureCycles, setFutureCycles] = useState<any[]>([]);

  async function computeAllSadeSati() {
    setError(null);
    setReport(null);
    setFutureCycles([]);
    setLoading(true);

    try {
      if (!primaryResult) throw new Error('Primary kundali result required');
      const moonPos = primaryResult.planetaryPositions.Moon;
      if (!moonPos) throw new Error('Moon position not found in primary result');

      const natalMoonSidereal = moonPos.longitude; // assumed sidereal
      const natalSign = Math.floor(natalMoonSidereal / 30) + 1; // 1..12

      const prevSign = ((natalSign + 10) % 12) + 1; // natal - 1
      const nextSign = (natalSign % 12) + 1; // natal + 1

      const now = new Date();

      // Find the most recent entry into prevSign (search backward up to 50 years)
      const entryIntoPrev = await findSignBoundary(prevSign, now, -1, 50);
      const candidateEntry = entryIntoPrev ?? (await findSignBoundary(prevSign, now, 1, 50));
      if (!candidateEntry) throw new Error('Could not locate Saturn entry into the sign before natal Moon in search window');

      // From that entry, find when Saturn first enters nextSign after the candidateEntry
      const entryIntoNext = await findSignBoundary(nextSign, candidateEntry, 1, 50);
      if (!entryIntoNext) throw new Error('Could not locate Saturn entry into the sign after natal Moon in search window');

      // Then find the first time Saturn leaves nextSign after it entered
      const finalExit = await findSignExitAfter(nextSign, entryIntoNext, 50);
      if (!finalExit) throw new Error('Could not locate Saturn exit from final sign in search window');

      // Determine current status and which phase Saturn is in now
      const satNow = siderealLongitudeOfSaturn(now);
      const satSignNow = signIndexFromSidereal(satNow);

      let phase: 'Before' | 'In Prev' | 'In Natal' | 'In Next' | 'After' = 'Before';
      const inRange = now >= candidateEntry && now <= finalExit;
      if (!inRange) phase = now < candidateEntry ? 'Before' : 'After';
      else if (satSignNow === prevSign) phase = 'In Prev';
      else if (satSignNow === natalSign) phase = 'In Natal';
      else if (satSignNow === nextSign) phase = 'In Next';

      const baseReport = {
        natalMoonSidereal,
        natalSign,
        prevSign,
        nextSign,
        currentSatSign: satSignNow,
        phase,
      };

      const currentCycle = {
        sadeStart: candidateEntry,
        sadeEnd: finalExit,
        ...baseReport,
      };

      // Compute future cycles by iteratively searching after finalExit
      const futures: any[] = [];
      let searchAfter = new Date(finalExit.getTime() + 24 * 3600 * 1000);
      for (let i = 0; i < Math.max(0, futureCount); i++) {
        // find next entry into prevSign after searchAfter
        const nextEntryPrev = await findSignBoundary(prevSign, searchAfter, 1, 100);
        if (!nextEntryPrev) break;
        const nextEntryIntoNext = await findSignBoundary(nextSign, nextEntryPrev, 1, 100);
        if (!nextEntryIntoNext) break;
        const nextFinalExit = await findSignExitAfter(nextSign, nextEntryIntoNext, 100);
        if (!nextFinalExit) break;
        futures.push({ sadeStart: nextEntryPrev, sadeEnd: nextFinalExit });
        // advance searchAfter slightly beyond nextFinalExit
        searchAfter = new Date(nextFinalExit.getTime() + 24 * 3600 * 1000);
      }

      setReport(currentCycle);
      setFutureCycles(futures);
    } catch (e: any) {
      console.error(e);
      setError(e?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }

  // auto-run when primaryResult becomes available
  useEffect(() => {
    if (primaryResult) {
      computeAllSadeSati();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primaryResult, futureCount]);

  function fmt(d: Date) {
    return d.toLocaleString();
  }

  return (
    <div className='mt-6'>
      <div className='bg-gray-800 border-gray-700 p-4 rounded-md'>
        <div className='flex items-center justify-between'>
          <div>
            <h3 className='text-lg font-semibold'>Sade Sati Report</h3>
            <div className='text-xs text-gray-400'>Calculates current and future Sade Sati windows (Saturn transiting the sign before, the natal Moon sign and the sign after). Uses Lahiri sidereal calculation.</div>
          </div>
          <div>
      
          </div>
        </div>

        {error && <div className='mt-3 text-red-400 text-sm'>{error}</div>}

        {!primaryResult && (
          <div className='mt-3 text-sm text-gray-300'>Provide a primary kundali (result) to compute Sade Sati automatically.</div>
        )}

        {report && (
          <div className='mt-4'>
            <div className='text-sm text-gray-300'>Natal Moon: <strong>{RASI_NAMES[report.natalSign - 1]} ({report.natalSign})</strong></div>
            <div className='text-sm text-gray-300'>Current Saturn sign: <strong>{RASI_NAMES[report.currentSatSign - 1]} ({report.currentSatSign})</strong></div>
            <div className='text-sm text-gray-300'>Current phase: <strong>{report.phase}</strong></div>

            <div className='mt-3 p-3 bg-gray-700/40 rounded'>
              <div className='text-sm font-semibold'>Current Sade Sati Window</div>
              <div className='text-xs text-gray-400'>Start</div>
              <div className='text-sm text-white'>{fmt(report.sadeStart)}</div>
              <div className='text-xs text-gray-400 mt-2'>End</div>
              <div className='text-sm text-white'>{fmt(report.sadeEnd)}</div>
              <div className='text-xs text-gray-400 mt-2'>Rasi sequence: <strong>{RASI_NAMES[report.prevSign - 1]}</strong> → <strong>{RASI_NAMES[report.natalSign - 1]}</strong> → <strong>{RASI_NAMES[report.nextSign - 1]}</strong></div>
            </div>

            {futureCycles.length > 0 && (
              <div className='mt-4'>
                <div className='text-sm font-semibold'>Future Sade Sati Cycles</div>
                <div className='mt-2 grid grid-cols-1 md:grid-cols-2 gap-3'>
                  {futureCycles.map((c, i) => (
                    <div key={i} className='p-3 bg-gray-700/30 rounded'>
                      <div className='text-xs text-gray-400'>Cycle #{i + 1}</div>
                      <div className='text-sm text-white mt-1'>Start: {fmt(c.sadeStart)}</div>
                      <div className='text-sm text-white mt-1'>End: {fmt(c.sadeEnd)}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </div>
  );
}
