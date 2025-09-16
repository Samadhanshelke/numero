// app/api/kundali/route.ts
import { NextResponse } from 'next/server';
import Cerebras from '@cerebras/cerebras_cloud_sdk';
import * as Astronomy from 'astronomy-engine';
import { DateTime } from 'luxon';

type Body = {
  name?: string;            // full name (required)
  date?: string;            // YYYY-MM-DD
  time?: string;            // HH:mm or similar
  timezone?: string;        // IANA zone (recommended)
  latitude?: number;
  longitude?: number;
  place?: { city?: string; state?: string; country?: string };
  preferences?: { genderHint?: string };
};

// Prefer env var in production
const CEREBRAS_API_KEY = process.env.CEREBRAS_API_KEY || 'csk-v8fvtt5mtcdytm6tp6kn2kdpt845xxhy5nhcwd2pfhhh8hr9';

/* ------------------ Helper: reverse geocode to derive state/region ------------------ */
async function reverseGeocodeState(lat: number, lon: number): Promise<string | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(String(lat))}&lon=${encodeURIComponent(String(lon))}&accept-language=en`;
    const res = await fetch(url, { headers: { 'User-Agent': 'kundali-name-suggester/1.0' } });
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data?.address;
    if (!addr) return null;
    return (addr.state || addr.province || addr.county || addr.region || null) as string | null;
  } catch (e) {
    console.warn('Reverse geocode failed', e);
    return null;
  }
}

/* ------------------ Astronomy helpers (Lahiri ayanamsa etc.) ------------------ */
function normalize360(angle: number) {
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

// Compute a simple Lahiri ayanamsa estimate (same formula used in the client code)
function computeLahiriAyanamsa(jsDate: Date): number {
  const year = jsDate.getUTCFullYear();
  const month = jsDate.getUTCMonth() + 1;
  const day = jsDate.getUTCDate();
  const t = year + (month - 0.5) / 12 + day / 365.25 - 1950.0;
  const arcsecBase = 22 * 3600 + 27 * 60; // 22'27"
  const driftArcsecPerYear = 50.290966;
  const ayanArcsec = arcsecBase + driftArcsecPerYear * t;
  return (ayanArcsec / 3600) % 360;
}

/* ------------------ Nakshatra data (names + pada syllables) ------------------ */
/* Source: standard nakshatra pada syllable tables used in Vedic naming (public references). */
const NAKSHATRA_NAMES = [
  'Ashwini','Bharani','Krittika','Rohini','Mrigashira','Ardra','Punarvasu',
  'Pushya','Ashlesha','Magha','Purva Phalguni','Uttara Phalguni','Hasta',
  'Chitra','Swati','Vishakha','Anuradha','Jyeshta','Mula','Purva Ashadha',
  'Uttara Ashadha','Shravana','Dhanishtha','Shatabhisha','Purva Bhadrapada',
  'Uttara Bhadrapada','Revati'
];
const NAKSHATRA_PADA_SYLLABLES: string[][] = [
  ['Chu', 'Che', 'Cho', 'La'],           // 1. Ashwini - Correct
  ['Li', 'Lu', 'Le', 'Lo'],             // 2. Bharani - Correct
  ['A', 'I', 'U', 'E'],                 // 3. Krittika - Correct
  ['O', 'Va', 'Vi', 'Vu'],              // 4. Rohini - Correct
  ['Ve', 'Vo', 'Ka', 'Ki'],             // 5. Mrigashira - Correct
  ['Ku', 'Gha', 'Ng', 'Jha'],           // 6. Ardra - Correct
  ['Ke', 'Ko', 'Ha', 'Hi'],             // 7. Punarvasu - Correct
  ['Hu', 'He', 'Ho', 'Da'],             // 8. Pushya - Correct
  ['De', 'Do', 'Ch', 'Chi'],             // 9. Ashlesha - Corrected
  ['Ma', 'Me', 'Mu', 'Me'],             // 10. Magha - Corrected (My is uncommon)
  ['Po', 'Sha', 'Na', 'Ni'],            // 11. Purva Phalguni - Correct
  ['Te', 'To', 'Pa', 'Pi'],             // 12. Uttara Phalguni - Corrected
  ['Pu', 'Sha', 'Na', 'Tha'],             // 13. Hasta - Corrected
  ['Pe', 'Po', 'Ra', 'Ree'],            // 14. Chitra - Corrected
  ['Ru', 'Re', 'Ro', 'Ta'],             // 15. Swati - Corrected
  ['Ti', 'Tu', 'Te', 'To'],             // 16. Vishakha - Corrected
  ['Na', 'Ni', 'Nu', 'Ne'],             // 17. Anuradha - Corrected
  ['No', 'Ya', 'Yi', 'Yu'],             // 18. Jyeshta - Corrected
  ['Ye', 'Yo', 'Bha', 'Bhi'],           // 19. Mula - Corrected
  ['Bhu', 'Dha', 'Fa', 'Dha'],          // 20. Purva Ashadha - Corrected
  ['Bhe', 'Bho', 'Ja', 'Ji'],             // 21. Uttara Ashadha - Corrected
  ['Gha', 'Ghee', 'Goo', 'Ge'],         // 22. Shravana - Corrected
  ['Ga', 'Gi', 'Gu', 'Ge'],             // 23. Dhanishta - Corrected
  ['Go', 'Sa', 'Si', 'Su'],             // 24. Shatabhisha - Corrected
  ['Se', 'So', 'Da', 'Di'],             // 25. Purva Bhadrapada - Corrected
  ['Du', 'Tha', 'Jha', 'Jna'],          // 26. Uttara Bhadrapada - Corrected
  ['De', 'Do', 'Cha', 'Chi']            // 27. Revati - Corrected
];
// Note: sources vary in exact phonetic spellings; this table collects common Latin transliterations.
// The prompt will include the specific syllable for the birth pada so the assistant uses it.

/* ------------------ Main handler ------------------ */
export async function POST(request: Request) {
  if (!CEREBRAS_API_KEY) {
    return NextResponse.json({ error: 'Server misconfiguration: missing CEREBRAS_API_KEY' }, { status: 500 });
  }

  try {
    const body: Body = await request.json();

    if (!body?.name) {
      return NextResponse.json({ error: 'Please provide the full name in the request body (name field).' }, { status: 400 });
    }

    // derive state/region if lat/lon present
    let derivedState: string | null = null;
    if (typeof body.latitude === 'number' && typeof body.longitude === 'number') {
      derivedState = await reverseGeocodeState(body.latitude, body.longitude);
    }

    // compute nakshatra (if date/time provided)
    let nakshatraInfo: {
      name: string;
      index: number;
      pada: number;
      syllable: string;
      startDeg: number;
      endDeg: number;
      siderealMoonLon: number;
    } | null = null;

    if (body.date && body.time) {
      try {
        // Build DateTime using provided timezone (fallback to UTC)
        const zone = body.timezone ?? 'UTC';
        const dt = DateTime.fromISO(`${body.date}T${body.time}`, { zone });
        if (dt.isValid) {
          const jsDate = dt.toJSDate();

          // Get tropical ecliptic longitude of Moon
          const geoVec = Astronomy.GeoVector(Astronomy.Body.Moon, jsDate, false);
          const ecl = Astronomy.Ecliptic(geoVec);
          const tropicalMoonLon = normalize360(ecl.elon);

          // Compute Lahiri ayanamsa and sidereal longitude
          const ayan = computeLahiriAyanamsa(jsDate);
          const siderealMoonLon = normalize360(tropicalMoonLon - ayan);

          // 27 nakshatras, each 13.333333... degrees
          const segment = 360 / 27;
          const index = Math.floor(siderealMoonLon / segment); // 0..26
          const startDeg = index * segment;
          const posWithin = siderealMoonLon - startDeg;
          const pada = Math.floor((posWithin / segment) * 4) + 1; // 1..4

          const syllables = NAKSHATRA_PADA_SYLLABLES[index] ?? [];
          const syllable = syllables[pada - 1] ?? '';

          nakshatraInfo = {
            name: NAKSHATRA_NAMES[index],
            index,
            pada,
            syllable,
            startDeg,
            endDeg: startDeg + segment,
            siderealMoonLon
          };
        }
      } catch (e) {
        console.warn('Nakshatra compute failed', e);
        // fall through with nakshatraInfo == null
      }
    }

    // Name parsing rules (change only first name when multiple parts)
    const rawName = (body.name ?? '').trim();
    const nameParts = rawName.split(/\s+/).filter(Boolean);
    const changeOnlyFirst = nameParts.length >= 2;
    const restParts = changeOnlyFirst ? nameParts.slice(1).join(' ') : '';

    // Build system prompt — include nakshatra syllable if available
    const nakshatraNote = nakshatraInfo
      ? `Moon nakshatra: ${nakshatraInfo.name} (pada ${nakshatraInfo.pada}). Auspicious starting syllable for this pada: "${nakshatraInfo.syllable}".`
      : 'No nakshatra data available (missing or invalid date/time/timezone).';

    const systemPrompt = `
