// app/api/geocode/route.ts
import NodeGeocoder from 'node-geocoder';
import { NextResponse } from 'next/server';

const provider = (process.env.GEOCODER_PROVIDER || 'openstreetmap') as any;
const apiKey = process.env.GEOCODER_API_KEY || '';

const options: NodeGeocoder.Options = {
  provider,
  httpAdapter: 'https',
  apiKey: apiKey || undefined,
  formatter: null,
};

const geocoder = NodeGeocoder(options);

// Helper fallback to direct Nominatim (in case node-geocoder/openstreetmap misbehaves)
async function nominatimSearch(q: string, limit = 8) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=${limit}&q=${encodeURIComponent(
    q
  )}`;
  const resp = await fetch(url, {
    headers: { 'User-Agent': 'YourAppName/1.0 (your@email.example)', 'Accept-Language': 'en' },
  });
  if (!resp.ok) throw new Error(`Nominatim HTTP ${resp.status}`);
  const data = await resp.json();
  console.log(data)
  return (data || []).map((r: any) => ({
    lat: r.lat,
    lon: r.lon,
    display_name: r.display_name,
    provider: 'nominatim',
    provider_label: r.type || '',
  }));
}
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const query = (url.searchParams.get('query') || '').trim();
    const limit = Number(url.searchParams.get('limit') || '8');

    if (!query) return NextResponse.json({ results: [] });

    // Attempt node-geocoder (openstreetmap provider)
    try {
      const res = await geocoder.geocode({
        address: query,
        limit,
        country: 'IN', // optional: restrict to India
      } as any);

      if (Array.isArray(res) && res.length > 0) {
        const results = res.map((r: any) => ({
          lat: r.latitude,
          lon: r.longitude,
          display_name:
            r.formattedAddress ||
            [r.city, r.state, r.country].filter(Boolean).join(', ') ||
            r.formattedAddress ||
            r.streetName ||
            query,
          provider,
          provider_label: (r.extra && r.extra.raw && r.extra.raw.display_name) || r.formattedAddress || '',
        }));
        return NextResponse.json({ results });
      }

      // if node-geocoder returned empty, fallback to nominatim
      const fallback = await nominatimSearch(query, limit);
      return NextResponse.json({ results: fallback });
    } catch (geoErr) {
      // log the detailed error for dev visibility and fallback to Nominatim
      console.error('node-geocoder error:', geoErr);
      try {
        const fallback = await nominatimSearch(query, limit);
        return NextResponse.json({ results: fallback });
      } catch (nomErr) {
        console.error('nominatim fallback error:', nomErr);
        return NextResponse.json(
          { results: [], error: String(nomErr || geoErr || 'Unknown geocode error') },
          { status: 500 }
        );
      }
    }
  } catch (err) {
    console.error('Geocode route top-level error:', err);
    return NextResponse.json({ results: [], error: String(err) }, { status: 500 });
  }
}
