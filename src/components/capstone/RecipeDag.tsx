/**
 * Capstone recipe as a DAG: boxes by repeat row, arrows from dag.edges.
 * Short names in boxes; full plain sentences in the numbered list below.
 */

import type { CapstoneProbe, DagNode } from "@/lib/capstone-helpers";

/** Short, editable labels — no ids, formulas, or draw-field numbers. */
const SHORT_NAME: Record<string, string> = {
  "avg-demand": "Average daily demand",
  demand: "One day's demand",
  "profit-qty-63": "Profit if 63 a day",
  "profit-qty-81": "Profit if 81 a day",
};

/** Inventory order: shared demand feeds both profits; arrows do not cross. */
const ROW_ORDER: Record<"once" | "daily" | "weekly" | "result", string[]> = {
  once: ["avg-demand"],
  daily: ["demand"],
  weekly: [],
  result: ["profit-qty-63", "profit-qty-81"],
};

type Box = {
  id: string;
  num: number;
  label: string;
  plain: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

function orderedNodes(nodes: DagNode[]): DagNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const out: DagNode[] = [];
  for (const key of ["once", "daily", "weekly", "result"] as const) {
    for (const id of ROW_ORDER[key]) {
      const n = byId.get(id);
      if (n) out.push(n);
    }
  }
  // Any unexpected nodes: append by repeat
  for (const n of nodes) {
    if (!out.includes(n)) out.push(n);
  }
  return out;
}

export function RecipeDag({ probe }: { probe: CapstoneProbe }) {
  const ordered = orderedNodes(probe.dag.nodes);
  const numberById = new Map(ordered.map((n, i) => [n.id, i + 1]));

  const width = 640;
  const boxW = 168;
  const boxH = 52;
  const rowY = { once: 24, daily: 140, weekly: 140, result: 256 };
  const height = 340;

  const boxes: Box[] = [];
  for (const key of ["once", "daily", "result"] as const) {
    const ids = ROW_ORDER[key].filter((id) => numberById.has(id));
    const n = ids.length;
    const gap = 28;
    const totalW = n * boxW + (n - 1) * gap;
    const startX = (width - totalW) / 2;
    ids.forEach((id, i) => {
      const node = ordered.find((x) => x.id === id)!;
      boxes.push({
        id,
        num: numberById.get(id)!,
        label: SHORT_NAME[id] ?? node.plain.slice(0, 28),
        plain: node.plain,
        x: startX + i * (boxW + gap),
        y: rowY[key],
        w: boxW,
        h: boxH,
      });
    });
  }

  const byId = new Map(boxes.map((b) => [b.id, b]));
  const edges = probe.dag.edges
    .map(([from, to]) => {
      const a = byId.get(from);
      const b = byId.get(to);
      if (!a || !b) return null;
      return {
        x1: a.x + a.w / 2,
        y1: a.y + a.h,
        x2: b.x + b.w / 2,
        y2: b.y,
      };
    })
    .filter(Boolean) as { x1: number; y1: number; x2: number; y2: number }[];

  return (
    <div
      data-capstone="dag"
      data-nodes={probe.dag.nodes.length}
      className="mt-4"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        className="max-w-3xl"
        role="img"
        aria-label="Recipe: average demand, then each day's demand, then both bake quantities' profits"
      >
        <defs>
          <marker
            id="capstone-arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" className="fill-ink" />
          </marker>
        </defs>

        {edges.map((e, i) => (
          <line
            key={i}
            x1={e.x1}
            y1={e.y1}
            x2={e.x2}
            y2={e.y2}
            className="stroke-ink"
            strokeWidth="1.5"
            markerEnd="url(#capstone-arrow)"
          />
        ))}

        {boxes.map((b) => (
          <g key={b.id}>
            <rect
              x={b.x}
              y={b.y}
              width={b.w}
              height={b.h}
              rx="6"
              className="fill-surface stroke-line"
              strokeWidth="1.5"
            />
            <text
              x={b.x + b.w / 2}
              y={b.y + 22}
              textAnchor="middle"
              className="fill-ink"
              fontSize="12"
              fontWeight="700"
            >
              {b.num}.
            </text>
            <text
              x={b.x + b.w / 2}
              y={b.y + 38}
              textAnchor="middle"
              className="fill-ink"
              fontSize="11"
            >
              {b.label}
            </text>
          </g>
        ))}
      </svg>

      <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-muted">
        {ordered.map((n) => (
          <li key={n.id} className="max-w-prose pl-1">
            <span className="text-ink">{SHORT_NAME[n.id] ?? n.id}</span>
            {" — "}
            {n.plain}
          </li>
        ))}
      </ol>
    </div>
  );
}
