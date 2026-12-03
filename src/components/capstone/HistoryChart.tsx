/**
 * One dot per history row. Inventory: a single bakery group.
 */

type HistoryRow = Record<string, number | string>;

export function HistoryChart({ history }: { history: HistoryRow[] }) {
  const points = history.map((row, i) => ({
    day: Number(row.day ?? i + 1),
    demand: Number(row.demand),
  }));

  const width = 640;
  const height = 260;
  const left = 48;
  const right = 16;
  const top = 28;
  const bottom = 40;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  const days = points.map((p) => p.day);
  const demands = points.map((p) => p.demand);
  const minDay = Math.min(...days);
  const maxDay = Math.max(...days);
  const minD = Math.min(...demands);
  const maxD = Math.max(...demands);
  const padY = (maxD - minD) * 0.12 || 5;
  const yLo = minD - padY;
  const yHi = maxD + padY;

  const x = (day: number) =>
    left + ((day - minDay) / (maxDay - minDay || 1)) * plotW;
  const y = (d: number) => top + plotH - ((d - yLo) / (yHi - yLo || 1)) * plotH;

  return (
    <div
      data-capstone="all-data-chart"
      data-points={history.length}
      className="mt-4 overflow-x-auto"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        className="max-w-3xl"
        role="img"
        aria-label={`Bakery history: ${history.length} past days of loaf demand`}
      >
        <text x={left} y={18} className="fill-ink" fontSize="13" fontWeight="600">
          Bakery
        </text>

        {/* axes */}
        <line
          x1={left}
          y1={top + plotH}
          x2={left + plotW}
          y2={top + plotH}
          className="stroke-line"
          strokeWidth="1"
        />
        <line
          x1={left}
          y1={top}
          x2={left}
          y2={top + plotH}
          className="stroke-line"
          strokeWidth="1"
        />

        <text x={4} y={top + 4} className="fill-muted" fontSize="10">
          {Math.round(yHi)}
        </text>
        <text x={4} y={top + plotH} className="fill-muted" fontSize="10">
          {Math.round(yLo)}
        </text>
        <text
          x={left}
          y={height - 12}
          className="fill-muted"
          fontSize="11"
        >
          Day {minDay}
        </text>
        <text
          x={left + plotW}
          y={height - 12}
          className="fill-muted"
          fontSize="11"
          textAnchor="end"
        >
          Day {maxDay}
        </text>
        <text
          x={12}
          y={top + plotH / 2}
          className="fill-muted"
          fontSize="10"
          transform={`rotate(-90 12 ${top + plotH / 2})`}
          textAnchor="middle"
        >
          Loaves wanted
        </text>

        {points.map((p) => (
          <circle
            key={p.day}
            cx={x(p.day)}
            cy={y(p.demand)}
            r={6}
            className="fill-accent"
          />
        ))}
      </svg>
    </div>
  );
}
