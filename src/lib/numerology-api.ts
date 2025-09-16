import { AnalysisResult } from './numerology';

export interface NumerologyApiResponse {
  success: boolean;
  data?: {
    result: AnalysisResult;
    inputText: string;
    analysisType: string;
    timestamp: string;
  };
  error?: string;
  message?: string;
}

export interface NumerologyApiRequest {
  name: string;
  analysisType: 'brand' | 'baby';
}

/**
 * Analyzes a name using the numerology API endpoint
 */
// lib/numerology-api.ts
export type AnalyzePayload = string | { name?: string; dob?: string };

// lib/numerology-api.ts
export async function analyzeNumerologyAPI(payload: { name?: string; dob?: string }) {
  try {
    const res = await fetch('/api/numerology', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    // If non-2xx, still try to parse JSON for error message
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return { success: false, status: res.status, error: json?.error || res.statusText, data: json };
    }
    return { success: true, status: res.status, data: json?.data ?? json };
  } catch (err) {
    console.error('analyzeNumerologyAPI error', err);
    return { success: false, error: String(err) };
  }
}


/**
 * Health check for the numerology API
 */
export async function checkNumerologyAPIHealth(): Promise<{
  status: string;
  service: string;
  version: string;
  timestamp: string;
} | null> {
  try {
    const response = await fetch('/api/numerology', {
      method: 'GET',
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Numerology API Health Check Error:', error);
    return null;
  }
}



// csk-v8fvtt5mtcdytm6tp6kn2kdpt845xxhy5nhcwd2pfhhh8hr9
// import Cerebras from '@cerebras/cerebras_cloud_sdk';

// const cerebras = new Cerebras({
//   apiKey: process.env['CEREBRAS_API_KEY']
//   // This is the default and can be omitted
// });

// import os
// from cerebras.cloud.sdk import Cerebras

// client = Cerebras(
//     # This is the default and can be omitted
//     api_key=os.environ.get("CEREBRAS_API_KEY")
// )

// stream = client.chat.completions.create(
//     messages=[
//         {
//             "role": "system",
//             "content": "You are an expert Vedic astrologer and data generator.  \nGiven a person’s birth details (name, date of birth, time of birth, timezone, latitude, longitude, place of birth), produce a complete JSON object containing ALL data required to build a Kundali (Janam Patrika).  \n\nThe JSON should include:\n\n1. **Person Information**\n   - name\n   - birth.date (YYYY-MM-DD)\n   - birth.time (HH:mm, 24h format)\n   - birth.place { city, state, country, latitude, longitude }\n\n2. **Numerology**\n   - lifePathNumber\n   - destinyNumber\n   - soulUrgeNumber\n   - rootNumber (Moolank)\n   - personalYear (for current year)\n   - description (1–2 lines)\n\n3. **Western Astrology**\n   - zodiacSign (tropical Sun sign)\n   - description (short personality traits)\n\n4. **Vedic Astrology**\n   - ascendant { rashiName, degree, houseNumber }\n   - rashi (Moon sign)\n   - nakshatra { name, pada, degree }\n   - planets: list of { name, longitude, sign, house, nakshatra, retrograde? }\n   - houses: 12 entries with { houseNumber, sign, startDegree, planets[] }\n   - mahadasha { current, period, subPeriod { antardasha, start, end, description } }\n   - dashaTimeline: list of all mahadashas with start & end dates\n   - sadeSatiReport (if applicable)\n\n5. **Interpretations / Insights**\n   - strengths\n   - challenges\n   - healthOverview\n   - careerSuggestions (top 10)\n   - marriageYears (potential favorable periods)\n   - dos\n   - donts\n\n6. **Love & Compatibility**\n   - summary\n   - compatibleRashi\n   - compatibleWesternSigns\n   - advice (list of 3–5 short points)\n\n7. **Name Suggestion (Numerology-based)**\n   - goal\n   - options: list of { nameVariant, letterValueTotal, reduced, meaning }\n   - recommended\n\n### Output rules:\n- Always return a **valid JSON**.\n- Do not include extra commentary outside JSON.\n- Ensure degrees are in **0–360° format** with up to 2 decimals.\n- Ascendant and planets should be based on given time/location (approximate if exact ephemeris not available).\n- Nakshatra must include name and pada (1–4).\n- Dates in ISO format (YYYY-MM-DD).\n- Keep descriptions concise but meaningful.\n"
//         },
//         {
//             "role": "user",
//             "content": "name: samadhan raghunath shelke\ndate of birth: 2000-10-26\nbirth time: 08:05 \nbirth place: Asola jahangir, maharashtra,india, 19.9969021, 76.1280226"
//         },
//         {
//             "role": "assistant",
//             "content": "```json\n{\n  \"personInformation\": {\n    \"name\": \"Samadhan Raghunath Shelke\",\n    \"birth\": {\n      \"date\": \"2000-10-26\",\n      \"time\": \"08:05\",\n      \"place\": {\n        \"city\": \"Asola Jahangir\",\n        \"state\": \"Maharashtra\",\n        \"country\": \"India\",\n        \"latitude\": 19.9969021,\n        \"longitude\": 76.1280226,\n        \"timezone\": \"Asia/Kolkata\"\n      }\n    }\n  },\n  \"numerology\": {\n    \"lifePathNumber\": 11,\n    \"destinyNumber\": 3,\n    \"soulUrgeNumber\": 9,\n    \"rootNumber\": 7,\n    \"personalYear\": 9,\n    \"description\": \"A year of culmination and spiritual refinement, urging you to let go of old patterns and embrace new wisdom.\"\n  },\n  \"westernAstrology\": {\n    \"zodiacSign\": \"Scorpio\",\n    \"description\": \"Intense, passionate, and deeply investigative, with a strong will and magnetic presence.\"\n  },\n  \"vedicAstrology\": {\n    \"ascendant\": {\n      \"rashiName\": \"Leo\",\n      \"degree\": 24.70,\n      \"houseNumber\": 1\n    },\n    \"rashi\": \"Libra\",\n    \"nakshatra\": {\n      \"name\": \"Vishakha\",\n      \"pada\": 1,\n      \"degree\": 22.00\n    },\n    \"planets\": [\n      {\n        \"name\": \"Sun\",\n        \"longitude\": 193.00,\n        \"sign\": \"Libra\",\n        \"house\": 3,\n        \"nakshatra\": \"Swati\",\n        \"pada\": 2,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Moon\",\n        \"longitude\": 202.00,\n        \"sign\": \"Libra\",\n        \"house\": 3,\n        \"nakshatra\": \"Vishakha\",\n        \"pada\": 1,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Mercury\",\n        \"longitude\": 185.00,\n        \"sign\": \"Libra\",\n        \"house\": 3,\n        \"nakshatra\": \"Chitra\",\n        \"pada\": 4,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Venus\",\n        \"longitude\": 125.00,\n        \"sign\": \"Leo\",\n        \"house\": 1,\n        \"nakshatra\": \"Magha\",\n        \"pada\": 2,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Mars\",\n        \"longitude\": 105.00,\n        \"sign\": \"Cancer\",\n        \"house\": 12,\n        \"nakshatra\": \"Pushya\",\n        \"pada\": 4,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Jupiter\",\n        \"longitude\": 50.00,\n        \"sign\": \"Taurus\",\n        \"house\": 10,\n        \"nakshatra\": \"Rohini\",\n        \"pada\": 4,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Saturn\",\n        \"longitude\": 40.00,\n        \"sign\": \"Taurus\",\n        \"house\": 10,\n        \"nakshatra\": \"Rohini\",\n        \"pada\": 1,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Rahu\",\n        \"longitude\": 75.00,\n        \"sign\": \"Gemini\",\n        \"house\": 11,\n        \"nakshatra\": \"Ardra\",\n        \"pada\": 3,\n        \"retrograde\": false\n      },\n      {\n        \"name\": \"Ketu\",\n        \"longitude\": 255.00,\n        \"sign\": \"Sagittarius\",\n        \"house\": 5,\n        \"nakshatra\": \"Purva Ashadha\",\n        \"pada\": 1,\n        \"retrograde\": false\n      }\n    ],\n    \"houses\": [\n      { \"houseNumber\": 1, \"sign\": \"Leo\", \"startDegree\": 120.00, \"planets\": [\"Venus\"] },\n      { \"houseNumber\": 2, \"sign\": \"Virgo\", \"startDegree\": 150.00, \"planets\": [] },\n      { \"houseNumber\": 3, \"sign\": \"Libra\", \"startDegree\": 180.00, \"planets\": [\"Sun\", \"Moon\", \"Mercury\"] },\n      { \"houseNumber\": 4, \"sign\": \"Scorpio\", \"startDegree\": 210.00, \"planets\": [] },\n      { \"houseNumber\": 5, \"sign\": \"Sagittarius\", \"startDegree\": 240.00, \"planets\": [\"Ketu\"] },\n      { \"houseNumber\": 6, \"sign\": \"Capricorn\", \"startDegree\": 270.00, \"planets\": [] },\n      { \"houseNumber\": 7, \"sign\": \"Aquarius\", \"startDegree\": 300.00, \"planets\": [] },\n      { \"houseNumber\": 8, \"sign\": \"Pisces\", \"startDegree\": 330.00, \"planets\": [] },\n      { \"houseNumber\": 9, \"sign\": \"Aries\", \"startDegree\": 0.00, \"planets\": [] },\n      { \"houseNumber\": 10, \"sign\": \"Taurus\", \"startDegree\": 30.00, \"planets\": [\"Jupiter\", \"Saturn\"] },\n      { \"houseNumber\": 11, \"sign\": \"Gemini\", \"startDegree\": 60.00, \"planets\": [\"Rahu\"] },\n      { \"houseNumber\": 12, \"sign\": \"Cancer\", \"startDegree\": 90.00, \"planets\": [\"Mars\"] }\n    ],\n    \"mahadasha\": {\n      \"current\": \"Saturn\",\n      \"period\": {\n        \"start\": \"2017-10-26\",\n        \"end\": \"2036-10-26\"\n      },\n      \"subPeriod\": {\n        \"antardasha\": \"Venus\",\n        \"start\": \"2025-05-30\",\n        \"end\": \"2028-08-04\",\n        \"description\": \"Venus antardasha under Saturn brings focus on relationships, aesthetics, and material comforts while demanding disciplined effort.\"\n      }\n    },\n    \"dashaTimeline\": [\n      { \"mahadasa\": \"Jupiter\", \"start\": \"2000-10-26\", \"end\": \"2017-10-26\" },\n      { \"mahadasa\": \"Saturn\", \"start\": \"2017-10-26\", \"end\": \"2036-10-26\" },\n      { \"mahadasa\": \"Mercury\", \"start\": \"2036-10-26\", \"end\": \"2053-10-26\" },\n      { \"mahadasa\": \"Ketu\", \"start\": \"2053-10-26\", \"end\": \"2060-10-26\" },\n      { \"mahadasa\": \"Venus\", \"start\": \"2060-10-26\", \"end\": \"2080-10-26\" },\n      { \"mahadasa\": \"Sun\", \"start\": \"2080-10-26\", \"end\": \"2086-10-26\" },\n      { \"mahadasa\": \"Moon\", \"start\": \"2086-10-26\", \"end\": \"2096-10-26\" },\n      { \"mahadasa\": \"Mars\", \"start\": \"2096-10-26\", \"end\": \"2103-10-26\" },\n      { \"mahadasa\": \"Rahu\", \"start\": \"2103-10-26\", \"end\": \"2121-10-26\" }\n    ],\n    \"sadeSatiReport\": {\n      \"active\": false,\n      \"explanation\": \"Sade Sati begins when Saturn enters Virgo, Libra, or Scorpio relative to Moon sign Libra. Saturn is currently in Pisces; therefore no Sade Sati period is active.\"\n    }\n  },\n  \"interpretations\": {\n    \"strengths\": [\n      \"Charismatic personality (Leo Ascendant).\",\n      \"Strong analytical mind (Sun, Mercury in Libra).\",\n      \"Creative and artistic sense (Venus strong in 1st house).\",\n      \"Good communication skills (Mercury well placed).\"\n    ],\n    \"challenges\": [\n      \"Tendency to over‑indulge in comfort during Venus antardasha.\",\n      \"Potential conflicts between personal ambitions (Saturn Mahadasha) and desire for harmony.\",\n      \"Emotional indecisiveness (Moon in the airy sign Libra).\"\n    ],\n    \"healthOverview\": \"Balanced constitution; care needed for the neck, shoulders and upper back (Leo ascendant). Maintain moderate diet during Venus period to avoid weight gain.\",\n    \"careerSuggestions\": [\n      \"Public Relations / Media\",\n      \"Law or Justice services\",\n      \"Artistic design / Fashion\",\n      \"Negotiation or diplomacy\",\n      \"Teaching / Academia\",\n      \"Finance with an ethical focus\",\n      \"Humanitarian NGOs\",\n      \"Event management\",\n      \"Advertising & Marketing\",\n      \"Legal consultancy\"\n    ],\n    \"marriageYears\": [\n      \"2025‑2028 (Venus antardasha – favorable for romance)\",\n      \"2031‑2033 (Saturn‑Sun antardasha – solid partnership)\",\n      \"2044‑2046 (Mercury antardasha – communication based unions)\"\n    ],\n    \"dos\": [\n      \"Cultivate patience and discipline (Saturn influence).\",\n      \"Engage in artistic or cultural activities.\",\n      \"Maintain regular exercise for the upper body.\"\n    ],\n    \"donts\": [\n      \"Avoid extravagant spending during Venus antardasha.\",\n      \"Do not ignore emotional needs of partner.\",\n      \"Refrain from over‑critical self‑assessment.\"\n    ]\n  },\n  \"loveCompatibility\": {\n    \"summary\": \"A romantic nature blended with a strong sense of fairness. Works best with partners who value loyalty, elegance, and intellectual dialogue.\",\n    \"compatibleRashi\": [\"Gemini\", \"Aquarius\", \"Libra\"],\n    \"compatibleWesternSigns\": [\"Gemini\", \"Libra\", \"Aquarius\"],\n    \"advice\": [\n      \"Seek partners who appreciate both your creative flair and your need for stability.\",\n      \"Communicate openly to resolve the occasional indecisiveness.\",\n      \"Balance personal indulgence with shared responsibilities.\"\n    ]\n  },\n  \"nameSuggestion\": {\n    \"goal\": \"Enhance the life path number 11 while keeping the root number 7.\",\n    \"options\": [\n      {\n        \"nameVariant\": \"Samarth Shelke\",\n        \"letterValueTotal\": 70,\n        \"reduced\": 7,\n        \"meaning\": \"Powerful, capable\"\n      },\n      {\n        \"nameVariant\": \"Saurabh Shelke\",\n        \"letterValueTotal\": 66,\n        \"reduced\": 3,\n        \"meaning\": \"Fragrant, pleasant\"\n      },\n      {\n        \"nameVariant\": \"Siddhant Shelke\",\n        \"letterValueTotal\": 78,\n        \"reduced\": 6,\n        \"meaning\": \"Principle, doctrine\"\n      }\n    ],\n    \"recommended\": \"Samarth Shelke\"\n  }\n}\n```"
//         }
//     ],
//     model="gpt-oss-120b",
//     stream=True,
//     max_completion_tokens=65536,
//     temperature=1,
//     top_p=1,
//     reasoning_effort="medium"
// )

// for chunk in stream:
//   print(chunk.choices[0].delta.content or "", end="")