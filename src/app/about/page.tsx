import { profile } from "@/profile";

export const metadata = { title: `About — ${profile.displayName}` };

/**
 * The human-facing twin of /api/profile. Because both read from
 * src/profile.ts, they agree by construction, which is exactly what the
 * course's "/about matches the API" check verifies.
 */

const SIGNALS = [
  {
    label: "On snow",
    color: "#e8c47a",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <path
          d="M12 3v18M4.5 7.5 12 12l7.5-4.5M4.5 16.5 12 12l7.5 4.5"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "On the road",
    color: "#e8b89a",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M3.75 12h16.5M12 3.75c2.4 2.6 3.6 5.3 3.6 8.25S14.4 17.65 12 20.25C9.6 17.65 8.4 14.95 8.4 12S9.6 6.35 12 3.75Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "In the data",
    color: "#7dce86",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
        <path
          d="M5 19V11M12 19V5M19 19v-7"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
];

const FACT_MARKS = [
  {
    label: "Snow",
    color: "#e8c47a",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
        <path
          d="M12 3v18M4.5 7.5 12 12l7.5-4.5M4.5 16.5 12 12l7.5 4.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    label: "Travel",
    color: "#e8b89a",
    icon: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden>
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M3.75 12h16.5M12 3.75c2.4 2.6 3.6 5.3 3.6 8.25S14.4 17.65 12 20.25C9.6 17.65 8.4 14.95 8.4 12S9.6 6.35 12 3.75Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <div className="rise-in flex flex-col gap-10 sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={profile.photoPath}
          alt={profile.displayName}
          className="h-56 w-56 shrink-0 rounded-2xl border border-line object-cover shadow-[0_0_0_1px_rgba(232,196,122,0.18)]"
        />
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
            About
          </p>
          <h1 className="mt-3 text-4xl font-bold text-[#e8c47a]">
            {profile.displayName}
          </h1>
          <div
            aria-hidden
            className="mt-3 h-px w-24 bg-gradient-to-r from-[#e8c47a] to-transparent"
          />
          <p className="mt-4 text-lg text-muted">
            From{" "}
            <span className="font-semibold text-[#e8b89a]">{profile.hometown}</span>
          </p>
          <p className="mt-5 max-w-prose">{profile.bio}</p>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
            {SIGNALS.map((signal) => (
              <li
                key={signal.label}
                className="flex items-center gap-2 text-sm font-medium"
                style={{ color: signal.color }}
              >
                {signal.icon}
                <span>{signal.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <section className="rise-in rise-in-delay-1 mt-14">
        <h2 className="text-2xl font-bold text-[#e8c47a]">A few fun facts</h2>
        <ul className="mt-5 space-y-4">
          {profile.funFacts.map((fact, i) => {
            const mark = FACT_MARKS[i % FACT_MARKS.length];
            return (
              <li key={fact} className="flex gap-4">
                <span
                  className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface"
                  style={{ color: mark.color }}
                  title={mark.label}
                >
                  {mark.icon}
                </span>
                <span className="pt-1.5">{fact}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="rise-in rise-in-delay-2 mt-14">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
          A decision I&apos;m proud of
        </p>
        <blockquote className="relative mt-4 max-w-prose">
          <span
            aria-hidden
            className="pointer-events-none absolute -left-1 -top-6 select-none font-heading text-6xl leading-none text-[#e8c47a]/40"
          >
            &ldquo;
          </span>
          <p className="relative text-xl italic leading-relaxed text-ink">
            {profile.decisionImProudOf}
          </p>
        </blockquote>
      </section>
    </main>
  );
}