You are an expert Vedic naming consultant and cultural linguist. The user supplies a full name and optionally the derived state/region and a birth-star (nakshatra) pada syllable.
Rules (follow strictly):
- If a nakshatra syllable is provided (see user data), the FIRST SYLLABLE (sound) of each suggested FIRST NAME MUST START with that syllable (or an appropriate Sanskrit/Marathi transliteration of that syllable). For example, if auspicious syllable is "A", suggested names should begin with that sound (A-, Aa-, Ah- etc.). If the syllable is multi-letter (e.g., 'Chu'), names should start with that sound.
- If the provided full name has TWO OR MORE parts, change ONLY THE FIRST NAME and keep the remaining parts exactly as-is (preserve spacing and order). If the provided full name is a single word, suggestions may replace the full name.
- Provide exactly 5 suggestions.
- Each suggestion must include suggestedFirstName and assembled fullName (suggestedFirstName + (space + restParts if restParts non-empty)).
- Output MUST be valid JSON only, matching the schema below. Do NOT output any additional commentary.

Top-level required JSON schema:

{
  "originalName":"<original full name>",
  "state":"<derived state or empty string>",
  "nakshatra": { "name":"<nakshatra name or empty>", "pada": <1..4 or null>, "syllable":"<auspicious syllable or empty>" },
  "changeOnlyFirst": <true|false>,
  "restParts":"<kept remainder or empty>",
  "suggestions":[
    {
      "suggestedFirstName":"<first name (or full name if single-word original)>",
      "fullName":"<assembled full name>",
      "genderSuitability":"<male|female|unisex|unknown>",
      "meaning":"<<=10 words>",
      "pronunciation":"<simple respelling or IPA>",
      "whyThisFits":"<1-2 sentence reason referencing nakshatra syllable/state/cultural fit>",
      "variants":["<nick1>","<nick2>"],
      "confidenceScore":0-100
    }
  ],
  "finalPick":"<one of the suggestions' fullName values>",
  "advice":"<brief notes: spelling, initials, cultural cautions>"
}

