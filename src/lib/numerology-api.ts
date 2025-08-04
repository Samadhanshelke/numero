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
export async function analyzeNumerologyAPI(
  name: string, 
  analysisType: 'brand' | 'baby' = 'brand'
): Promise<NumerologyApiResponse> {
  try {
    const response = await fetch('/api/numerology', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: name.trim(),
        analysisType,
      }),
    });

    const data: NumerologyApiResponse = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('Numerology API Error:', error);
    
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to analyze numerology',
    };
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
