import { RUNS, draw, seededRandom, type CapstoneProbe } from "@/lib/capstone-helpers";

/**
 * Challenge 5: the simulation behind your decision service and your report.
 * Step 4 of the build guide ("Build Your Capstone", end of Lane 5 in the
 * course book) explains every line. Everything here is complete EXCEPT
 * simulateRun(), which is yours to write for the domain you chose.
 */

// Inventory: one possible week. Same daily demand for both bake quantities.
export function simulateRun(probe: CapstoneProbe, rand: () => number): Record<string, number> | null {
  const { periodLength, salePrice, salvageValue, unitCost } = probe.scenario.params;
  const days = Number(periodLength);
  const price = Number(salePrice);
  const salvage = Number(salvageValue);
  const cost = Number(unitCost);

  // Draw the uncertain average once for this run.
  const avgDemand = draw(probe, rand, "avg-demand");

  const totals: Record<string, number> = {};
  for (const c of probe.candidates) totals[c.id] = 0;

  for (let d = 0; d < days; d++) {
    // One demand draw per day, shared by both quantities.
    const demand = draw(probe, rand, "demand", avgDemand);
    for (const c of probe.candidates) {
      const q = Number(c.id.replace("qty-", ""));
      const sold = Math.min(demand, q);
      const leftover = Math.max(q - demand, 0);
      totals[c.id] += price * sold + salvage * leftover - cost * q;
    }
  }

  return totals;
}

/**
 * Runs the recipe RUNS times and returns every option's list of results.
 * Seeded with the probe id, so the same problem always gives the same lists
 * (your report and your decide route see identical numbers).
 * Returns null until simulateRun() is written.
 */
export function simulateAll(probe: CapstoneProbe): Record<string, number[]> | null {
  const rand = seededRandom(probe.probeId);
  const results: Record<string, number[]> = {};
  for (const c of probe.candidates) results[c.id] = [];
  for (let i = 0; i < RUNS; i++) {
    const run = simulateRun(probe, rand);
    if (run === null) return null;
    for (const c of probe.candidates) {
      const v = run[c.id];
      if (typeof v !== "number" || !Number.isFinite(v)) {
        throw new Error(`simulateRun() gave no number for ${c.id} (Step 4b of the build guide)`);
      }
      results[c.id].push(v);
    }
  }
  return results;
}