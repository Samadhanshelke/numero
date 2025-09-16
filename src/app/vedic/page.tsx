// app/(your-route)/page.tsx
'use client';

import React, { useEffect, useMemo, useState, useRef } from 'react';
import * as Astronomy from 'astronomy-engine';
import { DateTime } from 'luxon';
import tzlookup from 'tz-lookup';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Globe, Info } from 'lucide-react';
import KundaliChart from './KundaliChart';
import KundaliMatching from './KundaliMatching';
import SadeSatiReport from './SadeSatiReport';

/* ------------------ Zodiac data provided by user ------------------ */

const ZODIAC_SIGNS = [
  {
    sign: 'Mesha (Aries)',
    element: 'Fire',
    ruler: 'Mars',
    advantages: [
      'Pioneering and Courageous: Natural leaders who take initiative.',
      'Energetic and Ambitious: Possess great drive and a competitive spirit.',
    ],
    disadvantages: [
      'Impulsive and Impatient: Can act without thinking, leading to mistakes.',
      'Aggressive: Prone to anger, conflict, and a confrontational attitude.',
    ],
  },
  {
    sign: 'Vrishabha (Taurus)',
    element: 'Earth',
    ruler: 'Venus',
    advantages: [
      'Stable and Grounded: Reliable, patient, and methodical in their approach.',
      'Persistent: Determined to see tasks through to completion.',
    ],
    disadvantages: [
      'Stubborn: Can be very inflexible and resistant to change.',
      'Materialistic: May be overly focused on wealth and comfort.',
    ],
  },
  {
    sign: 'Mithuna (Gemini)',
    element: 'Air',
    ruler: 'Mercury',
    advantages: [
      'Intelligent and Communicative: Quick-witted, versatile, and excellent at expressing themselves.',
      'Adaptable: Easily adjust to new situations and environments.',
    ],
    disadvantages: [
      'Indecisive and Restless: Can be inconsistent and prone to changing their minds.',
      'Superficial: May struggle with emotional depth and long-term commitment.',
    ],
  },
  {
    sign: 'Karka (Cancer)',
    element: 'Water',
    ruler: 'Moon',
    advantages: [
      'Nurturing and Intuitive: Highly empathetic, caring, and emotionally connected.',
      'Protective: Fiercely loyal to family and loved ones.',
    ],
    disadvantages: [
      'Overly Emotional and Moody: Prone to mood swings and can be very sensitive.',
      'Clingy: May become overly dependent on others for emotional security.',
    ],
  },
  {
    sign: 'Simha (Leo)',
    element: 'Fire',
    ruler: 'Sun',
    advantages: [
      'Confident and Charismatic: Natural leaders who inspire others.',
      'Generous: Possess a big heart and a desire to help those they care about.',
    ],
    disadvantages: [
      'Arrogant and Egoistic: Can be overly proud and resistant to criticism.',
      'Domineering: May try to control situations and the people around them.',
    ],
  },
  {
    sign: 'Kanya (Virgo)',
    element: 'Earth',
    ruler: 'Mercury',
    advantages: [
      'Analytical and Practical: Highly intelligent, organized, and focused on details.',
      'Service-Oriented: Take satisfaction in being productive and helping others.',
    ],
    disadvantages: [
      'Overly Critical: Can be perfectionists, judging both themselves and others.',
      'Anxious: Prone to worry and can be overly concerned with minor details.',
    ],
  },
  {
    sign: 'Tula (Libra)',
    element: 'Air',
    ruler: 'Venus',
    advantages: [
      'Diplomatic and Balanced: Strive for harmony and fairness in all relationships.',
      'Charming and Social: Possess a magnetic personality.',
    ],
    disadvantages: [
      'Indecisive: Can struggle to make decisions, especially when it involves conflict.',
      'Dependent: May rely on others for validation and emotional support.',
    ],
  },
  {
    sign: 'Vrishchika (Scorpio)',
    element: 'Water',
    ruler: 'Mars',
    advantages: [
      'Intense and Passionate: Deeply emotional with a strong desire for transformation.',
      'Determined: Possess great willpower and can overcome any obstacle.',
    ],
    disadvantages: [
      'Secretive and Suspicious: Can be mistrustful of others and hide their true feelings.',
      'Vindictive: Prone to holding grudges and seeking revenge.',
    ],
  },
  {
    sign: 'Dhanu (Sagittarius)',
    element: 'Fire',
    ruler: 'Jupiter',
    advantages: [
      'Optimistic and Philosophical: Have a positive outlook and a love for wisdom and learning.',
      'Adventurous: Enjoy freedom, travel, and exploring new horizons.',
    ],
    disadvantages: [
      'Irresponsible: May struggle with commitment and practical duties.',
      'Blunt: Can be tactless and hurt others with their honest opinions.',
    ],
  },
  {
    sign: 'Makara (Capricorn)',
    element: 'Earth',
    ruler: 'Saturn',
    advantages: [
      'Ambitious and Disciplined: Extremely hardworking, patient, and focused on goals.',
      'Practical: Realistic and grounded in their approach to life.',
    ],
    disadvantages: [
      'Pessimistic: Can be overly serious and prone to negativity.',
      'Workaholic: May neglect personal relationships for career success.',
    ],
  },
  {
    sign: 'Kumbha (Aquarius)',
    element: 'Air',
    ruler: 'Saturn',
    advantages: [
      'Innovative and Humanitarian: Forward-thinking and concerned with social welfare.',
      'Independent: Value freedom and thrive on being unique and unconventional.',
    ],
    disadvantages: [
      'Aloof and Detached: May seem emotionally distant or cold.',
      'Unpredictable: Can be eccentric and resistant to following norms.',
    ],
  },
  {
    sign: 'Meena (Pisces)',
    element: 'Water',
    ruler: 'Jupiter',
    advantages: [
      'Intuitive and Compassionate: Highly sensitive, empathetic, and artistically inclined.',
      'Spiritual: Possess a deep connection to the spiritual world.',
    ],
    disadvantages: [
      'Escapist: May try to avoid reality through daydreaming or unhealthy habits.',
      'Passive: Can be easily influenced by others and struggle with assertiveness.',
    ],
  },
];

