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
      <h1 className="mt-3 text-4xl font-bold">Bake {chosenCand.label}</h1>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">What should I do?</h2>
        <p
          data-capstone="recommendation"
          className="mt-3 max-w-prose text-lg text-ink"
        >
          Bake {chosenCand.label}. A typical week brings about {typicalResult} {unit}, and the week
          falls short of {dollars(limit)} only about {chanceShortIn100} in 100 times — within the{" "}
          {allowShort} in 100 you can accept.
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
        <h2 className="text-2xl font-bold">Why not the other option?</h2>
        <p className="mt-3 max-w-prose text-ink">
          {otherCand.label} usually does a bit better — about {otherTypical} {unit} in a typical week
          instead of {typicalResult} — but it falls short of {dollars(limit)} about {otherShortIn100}{" "}
          in 100 weeks, more often than the {allowShort} in 100 you allow. You give up that small
          typical edge and avoid the weeks that land left of the limit line on the chart.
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
        <h2 className="text-2xl font-bold">How sure can I be?</h2>
        <p data-capstone="uncertainty" className="mt-3 max-w-prose text-ink">
          For {chosenCand.label}, nine weeks in ten land between {dollars(chosen.low)} and{" "}
          {dollars(chosen.high)} {unit}. For {otherCand.label}, nine weeks in ten land between{" "}
          {dollars(other.low)} and {dollars(other.high)} {unit}. In the same week, {chosenCand.label}{" "}
          comes out ahead of {otherCand.label} about {beatsIn100} in 100 times. The average daily
          demand rests on only {basedOn} past days; another month of days at the bakery would narrow
          that average and tighten both ranges.
        </p>
        <p className="mt-3 max-w-prose text-ink">
          The recommendation would change if your floor were well below {dollars(limit)}, so the
          higher bake cleared your shortfall rule, or if many more days showed demand was steadier
          than these {basedOn} days make it look.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Where do these numbers come from?</h2>
        <p className="mt-3 max-w-prose text-ink">
          Each green dot is one past day of loaves customers wanted.
        </p>
        <HistoryChart history={probe.history} />
        <p className="mt-6 max-w-prose text-ink">
          Each simulated week draws the average once, then a day&apos;s demand seven times, then works
          out both bake plans from those same customers.
        </p>
        <RecipeDag probe={probe} />
      </section>
    </main>
  );
}
