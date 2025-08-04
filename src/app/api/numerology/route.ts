import { NextRequest, NextResponse } from 'next/server';
import {
  NUMEROLOGY_REFERENCE,
  AnalysisResult,
  SystemResult,
} from '@/lib/numerology';

// CORS headers for handling cross-origin requests
const corsHeaders = {
  'Access-Control-Allow-Origin':
    process.env.NODE_ENV === 'production'
      ? 'https://your-domain.com' // Replace with your actual production domain
      : '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

// Handle browser preflight requests
export async function OPTIONS() {
  return new NextResponse(null, { status: 200, headers: corsHeaders });
}

/**
 * Analyzes a given name under Chaldean, Pythagorean, and adapted Kabbalah numerology.
 *
 * @param name - The string to be analyzed. For best results, this should be the
 * 'commonly used name' for Chaldean and the 'full birth name' for Pythagorean.
 * @returns An AnalysisResult object containing the detailed breakdown for each system.
 */
function analyzeNumerology(name: string): AnalysisResult {
  const defaultResult: SystemResult = {
    root: 0,
    compound: 0,
    codeword: 'N/A',
    wealth: 0,
    auspicious: 0,
    positiveTraits: 'No valid input.',
    negativeTraits: 'No valid input.',
  };

  const result: AnalysisResult = {
    chaldean: { ...defaultResult },
    pythagorean: { ...defaultResult },
    kabbalah: { ...defaultResult },
  };

  const filteredName = name.toUpperCase().replace(/[^A-Z]/g, '');
  if (!filteredName) {
    return result;
  }

  // 1. Calculate the compound sum for each system
  const sums = { chaldean: 0, pythagorean: 0, kabbalah: 0 };
  for (const char of filteredName) {
    sums.chaldean +=
      NUMEROLOGY_REFERENCE.letters.chaldean[
        char as keyof typeof NUMEROLOGY_REFERENCE.letters.chaldean
      ] || 0;
    sums.pythagorean +=
      NUMEROLOGY_REFERENCE.letters.pythagorean[
        char as keyof typeof NUMEROLOGY_REFERENCE.letters.pythagorean
      ] || 0;
    sums.kabbalah +=
      NUMEROLOGY_REFERENCE.letters.kabbalah[
        char as keyof typeof NUMEROLOGY_REFERENCE.letters.kabbalah
      ] || 0;
  }

  result.chaldean.compound = sums.chaldean;
  result.pythagorean.compound = sums.pythagorean;
  result.kabbalah.compound = sums.kabbalah;

  // --- Helper function for standard digital root reduction (Pythagorean/Chaldean) ---
  const reduceToSingleDigit = (
    n: number,
    preserveMasters: boolean = false
  ): number => {
    if (preserveMasters && [11, 22, 33].includes(n)) {
      return n;
    }
    while (n > 9) {
      n = String(n)
        .split('')
        .reduce((acc, digit) => acc + parseInt(digit, 10), 0);
      if (preserveMasters && [11, 22, 33].includes(n)) {
        break; // Stop reduction if a master number is reached mid-process
      }
    }
    return n;
  };

  // --- 2. Process Chaldean System ---
  // The primary meaning comes from the COMPOUND number.
  const chaldeanCompoundKey = result.chaldean
    .compound as keyof typeof NUMEROLOGY_REFERENCE.numbers.chaldean;
  const chaldeanCompoundInfo =
    NUMEROLOGY_REFERENCE.numbers.chaldean[chaldeanCompoundKey];

  if (chaldeanCompoundInfo) {
    Object.assign(result.chaldean, chaldeanCompoundInfo);
  } else {
    // Fallback for numbers > 52: use the root number's meaning
    const chaldeanRoot = reduceToSingleDigit(sums.chaldean, false);
    result.chaldean.root = chaldeanRoot;
    const chaldeanRootInfo =
      NUMEROLOGY_REFERENCE.numbers.chaldean[
        chaldeanRoot as keyof typeof NUMEROLOGY_REFERENCE.numbers.chaldean
      ];
    if (chaldeanRootInfo) {
      Object.assign(result.chaldean, chaldeanRootInfo);
    }
  }
  // Always calculate and store the root, even if the compound meaning is used.
  result.chaldean.root = reduceToSingleDigit(sums.chaldean, false);

  // --- 3. Process Pythagorean System ---
  const pythagoreanCompound = result.pythagorean.compound;
  const pythagoreanRoot = reduceToSingleDigit(pythagoreanCompound, true);
  result.pythagorean.root = pythagoreanRoot;

  // Check for Master Numbers first
  if ([11, 22, 33].includes(pythagoreanRoot)) {
    result.pythagorean.isMaster = true;
    const masterKey =
      pythagoreanRoot as keyof typeof NUMEROLOGY_REFERENCE.masters;
    const masterInfo = NUMEROLOGY_REFERENCE.masters[masterKey];
    result.pythagorean.masterTitle = masterInfo.title;
    result.pythagorean.masterDescription = masterInfo.description;
    const masterTraits = NUMEROLOGY_REFERENCE.numbers.pythagorean[masterKey];
    if (masterTraits) Object.assign(result.pythagorean, masterTraits);
  }
  // Check for Karmic Debt Numbers (from the compound sum)
  else if ([13, 14, 16, 19].includes(pythagoreanCompound)) {
    result.pythagorean.isKarmicDebt = true;
    const karmicKey =
      pythagoreanCompound as keyof typeof NUMEROLOGY_REFERENCE.karmicDebts;
    const karmicInfo = NUMEROLOGY_REFERENCE.karmicDebts[karmicKey];
    result.pythagorean.karmicDebtTitle = karmicInfo.title;
    result.pythagorean.karmicDebtDescription = karmicInfo.description;
    const karmicTraits = NUMEROLOGY_REFERENCE.numbers.pythagorean[karmicKey];
    if (karmicTraits) Object.assign(result.pythagorean, karmicTraits);
  }
  // Otherwise, use the standard root number meaning
  else {
    const rootInfo =
      NUMEROLOGY_REFERENCE.numbers.pythagorean[
        pythagoreanRoot as keyof typeof NUMEROLOGY_REFERENCE.numbers.pythagorean
      ];
    if (rootInfo) Object.assign(result.pythagorean, rootInfo);
  }

  // --- 4. Process Adapted Kabbalah System ---
  // This system uses a unique reduction formula: ((sum - 1) % 9) + 1
  const kabbalahRoot = ((sums.kabbalah - 1) % 9) + 1;
  result.kabbalah.root = kabbalahRoot;
  const kabbalahRootInfo =
    NUMEROLOGY_REFERENCE.numbers.kabbalah[
      kabbalahRoot as keyof typeof NUMEROLOGY_REFERENCE.numbers.kabbalah
    ];
  if (kabbalahRootInfo) {
    Object.assign(result.kabbalah, kabbalahRootInfo);
  }

  return result;
}

// POST endpoint for numerology analysis
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, analysisType } = body;

    // Validate input
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Name is required and cannot be empty' },
        { status: 400, headers: corsHeaders }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { error: 'Name is too long (max 100 characters)' },
        { status: 400, headers: corsHeaders }
      );
    }

    // Perform analysis
    const result = analyzeNumerology(name.trim());

    // Return successful response
    return NextResponse.json(
      {
        success: true,
        data: {
          result,
          inputText: name.trim(),
          analysisType: analysisType || 'brand',
          timestamp: new Date().toISOString(),
        },
      },
      { status: 200, headers: corsHeaders }
    );
  } catch (error) {
    console.error('Numerology API Error:', error);
    return NextResponse.json(
      {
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

// GET endpoint for health check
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
