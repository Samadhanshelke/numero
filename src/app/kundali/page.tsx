'use client'
import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Globe, Info } from 'lucide-react';
import { computeDestinyFromDob, computeRootFromDOB, computeRootFromName } from '@/utils/numerology';

// VedicKundaliPanel (expanded)
// - Adds house meanings, zodiac (Sun sign) and rashi (Lagna) name display
// - Re-uses mock kundali generator when API not available
// - Adds insights: health, dos/don'ts, strengths/challenges, career, marriage years
// NOTE: This uses a deterministic MOCK kundali when no backend API is available.
// For correct rashi/lagna use a proper astronomy/ephemeris service on the server.

export default function VedicKundaliPanel({ onBack }: { onBack?: () => void }) {
  const [name, setName] = useState('');
  const [dob, setDob] = useState(''); // YYYY-MM-DD
  const [time, setTime] = useState(''); // HH:MM (24h) optional
  const [location, setLocation] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [kundali, setKundali] = useState<any | null>(null);

  // ------------------ House meanings (reusable mapping) ------------------
  const houseMeanings: Record<number, string> = {
    1: 'Self, personality, physical body, appearance, first impressions.',
    2: 'Wealth, family, speech, values and early education.',
    3: 'Courage, siblings, short journeys, communication and skills.',
    4: 'Home, mother, comforts, property, inner emotional security.',
    5: 'Creativity, children, intelligence, romance and speculative gains.',
    6: 'Service, health, debts, enemies and daily work.',
    7: 'Marriage, partnership, public relations and contracts.',
    8: 'Transformation, inheritance, occult, sudden events and longevity matters.',
    9: 'Luck, higher learning, long journeys, dharma and fortune.',
    10: 'Career, public image, profession, ambitions and status.',
    11: 'Gains, social circle, elder siblings and outcomes of desires.',
    12: 'Losses, foreign lands, solitude, spirituality and hidden matters.',
  };

  // ------------------ Rashi (Lagna) names for house indices ------------------
  const rashiNames: Record<number, string> = {
    1: 'Aries (Mesh)',
    2: 'Taurus (Vrishabha)',
    3: 'Gemini (Mithuna)',
    4: 'Cancer (Karka)',
    5: 'Leo (Simha)',
    6: 'Virgo (Kanya)',
    7: 'Libra (Tula)',
    8: 'Scorpio (Vrishchika)',
    9: 'Sagittarius (Dhanu)',
    10: 'Capricorn (Makara)',
    11: 'Aquarius (Kumbha)',
    12: 'Pisces (Meena)',
  };

  // ------------------ Zodiac / Sun sign calculation (approx. by date ranges) ------------------
  const sunSignRanges = [
    { sign: 'Capricorn', start: '12-22', end: '01-19' },
    { sign: 'Aquarius', start: '01-20', end: '02-18' },
    { sign: 'Pisces', start: '02-19', end: '03-20' },
    { sign: 'Aries', start: '03-21', end: '04-19' },
    { sign: 'Taurus', start: '04-20', end: '05-20' },
    { sign: 'Gemini', start: '05-21', end: '06-20' },
    { sign: 'Cancer', start: '06-21', end: '07-22' },
    { sign: 'Leo', start: '07-23', end: '08-22' },
    { sign: 'Virgo', start: '08-23', end: '09-22' },
    { sign: 'Libra', start: '09-23', end: '10-22' },
    { sign: 'Scorpio', start: '10-23', end: '11-21' },
    { sign: 'Sagittarius', start: '11-22', end: '12-21' },
  ];

  function getSunSignFromDOB(dobIso: string) {
    if (!dobIso) return '—';
    const parts = dobIso.split('-');
    if (parts.length !== 3) return '—';
    const month = Number(parts[1]);
    const day = Number(parts[2]);
    if (!Number.isFinite(month) || !Number.isFinite(day)) return '—';

    for (const r of sunSignRanges) {
      const [sM, sD] = r.start.split('-').map(Number);
      const [eM, eD] = r.end.split('-').map(Number);

      // if range wraps year end (e.g. Dec 22 -> Jan 19)
      if (sM > eM) {
        if ((month === sM && day >= sD) || (month === eM && day <= eD) || month > sM || month < eM) {
          return r.sign;
        }
      } else {
        if ((month === sM && day >= sD) || (month === eM && day <= eD) || (month > sM && month < eM)) {
          return r.sign;
        }
      }
    }
    return '—';
  }

  // ------------------ Reusable InfoTooltip component ------------------
  function InfoTooltip({ title, children }: { title?: string; children: React.ReactNode }) {
    const [hover, setHover] = useState(false);
    return (
      <div className="relative inline-block">
        <button
          type="button"
          aria-label={title || 'Info'}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className="ml-2 align-middle"
        >
          <Info className="w-4 h-4 text-white/60" />
        </button>

        {hover && (
          <div className="absolute z-50 left-0 mt-2 w-64 p-2 rounded bg-black/80 border border-white/5 text-xs text-white">
            {children}
          </div>
        )}
      </div>
    );
  }

  // ------------------ Mock kundali generator (same deterministic placeholder) ------------------
  function generateMockKundali(dobIso: string, timeStr: string) {
    const p: any = { houses: Array(12).fill(null).map(() => ([])) };
    const date = new Date(dobIso + 'T00:00:00');
    if (Number.isNaN(date.getTime())) return null;

    const digits = (dobIso + (timeStr || '')).replace(/\D/g, '').split('').map(Number);
    const seed = digits.reduce((s, v) => s + v, 0);

    const planets = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
    for (let i = 0; i < planets.length; i++) {
      const idx = (seed + i * 7) % 12;
      p.houses[idx].push(planets[i]);
    }

    let ascIndex = 0;
    if (timeStr && /^\d{1,2}:\d{2}$/.test(timeStr)) {
      const [hh] = timeStr.split(':').map(Number);
      ascIndex = Math.floor((hh % 24) / 2);
    } else {
      ascIndex = seed % 12;
    }

    const labels = ['1st (Lagna)', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
    const grid = labels.map((label, i) => ({ house: i + 1, label, planets: p.houses[(i + ascIndex) % 12] }));

    return {
      ascendantHouse: ascIndex + 1,
      ascendantLabel: labels[ascIndex],
      grid,
      summary: {
        moolank: (seed % 9) + 1,
        bhagyank: ((seed + 3) % 9) + 1,
        namank: ((seed + 5) % 9) + 1,
      },
    };
  }

  // ------------------ Helpers for insight generation ------------------
  const careerMapTop10: Record<number, string[]> = {
    1: [
      'Government jobs', 'Civil Services', 'Magistrate', 'Indian Foreign Services', 'Teaching',
      'Administrative jobs', 'Journalism', 'Ambassador', 'Managing Director', 'Researcher'
    ],
    2: [
      'Music Composer', 'Journalist', 'Writer (fiction/poetry)', 'Actor', 'Dancer',
      'Language Teacher / Professor', 'Artist', 'Psychologist', 'Advertising Creative', 'Dentist'
    ],
    3: [
      'Politician', 'Judge / Advocate', 'Teacher / Professor', 'Doctor', 'Banker',
      'Actor', 'Advertising / PR', 'Research Scholar', 'Sales', 'Hospitality'
    ],
    4: [
      'Civil / Mechanical Engineer', 'Building Contractor', 'Architect', 'Logistics / Transport',
      'Journalism', 'Scientist', 'Railway / Air Force Service', 'Technician', 'Industrialist', 'Plumber / Electrician'
    ],
    5: [
      'Businessman', 'Banking / Insurance', 'IT / Data Analyst', 'Consultant', 'Export-Import',
      'Journalist / Editor', 'Mathematician', 'Marketing Research', 'Tourism', 'Stock / Commodity Trading'
    ],
    6: [
      'Fashion / Textile Industry', 'Interior Decorator', 'Hospitality', 'Restaurant / Food Industry',
      'Jewelry / Gem Trade', 'Designer', 'Publishing', 'Event Management', 'Healthcare', 'Cinema / Theatre'
    ],
    7: [
      'Researcher / Scientist', 'Doctor / Surgeon', 'Pharmacist', 'Diplomat', 'Pilot',
      'Export / Import', 'Education', 'Shipping / Merchant Navy', 'Photography', 'Chemical Industry'
    ],
    8: [
      'Administrator / Executive', 'Law / Judiciary', 'Real Estate', 'Contractor', 'Engineer',
      'Company Director', 'Research (Advanced)', 'Medical Sciences', 'Banking / Finance', 'Construction'
    ],
    9: [
      'Military / Police', 'Law / Legal Fields', 'Healing / Ayurvedic / Homeopathy', 'Yoga Teacher',
      'Spiritual Guide', 'Sports Coach', 'Sales (Field)', 'Doctor / Surgeon', 'Engineer', 'Manager'
    ],
  };

  const reduceNumber = (n: number) => {
    let v = Math.abs(Math.floor(n));
    while (v > 9 && v !== 11 && v !== 22) {
      v = String(v).split('').reduce((s, d) => s + Number(d), 0);
    }
    return v;
  };
  const sumDigitsOfString = (s: string) =>
    s.replace(/\D/g, '').split('').reduce((sum, ch) => sum + Number(ch || 0), 0);

  // compute personal year for a given calendar year (chaldean-style short heuristic)
  function computePersonalYear(dobIso: string, year: number) {
    const p = parseDOB(dobIso);
    if (!p) return null;
    const { day, month } = p;
    return reduceNumber(sumDigitsOfString(String(day)) + sumDigitsOfString(String(month)) + sumDigitsOfString(String(year)));
  }
  function parseDOB(text: string) {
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

  // marriage year finder (heuristic): returns upcoming years where personalYear is relationship-friendly
  function findPotentialMarriageYears(dobIso: string, yearsAhead = 12) {
    const nowYear = new Date().getFullYear();
    const targetPersonalNumbers = [2, 6, 7]; // common relationship/family oriented personal years
    const years: number[] = [];
    for (let i = 0; i <= yearsAhead; i++) {
      const y = nowYear + i;
      const py = computePersonalYear(dobIso, y);
      if (py !== null && targetPersonalNumbers.includes(py)) years.push(y);
      if (years.length >= 6) break;
    }
    return years;
  }

  // generate short, conservative insights based on placements (very light heuristics)
  function generateInsights(k: any | null) {
    const root = k?.summary?.moolank ?? (dob ? computeRootFromDOB(dob) : null);
    const rootNum = typeof root === 'number' ? root : Number(root);
    const careers = Number.isFinite(rootNum) && careerMapTop10[rootNum] ? careerMapTop10[rootNum].slice(0, 5) : [];

    // health: if any planets in 6/8/12 mention caution
    let health = 'No acute issues indicated (mock analysis). Maintain general healthy routines.';
    if (k) {
      const riskyHouses = [6, 8, 12];
      const riskyPlanets = [];
      k.grid.forEach((cell: any) => {
        if (riskyHouses.includes(cell.house) && cell.planets.length) {
          riskyPlanets.push(`${cell.house}:${cell.planets.join(',')}`);
        }
      });
      if (riskyPlanets.length) {
        health = `Pay attention to health & recovery: planets present in houses 6/8/12 (${riskyPlanets.join('; ')}). Regular check-ups recommended.`;
      }
    }

    // dos/don'ts: generic advices
    const dos = [
      'Maintain a stable daily routine and healthy diet.',
      'Be consistent with relationships—communication matters.',
      'Keep documents & contracts organized (avoid impulsive commitments).',
    ];
    const donts = [
      'Avoid high-risk speculative financial decisions.',
      'Do not ignore early health complaints.',
      'Avoid hasty legal/contractual commitments without review.',
    ];

    // strengths/challenges based on root
    const strengthMap: Record<number, string> = {
      1: 'Leadership, initiative, ability to take charge.',
      2: 'Diplomacy, sensitivity, strong partnerships.',
      3: 'Communication, creativity, social magnetism.',
      4: 'Practicality, discipline, reliability.',
      5: 'Adaptability, resourcefulness, entrepreneurial spirit.',
      6: 'Responsibility, service orientation, aesthetics.',
      7: 'Analytical, spiritual, research-oriented strengths.',
      8: 'Ambition, structure, capacity to manage power.',
      9: 'Compassion, idealism, service-oriented success.',
    };
    const challengeMap: Record<number, string> = {
      1: 'Impatience, ego conflicts.',
      2: 'Over-sensitivity, mood swings.',
      3: 'Scattered energy, over-talkativeness.',
      4: 'Rigidity, resistance to change.',
      5: 'Impulsiveness, restlessness.',
      6: 'Over-giving, difficulty saying no.',
      7: 'Isolation, over-introspection.',
      8: 'Workaholism, control issues.',
      9: 'Over-idealism, neglecting practical matters.',
    };

    const strengths = Number.isFinite(rootNum) ? strengthMap[rootNum] ?? '' : '';
    const challenges = Number.isFinite(rootNum) ? challengeMap[rootNum] ?? '' : '';

    // marriage years (simple heuristic)
    const marriageYears = dob ? findPotentialMarriageYears(dob, 12) : [];

    return {
      health,
      dos,
      donts,
      strengths,
      challenges,
      careers,
      marriageYears,
    };
  }

  // ------------------ Analyze handler (API -> fallback) ------------------
  const handleAnalyze = async () => {
    setError(null);
    setKundali(null);
    if (!dob) {
      setError('Please provide date of birth (YYYY-MM-DD).');
      return;
    }
    setLoading(true);
  
    try {
      const apiUrl = (process.env.NEXT_PUBLIC_KUNDALI_API_URL || '/api/kundali');
  
      // Build payload matching server expectations:
      // server expects { name?, date, time?, timezone?, latitude?, longitude? }
      const payload: any = {
        name: name?.trim() || undefined,
        date: dob, // IMPORTANT: API expects `date`, not `dob`
      };
  
      // if time provided, include it and try to provide timezone
      if (time?.trim()) {
        payload.time = time.trim();
  
        // try to compute timezone from the browser if user didn't provide one
        const browserTz = Intl?.DateTimeFormat?.()?.resolvedOptions?.()?.timeZone;
        if (browserTz) payload.timezone = browserTz;
      }
  
      // === HARD-CODED COORDINATES (replace with whatever you want) ===
      // Example: Bangalore / Bengaluru
      payload.latitude = 19.9969021;
      payload.longitude = 76.1280226;
      // =============================================================
  
      // Important: the API used to require timezone when time present. Ensure we have one if time provided.
      if (payload.time && !payload.timezone) {
        const browserTz = Intl?.DateTimeFormat?.()?.resolvedOptions?.()?.timeZone;
        if (browserTz) payload.timezone = browserTz;
      }
  
      // Now call API
      let usedApi = false;
      try {
        const resp = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
  
        // If server returns 400, parse message to show hint
        if (!resp.ok) {
          const text = await resp.text().catch(() => '');
          let json: any = null;
          try { json = JSON.parse(text); } catch (e) { /* ignore */ }
          const msg = json?.error ?? text ?? `Server returned ${resp.status}`;
          setError(`API Error: ${msg}`);
        } else {
          const data = await resp.json();
  
          // Normalize server response into the shape used by this component (kundali.grid etc.)
          let grid: any[] | null = null;
          let ascHouse: number | null = null;
          let ascLabel = '';
  
          if (data?.boxes) {
            const labels = ['1st (Lagna)', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'];
            if (data.ascendant?.zodiac) {
              ascHouse = data.ascendant.zodiac;
              ascLabel = data.ascendant?.rashiName ?? '';
              grid = [];
              for (let i = 0; i < 12; i++) {
                const signIndex = ((ascHouse - 1 + i) % 12) + 1;
                const box = data.boxes[signIndex];
                grid.push({
                  house: i + 1,
                  label: labels[i],
                  sign: signIndex,
                  rashiName: box?.rashiName ?? null,
                  planets: Array.isArray(box?.planets) ? box.planets : [],
                });
              }
            } else {
              grid = [];
              for (let s = 1; s <= 12; s++) {
                const box = data.boxes[s];
                grid.push({
                  house: s,
                  label: `Sign ${s}`,
                  sign: s,
                  rashiName: box?.rashiName ?? null,
                  planets: Array.isArray(box?.planets) ? box.planets : [],
                });
              }
            }
          } else if (data?.grid) {
            grid = data.grid;
            ascHouse = data.ascendant?.house ?? null;
            ascLabel = data.ascendant?.label ?? '';
          }
  
          const normalized = {
            raw: data,
            ascendant: data?.ascendant ?? null,
            grid,
            summary: {
              moolank: data?.numerology?.moolank ?? data?.summary?.moolank ?? null,
              bhagyank: data?.numerology?.destiny ?? data?.summary?.bhagyank ?? null,
              namank: data?.numerology?.namank ?? data?.summary?.namank ?? null,
            },
          };
  
          setKundali(normalized);
          usedApi = true;
        }
      } catch (err) {
        console.error('API call failed', err);
        setError('Failed to call kundali API — falling back to mock generator.');
      }
  
      // fallback to mock if API not used/failed
      if (!usedApi) {
        try {
          const mock = generateMockKundali(dob, time);
          if (!mock) {
            setError('Failed to parse DOB for mock generation. Use YYYY-MM-DD.');
          } else {
            const normalized = {
              raw: { mock: true },
              ascendant: { house: mock.ascendantHouse, label: mock.ascendantLabel, rashiName: null },
              grid: mock.grid.map((g: any) => ({ house: g.house, label: g.label, planets: g.planets, rashiName: null })),
              summary: { moolank: mock.summary.moolank, bhagyank: mock.summary.bhagyank, namank: mock.summary.namank },
            };
            setKundali(normalized);
          }
        } catch (e) {
          if (!error) setError('Failed to generate patrika.');
        }
      }
    } finally {
      setLoading(false);
    }
  };
  
  

  // ------------------ Derived displays ------------------
  const moolank = kundali?.summary?.moolank ?? (dob ? computeRootFromDOB(dob) : null);
  const bhagyank = kundali?.summary?.bhagyank ?? (dob ? computeDestinyFromDob(dob) : null);
  const namank = kundali?.summary?.namank ?? (name ? computeRootFromName(name) : null);

  const sunSign = getSunSignFromDOB(dob);
  // rashiName: prefer kundali ascendant if available; else fall back to moolank -> rashi mapping
  const rashiName =
    kundali?.ascendantHouse
      ? rashiNames[kundali.ascendantHouse] ?? '—'
      : (typeof moolank === 'number' && moolank >= 1 && moolank <= 12 ? rashiNames[moolank] : '—');

  // insights (computed on the fly)
  const insights = generateInsights(kundali);

  // Render -----------------------------------------------------------------
  return (
    <div className="min-h-screen relative overflow-hidden py-12 bg-gradient-to-br from-[#07060a] via-[#11102a] to-[#0b1230]">
      <div className="absolute top-24 left-12 w-72 h-72 bg-gradient-to-r from-purple-500/15 to-pink-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-24 right-12 w-64 h-64 bg-gradient-to-r from-blue-400/12 to-cyan-300/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 container mx-auto px-6">
        <div className="mb-6 flex items-start gap-4">
          <Button variant="ghost" onClick={onBack} className="glass-card px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div className="flex-1">
            <Card className="card-cosmic border-gradient">
              <CardContent className="p-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                  <div className="col-span-1 relative">
                    <Input placeholder="Full name" value={name} onChange={e => setName(e.target.value)} className="h-12" />
                  </div>

                  <div className="col-span-1">
                    <Input placeholder="DOB (YYYY-MM-DD)" value={dob} onChange={e => setDob(e.target.value)} className="h-12" />
                  </div>

                  <div className="col-span-1">
                    <Input placeholder="Birth time (HH:MM)" value={time} onChange={e => setTime(e.target.value)} className="h-12" />
                  </div>

                  <div className="col-span-1">
                    <Input placeholder="Birth location (city, country)" value={location} onChange={e => setLocation(e.target.value)} className="h-12" />
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button onClick={handleAnalyze} disabled={loading} className="h-10">
                    {loading ? 'Generating…' : 'Generate Patrika'}
                  </Button>

                  <Button variant="outline" onClick={() => { setName(''); setDob(''); setTime(''); setLocation(''); setKundali(null); setError(null); }} className="h-10">
                    Reset
                  </Button>
                </div>

                {error && <div className="mt-3 text-xs text-rose-400">{error}</div>}

              </CardContent>
            </Card>
          </div>
        </div>

        {/* Output area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card className="card-cosmic p-4 glass-strong">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-white">
                  Vedic Patrika (Kundali)
                </CardTitle>
                <CardDescription className="text-xs text-white/70">A simplified patrika — configure a backend astrology API for accurate charts.</CardDescription>
              </CardHeader>

              <CardContent>
                {!kundali ? (
                  <div className="text-xs text-white/60">Fill the form and click "Generate Patrika" to see the kundali chart.</div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="p-2 rounded bg-white/4">
                        <Globe className="w-6 h-6 text-white/80" />
                      </div>
                      <div>
                        <div className="text-sm text-white">Ascendant (Lagna)</div>
                        <div className="text-lg font-semibold text-white">House {kundali.ascendantHouse} — {rashiName}</div>
                      </div>

                      <div className="ml-auto text-right">
                        <div className="text-xs text-white/60">Sun Sign</div>
                        <div className="text-sm font-medium text-white">{sunSign}</div>
                      </div>

                    </div>

                    {/* 12-box chart (simple layout) */}
                    <div className="grid grid-cols-6 gap-2 text-xs">
                      {kundali.grid.map((cell: any, idx: number) => (
                        <div key={idx} className="col-span-2 p-3 rounded bg-white/4">
                          <div className="flex items-center justify-between">
                            <div className="text-xxs text-white/60">{cell.label}</div>
                            <InfoTooltip title={`House ${cell.house} meaning`}>
                              <div>
                                <div className="text-xs font-semibold">Meaning</div>
                                <div className="text-xxs mt-1">{houseMeanings[cell.house]}</div>
                              </div>
                            </InfoTooltip>
                          </div>

                          <div className="text-sm font-semibold text-white mt-1">House {cell.house}</div>
                          <div className="mt-2 text-xs text-white/70">{cell.planets.length ? cell.planets.join(', ') : '—'}</div>

                          <div className="mt-2 text-xs text-white/60">{houseMeanings[cell.house]}</div>
                        </div>
                      ))}
                    </div>

                  </div>
                )}
              </CardContent>
            </Card>

            {/* Insights panel */}
            <Card className="card-cosmic p-4 glass-strong">
              <CardHeader>
                <CardTitle className="text-sm font-semibold text-white">Insights</CardTitle>
                <CardDescription className="text-xs text-white/70">Health, Dos & Don'ts, Strengths & Challenges, Career & potential marriage windows (heuristic).</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-white/60">Health</div>
                    <div className="text-sm text-white mt-1">{insights.health}</div>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Do's</div>
                    <ul className="list-disc ml-4 text-xs text-white/70 mt-1">
                      {insights.dos.map((d, i) => <li key={i}>{d}</li>)}
                    </ul>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Don'ts</div>
                    <ul className="list-disc ml-4 text-xs text-white/70 mt-1">
                      {insights.donts.map((d, i) => <li key={i}>{d}</li>)}
                    </ul>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Strengths</div>
                    <div className="text-sm text-white mt-1">{insights.strengths || '—'}</div>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Challenges</div>
                    <div className="text-sm text-white mt-1">{insights.challenges || '—'}</div>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Career (top picks)</div>
                    <div className="mt-1 flex flex-wrap gap-2">
                      {insights.careers.length ? insights.careers.map((c: string) => (
                        <div key={c} className="px-3 py-1 rounded bg-white/5 text-xs">{c}</div>
                      )) : <div className="text-xs text-white/60">Run an analysis to get career suggestions.</div>}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs text-white/60">Potential Marriage Years (heuristic)</div>
                    <div className="text-sm text-white mt-1">{insights.marriageYears.length ? insights.marriageYears.join(', ') : '—'}</div>
                    <div className="text-xs text-white/60 mt-1">Heuristic: years when your Personal Year falls into relationship-friendly numbers (2,6,7).</div>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>

          {/* Right column (summary + quick info) */}
          <div className="space-y-4 lg:col-span-1 lg:sticky lg:top-28 lg:self-start">
            <div className="grid grid-cols-1 gap-3">
              <div className="p-3 rounded bg-white/6 text-center">
                <div className="flex items-center justify-center gap-2">
                  <div className="text-xs text-white/60">Moolank (Root)</div>
                  <InfoTooltip>
                    <div>Root (moolank) — usually derived from birth day; represents core personality and life force.</div>
                  </InfoTooltip>
                </div>
                <div className="text-2xl font-semibold text-white mt-1">{moolank ?? '—'}</div>
              </div>

              <div className="p-3 rounded bg-white/6 text-center">
                <div className="flex items-center justify-center gap-2">
                  <div className="text-xs text-white/60">Bhagyank (Destiny)</div>
                  <InfoTooltip>
                    <div>Destiny number — often derived from full DOB and reflects outward life purpose / achievements.</div>
                  </InfoTooltip>
                </div>
                <div className="text-2xl font-semibold text-white mt-1">{bhagyank ?? '—'}</div>
              </div>

              <div className="p-3 rounded bg-white/6 text-center">
                <div className="flex items-center justify-center gap-2">
                  <div className="text-xs text-white/60">Namank (Name Number)</div>
                  <InfoTooltip>
                    <div>Name number — derived from letters in your name; suggests social image & expression.</div>
                  </InfoTooltip>
                </div>
                <div className="text-2xl font-semibold text-white mt-1">{namank ?? '—'}</div>
              </div>

              <div className="p-3 rounded bg-white/6 text-center">
                <div className="text-xs text-white/60">Rashi (Lagna)</div>
                <div className="text-lg font-medium text-white mt-1">{rashiName}</div>
                <div className="text-xs text-white/60 mt-1">(Derived from ascendant house — mock)</div>
              </div>

              <div className="p-3 rounded bg-white/6 text-center">
                <div className="text-xs text-white/60">Zodiac (Sun Sign)</div>
                <div className="text-lg font-medium text-white mt-1">{sunSign}</div>
                <div className="text-xs text-white/60 mt-1">(Approx. from DOB — tropical)</div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
