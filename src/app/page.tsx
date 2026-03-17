"use client";

import Link from "next/link";
import React from "react";
import { useRouter } from "next/navigation";
import { id, InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../instant.schema";
import db from "@/lib/db";
import RequireAuth from "@/components/RequireAuth";
import { useCurrentProfile, useEnsureProfile } from "@/lib/profile";
import { isAdminSession } from "@/lib/adminSession";

const query = {
  risks: { owner: {}, team: {} },
  profiles: { user: {}, team: {} },
  teams: {},
} satisfies InstaQLParams<AppSchema>;

type Status = "Open" | "In Progress" | "Resolved";
type Severity = "High" | "Medium" | "Low";

function severityFromScore(score: number): Severity {
  if (score >= 16) return "High";
  if (score >= 8) return "Medium";
  return "Low";
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "emerald" | "red" | "amber" | "slate";
}) {
  const toneClasses: Record<typeof tone, string> = {
    emerald: "bg-emerald-500/10 text-emerald-200 ring-emerald-500/30",
    red: "bg-red-500/10 text-red-200 ring-red-500/30",
    amber: "bg-amber-500/10 text-amber-200 ring-amber-500/30",
    slate: "bg-slate-800/60 text-slate-200 ring-slate-700",
  };
  return (
    <div
      className={[
        "rounded-2xl border border-slate-800 p-4 shadow-xl shadow-slate-950/30",
        "ring-1",
        toneClasses[tone],
      ].join(" ")}
    >
      <div className="text-xs font-medium text-slate-300">{label}</div>
      <div className="mt-2 text-3xl font-semibold tracking-tight">{value}</div>
    </div>
  );
}

function Landing() {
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

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
          >
            Sign in to start
          </Link>
          <span className="text-xs text-slate-400">
            No password. Just email + a 6-digit code.
          </span>
        </div>
      </section>
    </div>
  );
}