/* ------------------ Types & helper functions ------------------ */

type PlanetName =
  | 'Moon'
  | 'Sun'
  | 'Mercury'
  | 'Venus'
  | 'Mars'
  | 'Jupiter'
  | 'Saturn';

type PlanetPosition = {
  longitude: number; // 0..360 sidereal longitude in degrees
  sign: number; // 1..12 rasi index
};

type KundaliResult = {
  moonSign: string;
  planetaryPositions: Record<PlanetName, PlanetPosition>;
  ascendant: {
    longitude: number; // 0..360 sidereal ecliptic longitude
    sign: number; // 1..12
    dms: string; // formatted D°M'S"
  };
};

function computeLahiriAyanamsa(jsDate: Date): number {
  const year = jsDate.getUTCFullYear();
  const month = jsDate.getUTCMonth() + 1;
  const day = jsDate.getUTCDate();
  const t = year + (month - 0.5) / 12 + day / 365.25 - 1950.0;
  const arcsecBase = 22 * 3600 + 27 * 60;
  const driftArcsecPerYear = 50.290966;
  const ayanArcsec = arcsecBase + driftArcsecPerYear * t;
  return (ayanArcsec / 3600) % 360;
}

const BODY_NAME_MAP: Record<PlanetName, Astronomy.Body> = {
  Moon: Astronomy.Body.Moon,
  Sun: Astronomy.Body.Sun,
  Mercury: Astronomy.Body.Mercury,
  Venus: Astronomy.Body.Venus,
  Mars: Astronomy.Body.Mars,
  Jupiter: Astronomy.Body.Jupiter,
  Saturn: Astronomy.Body.Saturn,
};

