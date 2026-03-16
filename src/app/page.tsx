export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 px-6 py-8 shadow-xl shadow-slate-950/40">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-emerald-400/90">
          Cybersecurity & GRC
        </p>
        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
          Track security risks without getting lost in spreadsheets.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300">
          RiskTrack gives your team one shared place to log risks, score
          likelihood and impact, assign owners, and see progress at a glance.
          No more version confusion, hidden tabs, or missing owners.
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-200">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-emerald-300 ring-1 ring-emerald-500/40">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live risk register
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-1 text-slate-200 ring-1 ring-slate-700">
            Admin assigns owners & severities
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-slate-800/80 px-3 py-1 text-slate-200 ring-1 ring-slate-700">
            Members update status & comment
          </span>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs font-medium text-slate-400">Step 1</p>
          <h2 className="mt-1 text-sm font-semibold text-slate-50">
            Log your first risk
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Capture title, description, category, and basic scores. RiskTrack
            calculates a priority score automatically.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs font-medium text-slate-400">Step 2</p>
          <h2 className="mt-1 text-sm font-semibold text-slate-50">
            Assign an owner & due date
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Admins keep accountability clear by assigning each risk to a team
            member with a remediation deadline.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <p className="text-xs font-medium text-slate-400">Step 3</p>
          <h2 className="mt-1 text-sm font-semibold text-slate-50">
            Track progress in one view
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            See High / Medium / Low risk counts, watch statuses move from Open
            to Resolved, and capture a clean audit-ready history.
          </p>
        </div>
      </section>
    </div>
  );
}
