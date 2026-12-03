/**
 * Two histograms of the 10,000 simulated results for each option,
 * sharing one horizontal scale, with the reader's limit marked.
 */

type Candidate = { id: string; label: string };

function extent(values: number[], extra: number): [number, number] {
  let lo = extra;
  let hi = extra;
  for (const v of values) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const pad = (hi - lo) * 0.04 || 1;
  return [lo - pad, hi + pad];
}

function binCounts(values: number[], min: number, max: number, bins: number): number[] {
  const counts = new Array(bins).fill(0);
  const width = (max - min) / bins || 1;
  for (const v of values) {
    let i = Math.floor((v - min) / width);
    if (i < 0) i = 0;
    if (i >= bins) i = bins - 1;
    counts[i]++;
  }
  return counts;
}

function formatAmount(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

export function OutcomeChart({
  candidates,
  results,
  atLeast,
  unit,
}: {
  candidates: Candidate[];
  results: Record<string, number[]>;
  atLeast: number;
  unit: string;
}) {
  const all = candidates.flatMap((c) => results[c.id] ?? []);
  const [min, max] = extent(all, atLeast);
  const bins = 40;
  const rows = candidates.map((c) => {
    const values = results[c.id] ?? [];
    const counts = binCounts(values, min, max, bins);
    return { ...c, counts, peak: Math.max(1, ...counts) };
  });

  const width = 640;
  const rowH = 120;
  const gap = 36;
  const left = 12;
  const right = 12;
  const top = 28;
  const bottom = 36;
  const plotW = width - left - right;
  const height = top + rows.length * rowH + (rows.length - 1) * gap + bottom;
  const x = (v: number) => left + ((v - min) / (max - min || 1)) * plotW;
  const limitX = x(atLeast);
  const barW = plotW / bins;

  return (
    <div data-capstone="outcome-chart" className="mt-4 overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full max-w-3xl"
        role="img"
        aria-label={`Both options' ${all.length / Math.max(candidates.length, 1)} simulated results, with the ${atLeast} ${unit} limit marked`}
      >
        {rows.map((row, ri) => {
          const y0 = top + ri * (rowH + gap);
          const baseline = y0 + rowH;
          return (
            <g key={row.id}>
              <text x={left} y={y0 - 8} className="fill-ink" fontSize="13" fontWeight="600">
                {row.label}
              </text>
              {row.counts.map((count, i) => {
                const h = (count / row.peak) * (rowH - 4);
                if (h <= 0) return null;
                return (
                  <rect
                    key={i}
                    x={left + i * barW}
                    y={baseline - h}
                    width={Math.max(barW - 0.5, 0.5)}
                    height={h}
                    className="fill-accent"
                    opacity={ri === 0 ? 0.85 : 0.55}
                  />
                );
              })}
              <line
                x1={left}
                y1={baseline}
                x2={left + plotW}
                y2={baseline}
                className="stroke-line"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* Shared limit line across both histograms */}
        <line
          x1={limitX}
          y1={top - 4}
          x2={limitX}
          y2={height - bottom + 4}
          className="stroke-ink"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <text
          x={Math.min(limitX + 6, width - right - 4)}
          y={14}
          className="fill-ink"
          fontSize="11"
          fontWeight="600"
        >
          {formatAmount(atLeast)} {unit}
        </text>

        <text x={left} y={height - 10} className="fill-muted" fontSize="11">
          {formatAmount(min)}
        </text>
        <text
          x={left + plotW}
          y={height - 10}
          className="fill-muted"
          fontSize="11"
          textAnchor="end"
        >
          {formatAmount(max)}
        </text>
      </svg>
    </div>
  );
}
