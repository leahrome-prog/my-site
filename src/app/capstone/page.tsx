import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeChart } from "@/components/capstone/OutcomeChart";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone" };

// Freshness contract: re-render on every request so the grader never sees
// a cached copy from before your API answered.
export const dynamic = "force-dynamic";

function dollars(n: number): string {
  return Math.round(n).toLocaleString("en-US");
}

function in100(share: number): number {
  return Math.round(share * 100);
}

export default async function CapstonePage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A one-page report for the bakery owner on how many artisan loaves to bake each day. Built after Lane 5."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  const unit = String(probe.scenario.params.unit ?? "units");
  const chosen = answer.outcomes[answer.action];
  const chosenCand = probe.candidates.find((c) => c.id === answer.action)!;
  const otherCand = probe.candidates.find((c) => c.id !== answer.action)!;
  const other = answer.outcomes[otherCand.id];
  const typicalResult = Math.round(chosen.typical);
  const chanceShortIn100 = in100(chosen.chanceShort);
  const otherTypical = Math.round(other.typical);
  const otherShortIn100 = in100(other.chanceShort);
  const beatsIn100 = in100(answer.chanceActionBeatsOther);
  const avgNode = probe.dag.nodes.find((n) => n.basedOn != null);
  const basedOn = avgNode?.basedOn ?? probe.history.length;
  const limit = probe.limit.atLeast;
  const allowShort = in100(probe.limit.maxChance);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Lane 5 · capstone report
      </p>
      <h1 className="mt-3 text-4xl font-bold text-[#e8b89a]">Bake {chosenCand.label}</h1>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-[#e8c47a]">What should I do?</h2>
        <p
          data-capstone="recommendation"
          className="mt-3 max-w-prose text-lg text-ink"
        >
          I’d suggest baking {chosenCand.label}. 
An average week brings about ${typicalResult} {unit}, 
and we only fall SLIGHTLY short of {dollars(limit)} only like {chanceShortIn100} out of 100 times out of the {" "} {allowShort} in 100 acceptable.

        </p>
        <dl className="mt-4 grid max-w-md grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm text-muted">
          <dt>Option id</dt>
          <dd>
            <span data-capstone="action" className="font-medium text-ink tabular-nums">
              {answer.action}
            </span>
          </dd>
          <dt>Typical result</dt>
          <dd>
            <span data-capstone="typical-result" className="font-medium text-ink tabular-nums">
              {typicalResult}
            </span>{" "}
            {unit}
          </dd>
          <dt>Chance of falling short</dt>
          <dd>
            <span data-capstone="chance-short" className="font-medium text-ink tabular-nums">
              {chanceShortIn100} in 100
            </span>
          </dd>
        </dl>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-[#e8c47a]">Why not the other option?</h2>
        <p className="mt-3 max-w-prose text-ink">
          {otherCand.label} does slightly bettter on average. Around {otherTypical} {unit} in an average week
          instead of {typicalResult}; however, it falls short of {dollars(limit)} about {otherShortIn100}{" "}
          in 100 weeks, more often than the {allowShort} in 100. By doing less, we avoid going on the left side of the limit line.
        </p>
        {results ? (
          <OutcomeChart
            candidates={probe.candidates}
            results={results}
            atLeast={probe.limit.atLeast}
            unit={unit}
          />
        ) : null}
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-[#e8c47a]">How sure can I be?</h2>
        <p data-capstone="uncertainty" className="mt-3 max-w-prose text-ink">
          For {chosenCand.label}, 9/10 land between {dollars(chosen.low)} and{" "}
          {dollars(chosen.high)} {unit}. For {otherCand.label}, 9/10 land between{" "}
          {dollars(other.low)} and {dollars(other.high)} {unit}. In the same week, {chosenCand.label}{" "}
          comes out better of {otherCand.label} about {beatsIn100} in 100 times. The daily average demand
          is only {basedOn} past days; adding another extra month of days would restrict the average and narrow the range.
        </p>
        <p className="mt-3 max-w-prose text-ink">
          I'd change the reccomendation IF your floor was WAAYY below {dollars(limit)}, or if a longer historical record showed that the demand is typically steadier than the {basedOn} days we tracked made it look.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold text-[#e8c47a]">Where do these numbers come from?</h2>
        <p className="mt-3 max-w-prose text-ink">
          Each point shows customer demand for 1 past day.
        </p>
        <HistoryChart history={probe.history} />
        <p className="mt-6 max-w-prose text-ink">
          Each week we simulate takes the average once, then a day&apos;s demand 7 times, and then it works
          out both of the baking plans from those same exact customers.
        </p>
        <RecipeDag probe={probe} />
      </section>
    </main>
  );
}