function AddRiskForm({
  ownerOptions,
  currentProfileId,
  role,
  teams,
  currentTeamId,
}: {
  ownerOptions: Array<{ id: string; label: string }>;
  currentProfileId: string;
  role: string | undefined;
  teams: Array<{ id: string; name: string }>;
  currentTeamId?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [mitigation, setMitigation] = React.useState("");
  const [category, setCategory] = React.useState("Access Control");
  const [likelihood, setLikelihood] = React.useState(3);
  const [impact, setImpact] = React.useState(3);
  const [severity, setSeverity] = React.useState<Severity>("Medium");
  const [status, setStatus] = React.useState<Status>("Open");
  const [ownerId, setOwnerId] = React.useState(
    ownerOptions[0]?.id ?? currentProfileId
  );
  const [dueAt, setDueAt] = React.useState<string>("");
  const [teamId, setTeamId] = React.useState<string>(
    currentTeamId ?? teams[0]?.id ?? ""
  );

  const score = likelihood * impact;

  React.useEffect(() => {
    setSeverity(severityFromScore(score));
  }, [score]);

  const isMemberWithoutTeam = role === "member" && !currentTeamId;

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-50">Risk register</div>
          <p className="text-xs text-slate-400">
            Admins can add new risks and assign owners.
          </p>
        </div>
        <button
          onClick={() => setOpen((v) => !v)}
          className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
          disabled={isMemberWithoutTeam}
        >
          {open ? "Close" : "Add risk"}
        </button>
      </div>

      {isMemberWithoutTeam && (
        <p className="mt-3 text-xs text-amber-300">
          You’re not in a team yet. Ask an Admin to assign you to a team before
          adding risks.
        </p>
      )}

      {open && !isMemberWithoutTeam ? (
        <form
          className="mt-4 grid gap-3 md:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            const riskId = id();
            const now = Date.now();
            const dueAtMs = dueAt ? new Date(dueAt).getTime() : undefined;

            const effectiveTeamId =
              role === "admin"
                ? teamId || teams[0]?.id
                : currentTeamId ?? teams[0]?.id;

            if (!effectiveTeamId) {
              return;
            }

            db.transact([
              db.tx.risks[riskId]
                .update({
                  title: title.trim(),
                  description: description.trim(),
                  mitigation: mitigation.trim() || undefined,
                  category,
                  likelihood,
                  impact,
                  riskScore: score,
                  severity,
                  status,
                  dueAt: dueAtMs,
                  createdAt: now,
                  updatedAt: now,
                })
                .link({
                  owner: ownerId,
                  createdBy: currentProfileId,
                  team: effectiveTeamId,
                }),
            ]);

            setTitle("");
            setDescription("");
            setMitigation("");
            setCategory("Access Control");
            setLikelihood(3);
            setImpact(3);
            setStatus("Open");
            setDueAt("");
            setOpen(false);
          }}
        >
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-300">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500"
              placeholder='e.g., "Privileged accounts lack MFA enforcement"'
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-300">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500"
              placeholder="What’s happening, and why does it matter?"
            />
          </div>

          <div className="md:col-span-2">
            <label className="text-xs font-medium text-slate-300">
              Mitigation strategies
            </label>
            <textarea
              value={mitigation}
              onChange={(e) => setMitigation(e.target.value)}
              rows={3}
              className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500"
              placeholder={"• Enforce MFA for privileged accounts\n• ..."}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
            >
              {[
                "Access Control",
                "Data Privacy",
                "Network Security",
                "Third-Party Risk",
                "Incident Response",
                "Vulnerability Management",
              ].map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Owner</label>
            <select
              value={ownerId}
              onChange={(e) => setOwnerId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
            >
              {ownerOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          {role === "admin" && (
            <div>
              <label className="text-xs font-medium text-slate-300">Team</label>
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">
                Likelihood (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={likelihood}
                onChange={(e) => setLikelihood(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">
                Impact (1–5)
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={impact}
                onChange={(e) => setImpact(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-300">
                Risk score
              </label>
              <div className="mt-1 rounded-xl border border-slate-800 bg-slate-950/40 px-4 py-3 text-sm text-slate-200">
                {score}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300">
                Severity (Admin)
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
              >
                {(["High", "Medium", "Low"] as Severity[]).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
            >
              {(["Open", "In Progress", "Resolved"] as Status[]).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-300">Due date</label>
            <input
              type="date"
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
            />
          </div>

          <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-xl border border-slate-700 bg-slate-900/40 px-4 py-3 text-sm font-semibold text-slate-50 hover:bg-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              Create risk
            </button>
          </div>
        </form>
      ) : null}
    </div>
  );
}

function RiskTable({
  risks,
  allTeams,
}: {
  risks: Array<any>;
  allTeams: Array<any>;
}) {
  const [q, setQ] = React.useState("");
  const [status, setStatus] = React.useState<string>("All");
  const [category, setCategory] = React.useState<string>("All");
  const [owner, setOwner] = React.useState<string>("All");
  const [team, setTeam] = React.useState<string>("All");
  const [generatingId, setGeneratingId] = React.useState<string | null>(null);
  const [aiErrors, setAiErrors] = React.useState<Record<string, string>>({});

  const categories = React.useMemo(() => {
    const vals = Array.from(new Set(risks.map((r) => r.category))).filter(Boolean);
    vals.sort();
    return vals;
  }, [risks]);

  const owners = React.useMemo(() => {
    const vals = Array.from(
      new Set(risks.map((r) => r.owner?.displayName).filter(Boolean))
    ) as string[];
    vals.sort();
    return vals;
  }, [risks]);

  const teams = React.useMemo(() => {
    const vals = Array.from(
      new Set(allTeams.map((t) => t.name).filter(Boolean))
    ) as string[];
    vals.sort();
    return vals;
  }, [allTeams]);

  const filtered = risks
    .filter((r) =>
      q.trim()
        ? `${r.title ?? ""} ${r.description ?? ""}`
            .toLowerCase()
            .includes(q.trim().toLowerCase())
        : true
    )
    .filter((r) => (status === "All" ? true : r.status === status))
    .filter((r) => (category === "All" ? true : r.category === category))
    .filter((r) => (owner === "All" ? true : r.owner?.displayName === owner))
    .filter((r) => (team === "All" ? true : r.team?.name === team))
    .sort((a, b) => (b.riskScore ?? 0) - (a.riskScore ?? 0));

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="text-sm font-semibold text-slate-50">All risks</div>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search title or description…"
            className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-2.5 text-sm text-slate-50 placeholder:text-slate-500 md:w-72"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2.5 text-sm text-slate-50"
          >
            {["All", "Open", "In Progress", "Resolved"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2.5 text-sm text-slate-50"
          >
            <option value="All">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={owner}
            onChange={(e) => setOwner(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2.5 text-sm text-slate-50"
          >
            <option value="All">All owners</option>
            {owners.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <select
            value={team}
            onChange={(e) => setTeam(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2.5 text-sm text-slate-50"
          >
            <option value="All">All teams</option>
            {teams.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wider text-slate-400">
            <tr className="border-b border-slate-800">
              <th className="py-3 pr-4">Title</th>
              <th className="py-3 pr-4">Category</th>
              <th className="py-3 pr-4">L</th>
              <th className="py-3 pr-4">I</th>
              <th className="py-3 pr-4">Score</th>
              <th className="py-3 pr-4">Severity</th>
              <th className="py-3 pr-4">Owner</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">Due</th>
              <th className="py-3 pr-4">AI mitigation</th>
            </tr>
          </thead>
          <tbody className="text-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td className="py-6 text-slate-400" colSpan={9}>
                  No matching risks.
                </td>
              </tr>
            ) : (
              filtered.map((r) => {
                const isGenerating = generatingId === r.id;
                const error = aiErrors[r.id];
                return (
                  <tr key={r.id} className="border-b border-slate-800/60">
                    <td className="py-3 pr-4">
                      <Link
                        href={`/risks/${r.id}`}
                        className="font-medium text-slate-50 hover:underline"
                      >
                        {r.title}
                      </Link>
                      {r.description ? (
                        <div className="mt-1 line-clamp-1 text-xs text-slate-400">
                          {r.description}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">{r.category}</td>
                    <td className="py-3 pr-4">{r.likelihood}</td>
                    <td className="py-3 pr-4">{r.impact}</td>
                    <td className="py-3 pr-4 font-semibold text-slate-50">
                      {r.riskScore}
                    </td>
                    <td className="py-3 pr-4">{r.severity}</td>
                    <td className="py-3 pr-4">{r.owner?.displayName ?? "—"}</td>
                    <td className="py-3 pr-4">{r.status}</td>
                    <td className="py-3 pr-4 text-slate-300">
                      {r.dueAt ? new Date(r.dueAt).toLocaleDateString() : "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={async () => {
                          if (isGenerating) return;
                          const title = (r.title ?? "").trim();
                          if (!title) {
                            setAiErrors((prev) => ({
                              ...prev,
                              [r.id]:
                                "Cannot generate mitigation: risk has no title.",
                            }));
                            return;
                          }
                          setGeneratingId(r.id);
                          setAiErrors((prev) => {
                            const copy = { ...prev };
                            delete copy[r.id];
                            return copy;
                          });
                          try {
                            const res = await fetch("/api/ai/generate-risk", {
                              method: "POST",
                              headers: {
                                "Content-Type": "application/json",
                              },
                              body: JSON.stringify({ title }),
                            });
                            const payload = (await res.json()) as {
                              description?: string;
                              mitigation?: string;
                              error?: string;
                            };
                            if (!res.ok) {
                              throw new Error(
                                payload?.error || "AI request failed"
                              );
                            }
                            const data = payload as {
                              description?: string;
                              mitigation?: string;
                            };
                            await db.transact(
                              db
                                .tx.risks[r.id]
                                .update(
                                  {
                                    mitigation: data.mitigation ?? "",
                                    updatedAt: Date.now(),
                                  },
                                  { upsert: false }
                                )
                            );
                          } catch (err: any) {
                            setAiErrors((prev) => ({
                              ...prev,
                              [r.id]:
                                err?.message ||
                                "AI generation failed. Please try again.",
                            }));
                          } finally {
                            setGeneratingId(null);
                          }
                        }}
                        className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                        disabled={isGenerating}
                      >
                        {isGenerating ? "Generating…" : "Generate"}
                      </button>
                      {error && (
                        <div className="mt-1 max-w-[180px] text-[11px] text-amber-300">
                          {error}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AuthedHome() {
  useEnsureProfile();
  const { isLoading: profileLoading, role, profile } = useCurrentProfile();
  const { isLoading, error, data } = db.useQuery(query);
  const [adminMode, setAdminMode] = React.useState(false);

  React.useEffect(() => {
    setAdminMode(isAdminSession());
  }, []);

  if (profileLoading || isLoading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        Loading your dashboard…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-6 text-sm text-red-200">
        {error.message}
      </div>
    );
  }

  const allRisks = data?.risks ?? [];
  const allProfiles = data?.profiles ?? [];
  const allTeams = data?.teams ?? [];

  const isAdmin = role === "admin";
  const risks = isAdmin
    ? allRisks
    : profile?.team
      ? allRisks
      : [];

  const numTotal = risks.length;
  const numHigh = risks.filter((r: any) => r.severity === "High").length;
  const numMed = risks.filter((r: any) => r.severity === "Medium").length;
  const numLow = risks.filter((r: any) => r.severity === "Low").length;

  const ownerOptions =
    allProfiles.map((p: any) => ({
      id: p.id,
      label: p.displayName ?? p.user?.email ?? p.id,
    })) ?? [];

  const teamOptions =
    allTeams.map((t: any) => ({ id: t.id, name: t.name ?? t.id })) ?? [];

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-4">
        <StatCard label="Total risks" value={numTotal} tone="slate" />
        <StatCard label="High" value={numHigh} tone="red" />
        <StatCard label="Medium" value={numMed} tone="amber" />
        <StatCard label="Low" value={numLow} tone="emerald" />
      </section>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 text-sm text-slate-300">
        {adminMode ? (
          <>
            You are in <span className="font-semibold">Admin mode</span>. Use{" "}
            <span className="font-semibold">Admin → Risks</span> to create and
            edit risks.
          </>
        ) : !profile?.team ? (
          <>You will able to see the risks associated with your team once you are added to a team.</>
        ) : (
          <>
            You’re signed in as a <span className="font-semibold">Member</span>.
            You can view your team’s risks and chat about them.
          </>
        )}
      </div>

      <RiskTable risks={risks} allTeams={allTeams} />
    </div>
  );
}

export default function Home() {
  const router = useRouter();
  const { isLoading, user } = db.useAuth();
  const [adminMode, setAdminMode] = React.useState(false);

  React.useEffect(() => {
    setAdminMode(isAdminSession());
  }, []);

  React.useEffect(() => {
    if (!isLoading && !user && adminMode) {
      router.replace("/admin");
    }
  }, [isLoading, user, adminMode, router]);

  if (isLoading) return null;
  if (!user && adminMode) return null;
  if (!user) return <Landing />;
  return (
    <RequireAuth>
      <AuthedHome />
    </RequireAuth>
  );
}
