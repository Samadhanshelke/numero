import React from 'react';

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

type Result = {
  moonSign: string;
  planetaryPositions: Record<PlanetName, PlanetPosition>;
  ascendant: { longitude: number; sign: number; dms: string };
};

export default function KundaliChart({ result }: { result: Result }) {
  // Ensure ascendant sign is valid 1..12
  let start = Number(result?.ascendant?.sign) || 1;
  if (start < 1) start = 1;
  if (start > 12) start = ((start - 1) % 12) + 1;

  // Helper: compute numeric label for a house slot (1..12) so that house 1 shows `start`
  const labelForHouse = (houseIndex: number) => {
    // houseIndex is 0..11 for the SVG slots; house 1 should show `start`
    return ((start + houseIndex - 1 + 12) % 12) + 1;
  };

  // Fixed center coordinates for each house index (0 => house 1, 1 => house 2, ..., 11 => house 12)
  const houseCenters: [number, number][] = [
    [170, 30], // house 1
    [80, 40], // house 2
    [55, 90], // house 3
    [35, 180], // house 4
    [55, 250], // house 5
    [85, 275], // house 6
    [170, 310], // house 7
    [255, 275], // house 8
    [290, 250], // house 9
    [255, 130], // house 10
    [290, 90], // house 11
    [255, 65], // house 12
  ];

  // Map planets into houses based on their `sign` and `start` (ascendant sign = house 1).
  const planetEntries = Object.entries(result.planetaryPositions || {}) as [PlanetName, PlanetPosition][];
  const housePlanets: Record<number, PlanetName[]> = {};
  for (let i = 0; i < 12; i++) housePlanets[i] = [];

  for (const [planetName, pos] of planetEntries) {
    // Convert planet sign (1..12) into house index (0..11) relative to ascendant
    // If planet.sign === start -> houseIndex 0 (house 1). Formula:
    const houseIndex = ((pos.sign - start + 12) % 12);
    housePlanets[houseIndex].push(planetName);
  }

  return (
    <div className="flex justify-center items-center  ">
      <svg width="340" height="340" viewBox="0 0 340 340" className=" shadow-lg">
        {/* Outer square */}
        <rect x="5" y="5" width="330" height="330" fill="none" stroke="#fff" strokeWidth="2" />

        {/* Diagonals */}
        <line x1="5" y1="5" x2="335" y2="335" stroke="#fff" strokeWidth="2" />
        <line x1="335" y1="5" x2="5" y2="335" stroke="#fff" strokeWidth="2" />

        {/* Inner diamond */}
        <line x1="5" y1="170" x2="170" y2="5" stroke="#fff" strokeWidth="2" />
        <line x1="170" y1="5" x2="335" y2="170" stroke="#fff" strokeWidth="2" />
        <line x1="335" y1="170" x2="170" y2="335" stroke="#fff" strokeWidth="2" />
        <line x1="170" y1="335" x2="5" y2="170" stroke="#fff" strokeWidth="2" />

        {/* House numeric labels (1..12) — house 1 will show the ascendant sign number `start` */}
        {houseCenters.map((center, idx) => {
          const numericLabel = labelForHouse(idx);
          return (
            <text
              key={`label-${idx}`}
              x={center[0]}
              y={center[1] - 8}
              textAnchor="middle"
              alignmentBaseline="middle"
              fontSize={14}
              fill="#fff"
              fontWeight={700}
              fontFamily="Arial, sans-serif"
            >
              {numericLabel}
            </text>
          );
        })}

        {/* Planet names inside their houses */}
        {houseCenters.map((center, idx) => {
          const planets = housePlanets[idx] || [];
          // render stacked planet names so they don't overlap
          return (
            <g key={`planets-${idx}`}>
              {planets.map((p, i) => (
                <text
                  key={`${p}-${i}`}
                  x={center[0]}
                  y={center[1] + 6 + i * 12} // small stack offset
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  fontSize={10}
                  fill="#fff"
                  fontWeight={600}
                  fontFamily="Arial, sans-serif"
                >
                  {p.slice(0,2)}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