function normalize360(angle: number) {
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

function getTropicalEclipticLongitudeSafe(
  body: Astronomy.Body,
  jsDate: Date
): number {
  if (body === Astronomy.Body.Sun) {
    try {
      const sunEcl = Astronomy.SunPosition(jsDate);
      return normalize360(sunEcl.elon);
    } catch {}
  }
  const geoVec = Astronomy.GeoVector(body, jsDate, false);
  const ecl = Astronomy.Ecliptic(geoVec);
  return normalize360(ecl.elon);
}

function julianDayFromDate(date: Date): number {
  const year = date.getUTCFullYear();
  let month = date.getUTCMonth() + 1;
  const day =
    date.getUTCDate() +
    (date.getUTCHours() +
      date.getUTCMinutes() / 60 +
      date.getUTCSeconds() / 3600) /
      24;

  let Y = year;
  let M = month;
  if (M <= 2) {
    Y -= 1;
    M += 12;
  }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return (
    Math.floor(365.25 * (Y + 4716)) +
    Math.floor(30.6001 * (M + 1)) +
    day +
    B -
    1524.5
  );
}

function greenwichMeanSiderealTimeDeg(jsDate: Date): number {
  const JD = julianDayFromDate(jsDate);
  const T = (JD - 2451545.0) / 36525.0;
  return normalize360(
    280.46061837 +
      360.98564736629 * (JD - 2451545.0) +
      0.000387933 * T * T -
      (T * T * T) / 38710000.0
  );
}

function meanObliquityDeg(jsDate: Date): number {
  const JD = julianDayFromDate(jsDate);
  const T = (JD - 2451545.0) / 36525.0;
  const epsArcsec =
    84381.448 - 46.815 * T - 0.00059 * T * T + 0.001813 * T * T * T;
  return epsArcsec / 3600.0;
}

function computeAscendantEclipticLongitude(
  jsDate: Date,
  latitudeDeg: number,
  longitudeDeg: number
): number {
  const gmstDeg = greenwichMeanSiderealTimeDeg(jsDate);
  const lstDeg = normalize360(gmstDeg + longitudeDeg);
  const lst = (lstDeg * Math.PI) / 180.0;
  const phi = (latitudeDeg * Math.PI) / 180.0;
  const epsDeg = meanObliquityDeg(jsDate);
  const eps = (epsDeg * Math.PI) / 180.0;
  const numerator =
    Math.sin(lst) * Math.cos(eps) - Math.tan(phi) * Math.sin(eps);
  const denominator = Math.cos(lst);
  let ascRad = Math.atan2(numerator, denominator);
  if (ascRad < 0) ascRad += 2 * Math.PI;
  return normalize360((ascRad * 180) / Math.PI);
}

function degreesToDMS(deg: number) {
  const d = Math.floor(deg);
  const mFloat = (deg - d) * 60;
  const m = Math.floor(mFloat);
  const s = (mFloat - m) * 60;
  return `${d}° ${m}' ${s.toFixed(2)}"`;
}

async function calculateVedicKundali(
  dob: string,
  time: string,
  timezone: string | undefined,
  latitude: number,
  longitude: number,
  ayanamsaDegreesOverride?: number
): Promise<KundaliResult> {
  const zone = timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dt = DateTime.fromISO(`${dob}T${time}`, { zone });
  if (!dt.isValid) throw new Error('Invalid date/time or timezone');
  const jsDate = dt.toJSDate();

  const ayanamsaDegrees =
    typeof ayanamsaDegreesOverride === 'number'
      ? ayanamsaDegreesOverride
      : computeLahiriAyanamsa(jsDate);

  const planets: PlanetName[] = [
    'Moon',
    'Sun',
    'Mercury',
    'Venus',
    'Mars',
    'Jupiter',
    'Saturn',
  ];
  const planetaryPositions = {} as Record<PlanetName, PlanetPosition>;
  for (const p of planets) {
    const body = BODY_NAME_MAP[p];
    const tropicalLon = getTropicalEclipticLongitudeSafe(body, jsDate);
    let siderealLon = normalize360(tropicalLon - ayanamsaDegrees);
    const signIndex = Math.floor(siderealLon / 30) + 1;
    planetaryPositions[p] = { longitude: siderealLon, sign: signIndex };
  }

  const ascTropical = computeAscendantEclipticLongitude(
    jsDate,
    latitude,
    longitude
  );
  const ascSidereal = normalize360(ascTropical - ayanamsaDegrees);
  const ascSign = Math.floor(ascSidereal / 30) + 1;
  const ascDms = degreesToDMS(ascSidereal % 30);

  const moonSignIndex = planetaryPositions.Moon.sign;
  const rasiNames = [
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
  const rasiName = rasiNames[moonSignIndex - 1];

  return {
    moonSign: rasiName,
    planetaryPositions,
    ascendant: { longitude: ascSidereal, sign: ascSign, dms: ascDms },
  };
}

function shortPlanetName(p: PlanetName) {
  return {
    Sun: 'Su',
    Moon: 'Mo',
    Mercury: 'Me',
    Venus: 'Ve',
    Mars: 'Ma',
    Jupiter: 'Ju',
    Saturn: 'Sa',
  }[p];
}

/* ------------------ LocationSearch (unchanged) ------------------ */

function LocationSearch({
  onSelect,
}: {
  onSelect: (payload: {
    lat: number;
    lon: number;
    display_name: string;
  }) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const mounted = useRef(true);
  const timerRef = useRef<number | null>(null);
  const skipNextSearch = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const scheduleSearch = (q: string) => {
    if (skipNextSearch.current) {
      skipNextSearch.current = false;
      return;
    }

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    timerRef.current = window.setTimeout(async () => {
      try {
        const url = `/api/geocode?query=${encodeURIComponent(trimmed)}&limit=8`;
        const res = await fetch(url);
        let json: any = {};
        try {
          json = await res.json();
        } catch (e) {
          console.warn('Invalid JSON from geocode route', e);
        }
        if (!res.ok) {
          if (mounted.current) setResults([]);
          return;
        }
        if (mounted.current) setResults(json.results || []);
      } catch (err) {
        if (mounted.current) setResults([]);
      } finally {
        if (mounted.current) setLoading(false);
      }
    }, 300);
  };

  useEffect(() => {
    scheduleSearch(query);
  }, [query]);

  const handleLocationSelect = (r: any) => {
    skipNextSearch.current = true;
    setQuery(r.display_name);
    setResults([]);
    onSelect({
      lat: Number(r.lat),
      lon: Number(r.lon),
      display_name: r.display_name,
    });
  };

  return (
    <div className='relative'>
      <label className='text-sm font-medium text-gray-300'>
        Birth Location
      </label>
      <div className='flex items-center mt-1'>
        <Input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder='Type your village, place or address'
          className='bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500'
        />
      </div>

      {results.length > 0 && query.trim() !== '' && (
        <div className='absolute z-50 w-full bg-gray-800 border border-gray-700 mt-2 rounded-md overflow-hidden max-h-60 overflow-auto'>
          {results.map(r => (
            <button
              key={`${r.lat}-${r.lon}-${r.display_name}`}
              onClick={() => handleLocationSelect(r)}
              className='text-left w-full px-3 py-2 hover:bg-gray-700/60'
            >
              <div className='text-sm text-white truncate'>
                {r.display_name}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------ Zodiac lookup & root number maps ------------------ */

function getZodiacByIndex(index: number) {
  return ZODIAC_SIGNS[index - 1] ?? null;
}
function getZodiacByName(name: string) {
  return ZODIAC_SIGNS.find(z => z.sign === name) ?? null;
}

const ROOT_LUCKY_MAP: Record<number, number[]> = {
  1: [2, 3, 9],
  2: [1, 7],
  3: [1, 2, 9],
  4: [5, 6, 8],
  5: [1, 4, 6],
  6: [4, 5, 8],
  7: [1, 2],
  8: [4, 5, 6],
  9: [1, 2, 3],
};

const ROOT_UNLUCKY_MAP: Record<number, number[]> = {
  1: [4, 8],
  2: [4, 8, 9],
  3: [4, 5, 6],
  4: [1, 2, 3, 9],
  5: [2, 3, 9],
  6: [1, 2, 3, 9],
  7: [4, 8],
  8: [1, 2, 3],
  9: [4, 5, 6],
};

const ROOT_RULER_MAP: Record<number, string> = {
  1: 'Sun',
  2: 'Moon',
  3: 'Jupiter',
  4: 'Rahu',
  5: 'Mercury',
  6: 'Venus',
  7: 'Ketu',
  8: 'Saturn',
  9: 'Mars',
};

function computeRootNumberFromDOB(dob: string) {
  if (!dob) return null;
  const parts = dob.split('-');
  if (parts.length < 3) return null;
  let day = parseInt(parts[2], 10);
  if (Number.isNaN(day) || day <= 0) return null;
  while (day > 9) {
    let s = 0;
    while (day > 0) {
      s += day % 10;
      day = Math.floor(day / 10);
    }
    day = s;
  }
  if (day === 0) day = 9;
  return day;
}

/* ------------------ Nakshatra helpers ------------------ */

// 27 nakshatras (common English/transliteration names), their ruling planets and short descriptions
const NAKSHATRA_NAMES = [
  'Ashwini',
  'Bharani',
  'Krittika',
  'Rohini',
  'Mrigashira',
  'Ardra',
  'Punarvasu',
  'Pushya',
  'Ashlesha',
  'Magha',
  'Purva Phalguni',
  'Uttara Phalguni',
  'Hasta',
  'Chitra',
  'Swati',
  'Vishakha',
  'Anuradha',
  'Jyeshta',
  'Mula',
  'Purva Ashadha',
  'Uttara Ashadha',
  'Shravana',
  'Dhanishta',
  'Shatabhisha',
  'Purva Bhadrapada',
  'Uttara Bhadrapada',
  'Revati',
];

const NAKSHATRA_LORDS = [
  'Ketu', // Ashwini
  'Venus', // Bharani
  'Sun', // Krittika
  'Moon', // Rohini
  'Mars', // Mrigashira
  'Rahu', // Ardra
  'Jupiter', // Punarvasu
  'Saturn', // Pushya
  'Mercury', // Ashlesha
  'Ketu', // Magha
  'Venus', // Purva Phalguni
  'Sun', // Uttara Phalguni
  'Moon', // Hasta
  'Mars', // Chitra
  'Rahu', // Swati
  'Jupiter', // Vishakha
  'Saturn', // Anuradha
  'Mercury', // Jyeshta
  'Ketu', // Mula
  'Venus', // Purva Ashadha
  'Sun', // Uttara Ashadha
  'Moon', // Shravana
  'Mars', // Dhanishta
  'Rahu', // Shatabhisha
  'Jupiter', // Purva Bhadrapada
  'Saturn', // Uttara Bhadrapada
  'Mercury', // Revati
];

const NAKSHATRA_SHORT_DESC = [
  'Energetic, swift, healing impulses.',
  'Intense, transformational, strong will.',
  'Fiery, decisive, leadership energy.',
  'Fertility, beauty, emotional depth.',
  'Curious, searching, thoughtful.',
  'Stormy emotions, cleansing, transformation.',
  'Renewal, generosity, adaptability.',
  'Nurturing, maturing, nourishing energy.',
  'Secretive, entwining, deep bonds.',
  'Ancestral, dignified, prideful energy.',
  'Romantic, creative, social ease.',
  'Friendly, partnership, social stability.',
  'Skillful hands, service, craft.',
  'Attractive, artistic, precision.',
  'Independent, flexible, windy energy.',
  'Purposeful, goal-oriented, determined.',
  'Devoted, disciplined, cooperative.',
  'Protective, elder-like, authority.',
  'Foundational, root-level change.',
  'Invigorating, invincible spirit.',
  'Responsible, leadership, law-bound.',
  'Listening, learning, studious.',
  'Ambitious, rhythmic, community leader.',
  'Healing, mystic, secret knowledge.',
  'Visionary, transformative, poetic.',
  'Stable, compassionate, spiritual guide.',
  'Supportive, guiding, safe passage.',
];

// Returns nakshatra object for a given sidereal longitude (0..360)
function getNakshatraFromLongitude(lon: number) {
  const normalized = normalize360(lon);
  const segment = 360 / 27; // 13.333333...
  const index = Math.floor(normalized / segment); // 0..26
  const startDeg = index * segment;
  const endDeg = startDeg + segment;
  const posWithin = normalized - startDeg; // 0..segment
  // pada 1..4
  const pada = Math.floor((posWithin / segment) * 4) + 1;
  const name = NAKSHATRA_NAMES[index];
  const lord = NAKSHATRA_LORDS[index];
  const desc = NAKSHATRA_SHORT_DESC[index];
  return {
    index,
    name,
    lord,
    pada,
    startDeg,
    endDeg,
    description: desc,
    positionInNakshatraDegrees: posWithin,
  };
}

/* ------------------ Small UI helpers: InfoButton & HeadingWithInfo ------------------ */

function InfoButton({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className='relative inline-block ml-2'>
      <button
        aria-label='Show info'
        onClick={() => setOpen(s => !s)}
        className='p-1 rounded-full cursor-pointer hover:bg-gray-700/60 focus:outline-none focus:ring-2 focus:ring-purple-500'
      >
        <Info className='h-4 w-4 text-gray-300' />
      </button>
      {open && (
        <div className='absolute right-0 mt-2 w-72 bg-gray-800 border border-gray-700 rounded-md p-3 text-sm text-gray-200 shadow-lg z-50'>
          <div className='truncate font-semibold text-gray-100 mb-1'>
            Information
          </div>
          <div className='text-xs leading-snug'>{text}</div>
          <div className='text-right mt-2'>
            <button
              onClick={() => setOpen(false)}
              className='text-xs cursor-pointer text-purple-300 hover:underline'
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function HeadingWithInfo({ title, info }: { title: string; info: string }) {
  return (
    <div className='flex items-center'>
      <CardTitle className='text-xl text-white leading-none'>{title}</CardTitle>
      <InfoButton text={info} />
    </div>
  );
}

/* ------------------ Main Page ------------------ */

type NameSuggestion = {
  name: string;
  style: string;
  genderSuitability: string;
  meaning: string;
  pronunciation: string;
  whyThisFits: string;
  variants: string[];
  confidenceScore: number;
};

export default function Page() {
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'unisex' | ''>(
    'male'
  ); // new gender field
  const [dob, setDob] = useState('2000-10-26');
  const [time, setTime] = useState('08:05');
  const [lat, setLat] = useState<string>('');
  const [lon, setLon] = useState<string>('');
  const [timezone, setTimezone] = useState<string | undefined>(undefined);
  const [timezoneInfo, setTimezoneInfo] = useState<string>('');

  const [result, setResult] = useState<KundaliResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // name-suggestion state
  const [suggestions, setSuggestions] = useState<NameSuggestion[] | null>(null);
  const [suggestLoading, setSuggestLoading] = useState(false);
  const [suggestError, setSuggestError] = useState<string | null>(null);
  const [prefStyle, setPrefStyle] = useState<
    'traditional' | 'modern' | 'neutral' | 'unique' | 'short' | 'formal'
  >('modern');

  async function handleCalculate() {
    setError(null);
    setLoading(true);
    setResult(null);

    const latNum = Number(lat);
    const lonNum = Number(lon);

    if (
      !dob ||
      !time ||
      Number.isNaN(latNum) ||
      Number.isNaN(lonNum) ||
      !timezone
    ) {
      setError('Please provide complete birth details and select location.');
      setLoading(false);
      return;
    }

    try {
      const res = await calculateVedicKundali(
        dob,
        time,
        timezone,
        latNum,
        lonNum
      );
      setResult(res);
      await handleSuggestNames();
    } catch (err: any) {
      setError(err?.message ?? String(err));
    } finally {
      setLoading(false);
    }
  }

  function handleLocationSelect({
    lat: sLat,
    lon: sLon,
  }: {
    lat: number;
    lon: number;
  }) {
    setLat(String(sLat));
    setLon(String(sLon));
    try {
      const tz = tzlookup(sLat, sLon);
      setTimezone(tz);
      const dt = DateTime.fromISO(`${dob}T${time}`, { zone: tz });
      const zoneDt = dt.isValid ? dt : DateTime.now().setZone(tz);
      setTimezoneInfo(`${tz} (UTC${zoneDt.toFormat('ZZ')})`);
    } catch (e) {
      console.warn('tz lookup failed', e);
    }
  }

  const rasiNames = [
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

  const rasiProfile = useMemo(() => {
    if (!result) return null;
    const idx = result.planetaryPositions.Moon.sign;
    return getZodiacByIndex(idx);
  }, [result]);

  const lagnaProfile = useMemo(() => {
    if (!result) return null;
    const idx = result.ascendant.sign;
    return getZodiacByIndex(idx);
  }, [result]);

  const moonNakshatra = useMemo(() => {
    if (!result) return null;
    const moonLon = result.planetaryPositions.Moon.longitude;
    return getNakshatraFromLongitude(moonLon);
  }, [result]);

  const rootNumber = useMemo(() => computeRootNumberFromDOB(dob), [dob]);
  const rootRuler = rootNumber ? ROOT_RULER_MAP[rootNumber] : null;
  const luckyNumbers = rootNumber ? (ROOT_LUCKY_MAP[rootNumber] ?? []) : [];
  const unluckyNumbers = rootNumber ? (ROOT_UNLUCKY_MAP[rootNumber] ?? []) : [];

  /* ------------------ Name suggestion API call ------------------ */
  async function handleSuggestNames() {
    setSuggestError(null);
    setSuggestLoading(true);
    setSuggestions(null);

    try {
      const payload = {
        name: name || 'samadhan',
        date: dob || '',
        time: time || '',
        timezone: timezone || '',
        latitude: lat ? Number(lat) : undefined,
        longitude: lon ? Number(lon) : undefined,
        place: undefined,
        preferences: { style: prefStyle, genderHint: gender || undefined },
      };

      const res = await fetch('/api/kundali', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok) {
        setSuggestError(json?.error || 'Server error while suggesting names');
        setSuggestLoading(false);
        return;
      }

      // If the server returned the structured JSON
      if (json?.suggestions && Array.isArray(json.suggestions)) {
        // server may return objects with suggestedFirstName/fullName schema - adapt
        const adapted = json.suggestions.map((s: any) => {
          // map to NameSuggestion shape used in UI (fallbacks)
          return {
            name: s.fullName ?? s.name ?? s.suggestedFirstName ?? '',
            style: s.style ?? '',
            genderSuitability: s.genderSuitability ?? s.gender ?? s.genderSuitability ?? 'unknown',
            meaning: s.meaning ?? '',
            pronunciation: s.pronunciation ?? '',
            whyThisFits: s.whyThisFits ?? s.why ?? '',
            variants: s.variants ?? [],
            confidenceScore: s.confidenceScore ?? s.confidence ?? 0,
            // keep suggestedFirstName if provided
            ...(s.suggestedFirstName ? { suggestedFirstName: s.suggestedFirstName } : {}),
            ...(s.fullName ? { fullName: s.fullName } : {}),
          } as NameSuggestion & { suggestedFirstName?: string; fullName?: string };
        });
        setSuggestions(adapted as NameSuggestion[]);
      } else if (
        json?.finalPick &&
        Array.isArray(json.suggestions) === false &&
        json?.raw
      ) {
        // Edge-case: server wrapped an assistant raw text with 'raw'
        try {
          const maybe = JSON.parse(json.raw);
          if (maybe?.suggestions) {
            // same adaptation
            const adapted = maybe.suggestions.map((s: any) => ({
              name: s.fullName ?? s.name ?? s.suggestedFirstName ?? '',
              style: s.style ?? '',
              genderSuitability: s.genderSuitability ?? s.gender ?? 'unknown',
              meaning: s.meaning ?? '',
              pronunciation: s.pronunciation ?? '',
              whyThisFits: s.whyThisFits ?? s.why ?? '',
              variants: s.variants ?? [],
              confidenceScore: s.confidenceScore ?? s.confidence ?? 0,
            }));
            setSuggestions(adapted);
          } else
            setSuggestError(
              'Assistant returned data but no suggestions found.'
            );
        } catch (e) {
          setSuggestError(
            'Assistant response could not be parsed as JSON. Check server raw output.'
          );
        }
      } else if (json?.raw) {
        // Attempt to extract JSON block from raw text
        try {
          const text = json.raw as string;
          const start = text.indexOf('{');
          const end = text.lastIndexOf('}');
          if (start !== -1 && end !== -1 && end > start) {
            const block = text.slice(start, end + 1);
            const parsed = JSON.parse(block);
            if (parsed.suggestions) {
              const adapted = parsed.suggestions.map((s: any) => ({
                name: s.fullName ?? s.name ?? s.suggestedFirstName ?? '',
                style: s.style ?? '',
                genderSuitability: s.genderSuitability ?? s.gender ?? 'unknown',
                meaning: s.meaning ?? '',
                pronunciation: s.pronunciation ?? '',
                whyThisFits: s.whyThisFits ?? s.why ?? '',
                variants: s.variants ?? [],
                confidenceScore: s.confidenceScore ?? s.confidence ?? 0,
              }));
              setSuggestions(adapted);
            } else
              setSuggestError(
                'Parsed assistant output but no suggestions array found.'
              );
          } else {
            setSuggestError('Assistant returned non-JSON content.');
          }
        } catch (e) {
          setSuggestError('Failed to parse assistant raw content as JSON.');
        }
      } else {
        setSuggestError('No suggestions returned from API');
      }
    } catch (err: any) {
      setSuggestError(err?.message ?? String(err));
    } finally {
      setSuggestLoading(false);
    }
  }

  return (
    <div className='min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white p-4 md:p-8'>
      <div className='max-w-6xl mx-auto'>
        <div className='flex items-center'>
          <h1 className='text-2xl md:text-3xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-600 text-transparent bg-clip-text'>
            Vedic Kundali Analysis
          </h1>
        </div>

        <Card className='bg-gray-800 border-gray-700 mb-6'>
          <CardHeader>
            <div className='flex flex-col items-start justify-start w-full'>
              <HeadingWithInfo
                title='Birth Details'
                info={
                  'Provide name, date and time of birth (24h) and select birth location. Timezone will be auto-detected when you choose a location.'
                }
              />
              <CardDescription className='text-gray-400'>
                Enter your birth information and select your birth location
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-300'>
                  Full Name
                </label>
                <Input
                  type='text'
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder='Enter your full name'
                  className='bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500'
                />
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-300'>
                  Date of Birth
                </label>
                <Input
                  type='date'
                  value={dob}
                  onChange={e => {
                    setDob(e.target.value);
                    if (timezone) {
                      const dt = DateTime.fromISO(`${e.target.value}T${time}`, {
                        zone: timezone,
                      });
                      const zoneDt = dt.isValid
                        ? dt
                        : DateTime.now().setZone(timezone);
                      setTimezoneInfo(
                        `${timezone} (UTC${zoneDt.toFormat('ZZ')})`
                      );
                    }
                  }}
                  className='bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500'
                />
              </div>

              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-300'>
                  Time of Birth (24h)
                </label>
                <Input
                  type='text'
                  value={time}
                  onChange={e => {
                    setTime(e.target.value);
                    if (timezone) {
                      const dt = DateTime.fromISO(`${dob}T${e.target.value}`, {
                        zone: timezone,
                      });
                      const zoneDt = dt.isValid
                        ? dt
                        : DateTime.now().setZone(timezone);
                      setTimezoneInfo(
                        `${timezone} (UTC${zoneDt.toFormat('ZZ')})`
                      );
                    }
                  }}
                  className='bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:ring-2 focus:ring-purple-500'
                />
              </div>

              <div className='space-y-2'>
                <LocationSearch onSelect={handleLocationSelect} />
                {timezoneInfo ? (
                  <div className='text-sm text-gray-300 mt-1 flex items-center'>
                    <Globe className='mr-2' />
                    <div>
                      <div className='text-xs text-gray-400'>
                        Detected timezone
                      </div>
                      <div className='text-sm'>{timezoneInfo}</div>
                    </div>
                  </div>
                ) : (
                  <div className='text-xs text-gray-500 mt-1'>
                    Select a location to auto-detect timezone
                  </div>
                )}
              </div>

              {/* NEW: Gender input */}
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-300'>
                  Gender (for name suggestions)
                </label>
                <select
                  value={gender}
                  onChange={e => setGender(e.target.value as any)}
                  className='w-full bg-gray-700 border border-gray-600 text-white rounded-md p-2'
                >
                  <option value='male'>Male</option>
                  <option value='female'>Female</option>
                  <option value='unisex'>Unisex</option>
                  <option value=''>No preference</option>
                </select>
              </div>
            </div>

            <div className='mt-6 flex justify-end'>
              <Button
                onClick={handleCalculate}
                disabled={loading}
                className='bg-gradient-to-r cursor-pointer from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium py-2 px-6 rounded-md transition-colors duration-200'
              >
                {loading ? 'Calculating...' : 'Generate Kundali'}
              </Button>
            </div>

            {error && (
              <div className='mt-4 p-3 bg-red-900/30 border border-red-700 text-red-200 rounded-md text-sm'>
                {error}
              </div>
            )}
          </CardContent>
        </Card>

        {result && (
          <Card className='bg-gray-800 border-gray-700'>
            <CardHeader>
              <div className='flex flex-col items-start justify-start w-full'>
                <HeadingWithInfo
                  title='Your Kundali Chart'
                  info={
                    'Displays a visual kundali plus planetary positions (sidereal) and ascendant details computed with Lahiri ayanamsa.'
                  }
                />
                <CardDescription className='text-gray-400'>
                  Planetary positions and ascendant details
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className='mt-8'>
                <KundaliChart result={result} />
              </div>

              <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-8'>
                <Card className='bg-gray-700/50 border-gray-600'>
                  <CardHeader className='pb-2'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center'>
                        <HeadingWithInfo
                          title='Rashi (Moon Sign)'
                          info={
                            'The Moon sign (Rashi) represents your emotional nature, instincts and subconscious tendencies.'
                          }
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold text-white'>
                      {result.moonSign}
                    </div>
                    <p className='text-sm text-gray-300 mt-2'>
                      Your emotional nature and mind are influenced by this sign
                    </p>

                    {rasiProfile && (
                      <div className='mt-4'>
                        <div className='text-sm text-gray-300'>
                          Element: {rasiProfile.element} • Ruler:{' '}
                          {rasiProfile.ruler}
                        </div>
                        <div className='mt-3'>
                          <div className='text-sm font-medium text-gray-200'>
                            Advantages
                          </div>
                          <ul className='list-disc list-inside text-gray-200 mt-2'>
                            {rasiProfile.advantages.map(
                              (a: string, i: number) => (
                                <li key={i}>{a}</li>
                              )
                            )}
                          </ul>
                        </div>
                        <div className='mt-3'>
                          <div className='text-sm font-medium text-red-300'>
                            Disadvantages / Cautions
                          </div>
                          <ul className='list-disc list-inside text-red-300 mt-2'>
                            {rasiProfile.disadvantages.map(
                              (d: string, i: number) => (
                                <li key={i}>{d}</li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className='bg-gray-700/50 border-gray-600'>
                  <CardHeader className='pb-2'>
                    <div className='flex items-center justify-between'>
                      <div className='flex items-center'>
                        <HeadingWithInfo
                          title='Lagna (Ascendant)'
                          info={
                            'Your rising sign (Lagna) shapes your outer personality, physical appearance and first impressions.'
                          }
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className='text-2xl font-bold text-white'>
                      {rasiNames[result.ascendant.sign - 1]}
                    </div>
                    <p className='text-sm text-gray-300 mt-1'>
                      Your ascendant sign shapes your personality and approach
                      to life
                    </p>
                    {lagnaProfile && (
                      <div className='mt-4'>
                        <div className='text-sm text-gray-300'>
                          Element: {lagnaProfile.element} • Ruler:{' '}
                          {lagnaProfile.ruler}
                        </div>
                        <div className='mt-3'>
                          <div className='text-sm font-medium text-gray-200'>
                            Advantages
                          </div>
                          <ul className='list-disc list-inside text-gray-200 mt-2'>
                            {lagnaProfile.advantages.map(
                              (a: string, i: number) => (
                                <li key={i}>{a}</li>
                              )
                            )}
                          </ul>
                        </div>
                        <div className='mt-3'>
                          <div className='text-sm font-medium text-red-300'>
                            Disadvantages / Cautions
                          </div>
                          <ul className='list-disc list-inside text-red-300 mt-2'>
                            {lagnaProfile.disadvantages.map(
                              (d: string, i: number) => (
                                <li key={i}>{d}</li>
                              )
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* NEW: Nakshatra section */}
              <div className='mt-6'>
                <Card className='bg-gray-700/40 border-gray-600'>
                  <CardHeader className='pb-2'>
                    <HeadingWithInfo
                      title='Moon Nakshatra'
                      info={
                        'Nakshatra (lunar mansion) where Moon is placed — shows emotional coloring, instincts and subtle traits.'
                      }
                    />
                  </CardHeader>
                  <CardContent>
                    {moonNakshatra ? (
                      <div>
                        <div className='text-lg font-bold'>
                          {moonNakshatra.name} (Pada {moonNakshatra.pada})
                        </div>
                        <div className='text-sm text-gray-300 mt-1'>
                          Ruler: {moonNakshatra.lord} • Position in nakshatra:{' '}
                          {moonNakshatra.positionInNakshatraDegrees.toFixed(2)}°
                        </div>
                        <div className='mt-3 text-sm text-gray-200'>
                          {moonNakshatra.description}
                        </div>
                        <div className='mt-3 text-xs text-gray-400'>
                          Nakshatra range: {moonNakshatra.startDeg.toFixed(3)}° —{' '}
                          {moonNakshatra.endDeg.toFixed(3)}° sidereal
                        </div>
                        <div className='mt-3 text-xs text-gray-400'>
                          Practical note: Nakshatra helps with emotional profile,
                          career inclinations and ritual auspicious timings.
                        </div>
                      </div>
                    ) : (
                      <div className='text-sm text-gray-300'>—</div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className='mt-6'>
                <Card className='bg-gray-700/40 border-gray-600'>
                  <CardHeader className='pb-2'>
                    <HeadingWithInfo
                      title='Root Number (Moolank) & Lucky/Unlucky Numbers'
                      info={
                        'Root number (Moolank) is calculated from your date of birth (day of month reduced to a single digit). Lucky and unlucky numbers are shown based on the root number.'
                      }
                    />
                  </CardHeader>
                  <CardContent>
                    <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
                      <div>
                        <div className='text-sm text-gray-300'>
                          Root Number (from DOB day)
                        </div>
                        <div className='text-3xl font-bold mt-1'>
                          {rootNumber ?? '—'}
                        </div>
                        <div className='text-xs text-gray-400 mt-1'>
                          Ruling planet: {rootRuler ?? '—'}
                        </div>
                      </div>

                      <div className='flex-1'>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                          <div>
                            <div className='text-sm text-gray-300'>
                              Lucky Numbers
                            </div>
                            <div className='mt-2 text-lg font-semibold'>
                              {luckyNumbers.length
                                ? luckyNumbers.join(', ')
                                : '—'}
                            </div>
                          </div>
                          <div>
                            <div className='text-sm text-red-300'>
                              Unlucky Numbers
                            </div>
                            <div className='mt-2 text-lg font-semibold text-red-300'>
                              {unluckyNumbers.length
                                ? unluckyNumbers.join(', ')
                                : '—'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className='text-xs text-gray-400 mt-3'>
                      Note: Root number is derived from day of birth (for
                      example, 26 → 2+6 = 8 → root = 8). This implementation
                      follows that simple reduction method.
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Name Suggestions section (renders after result) */}
              {result && (
                <Card className='bg-gray-800 border-gray-700 mt-6'>
                  <CardHeader>
                    <HeadingWithInfo
                      title='Name Suggestions'
                      info='AI-generated name suggestions based on your birth details and gender. (Uses the name entered above)'
                    />
                  </CardHeader>
                  <CardContent>
                    <div className=''>
                      <div className='text-sm text-gray-400'>
                        Suggestions are generated automatically after you click{' '}
                        <strong>Generate Kundali</strong>. The name used is the
                        one entered in the Full Name field above.
                      </div>
                    </div>

                    <div className='mt-4'>
                      {suggestLoading && (
                        <div className='text-sm text-gray-300'>
                          Fetching suggestions...
                        </div>
                      )}
                      {suggestError && (
                        <div className='mt-2 text-red-400 text-sm'>
                          {suggestError}
                        </div>
                      )}

                      {suggestions && (
                        <div className=' space-y-4'>
                          {/* <h3 className='text-lg font-semibold text-white'>Name Suggestions</h3> */}
                          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                            {suggestions.map((s, i) => (
                              <Card
                                key={i}
                                className='bg-gray-700/80 border border-gray-600 hover:border-purple-500/50 transition-colors duration-200 hover:shadow-lg hover:shadow-purple-500/10'
                              >
                                <CardHeader className='pb-3'>
                                  <div className='flex items-start justify-between space-x-3'>
                                    <div>
                                      <h4 className='text-lg font-bold text-white'>{s.name}</h4>
                                      <div className='flex items-center mt-1 space-x-2'>
                                        <span className='inline-flex items-center  rounded-full text-xs font-medium'>
                                          {s.genderSuitability || 'Unisex'}
                                        </span>
                                        <span className='text-xs text-gray-400'>
                                          {s.confidenceScore}% match
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </CardHeader>
                                <CardContent className='pt-0'>
                                  <div className='space-y-3'>
                                    <div>
                                      <h5 className='text-xs font-medium text-gray-400 mb-1'>Meaning</h5>
                                      <p className='text-sm text-gray-200'>{s.meaning}</p>
                                    </div>
                                    
                                    {s.pronunciation && (
                                      <div>
                                        <h5 className='text-xs font-medium text-gray-400 mb-1'>Pronunciation</h5>
                                        <p className='text-sm text-gray-300 font-mono'>{s.pronunciation}</p>
                                      </div>
                                    )}
                                    
                                    {s.whyThisFits && (
                                      <div className='bg-gray-800/50 p-3 rounded-md'>
                                        <h5 className='text-xs font-medium  mb-1'>Why this fits</h5>
                                        <p className='text-xs text-gray-300'>{s.whyThisFits}</p>
                                      </div>
                                    )}
                                    
                              
                                  </div>
                                </CardContent>
                              </Card>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
              <SadeSatiReport primaryResult={result} latitude={Number(lat)} longitude={Number(lon)} />
              {result && (
                <div>
                  {/* Kundali matching component */}
                  <KundaliMatching
                    primaryResult={result}
                    calculateVedicKundali={calculateVedicKundali}
                  />
                </div>
              )}

            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