Be concise in fields. If nakshatra syllable is empty, still provide culturally appropriate names based on state/name. Output strictly valid JSON only.
`;

    // Build user message
    const userContentLines = [
      `fullName: ${rawName}`,
      `state: ${derivedState ?? ''}`,
      `changeOnlyFirst: ${changeOnlyFirst}`,
      `restParts: ${restParts}`,
      `genderHint: ${body.preferences?.genderHint ?? ''}`,
      `nakshatraInfo: ${nakshatraInfo ? JSON.stringify({ name: nakshatraInfo.name, pada: nakshatraInfo.pada, syllable: nakshatraInfo.syllable }) : ''}`,
      `note: ${nakshatraNote}`,
      '',
      'Return only the JSON object specified in the system prompt.'
    ];
    const userMessage = { role: 'user', content: userContentLines.join('\n') };

    // Call the Cerebras model
    const cerebras = new Cerebras({ apiKey: CEREBRAS_API_KEY });
    const response = await cerebras.chat.completions.create({
      model: 'qwen-3-235b-a22b-instruct-2507',
      messages: [
        { role: 'system', content: systemPrompt },
        userMessage
      ],
      max_completion_tokens: 1500,
      temperature: 0.6,
      top_p: 0.9,
      stream: false
    });

    const assistantMessage = (response as any)?.choices?.[0]?.message?.content ?? (response as any)?.choices?.[0]?.text ?? null;
    if (!assistantMessage) {
      return NextResponse.json({ error: 'Empty response from naming model' }, { status: 502 });
    }

    // Try parse JSON; if parse fails, return raw for debugging
    try {
      const parsed = JSON.parse(assistantMessage);
      // basic validation
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.suggestions)) {
        return NextResponse.json({ warning: 'Parsed assistant output missing suggestions array', rawParsed: parsed }, { status: 200 });
      }
      return NextResponse.json(parsed, { status: 200 });
    } catch (parseErr) {
      return NextResponse.json({
        warning: 'Assistant response was not valid JSON. Raw content included for debugging.',
        raw: assistantMessage,
        nakshatraComputed: nakshatraInfo ?? null,
        derivedState: derivedState ?? null
      }, { status: 200 });
    }
  } catch (err: any) {
    console.error('Kundali naming API error', err);
    return NextResponse.json({ error: err?.message ?? String(err) }, { status: 500 });
  }
}
