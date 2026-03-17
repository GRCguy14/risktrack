"use client";

import Link from "next/link";
import React from "react";
import { id, InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../../../instant.schema";
import db from "@/lib/db";
import RequireAdmin from "@/components/RequireAdmin";
import { useAdminProfileId } from "@/lib/adminProfile";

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

export default function AdminRisksPage() {
  const { isLoading, error, data } = db.useQuery(query);
  const adminProfileId = useAdminProfileId();

  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [mitigation, setMitigation] = React.useState("");
  const [category, setCategory] = React.useState("Access Control");
  const [likelihood, setLikelihood] = React.useState(3);
  const [impact, setImpact] = React.useState(3);
  const [severity, setSeverity] = React.useState<Severity>("Medium");
  const [status, setStatus] = React.useState<Status>("Open");
  const [ownerId, setOwnerId] = React.useState<string>("");
  const [teamId, setTeamId] = React.useState<string>("");
  const [dueAt, setDueAt] = React.useState<string>("");

  const score = likelihood * impact;

  React.useEffect(() => {
    setSeverity(severityFromScore(score));
  }, [score]);

  if (isLoading) {
    return (
      <RequireAdmin>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          Loading risks…
        </div>
      </RequireAdmin>
    );
  }

  if (error) {
    return (
      <RequireAdmin>
        <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-6 text-sm text-red-200">
          {error.message}
        </div>
      </RequireAdmin>
    );
  }

  const risks = data?.risks ?? [];
  const profiles = data?.profiles ?? [];
  const teams = data?.teams ?? [];

  const ownerOptions = profiles
    .filter((p: any) => !p.disabled)
    .map((p: any) => ({
      id: p.id,
      label: p.displayName ?? p.user?.email ?? p.id,
    }));

  const teamOptions = teams.map((t: any) => ({
    id: t.id,
    label: t.name ?? t.id,
  }));

  const effectiveOwnerId = ownerId || ownerOptions[0]?.id || "";
  const effectiveTeamId = teamId || teamOptions[0]?.id || "";

  return (
    <RequireAdmin>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-50">
                Risks (Admin)
              </h1>
              <p className="mt-2 text-sm text-slate-300">
                Admins create and edit risks across all teams.
              </p>
            </div>
            <button
              onClick={() => setOpen((v) => !v)}
              className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              {open ? "Close" : "Add risk"}
            </button>
          </div>

          {open ? (
            <form
              className="mt-4 grid gap-3 md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!effectiveOwnerId || !effectiveTeamId) return;
                if (!adminProfileId) return;

                const riskId = id();
                const now = Date.now();
                const dueAtMs = dueAt ? new Date(dueAt).getTime() : undefined;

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
                      owner: effectiveOwnerId,
                      team: effectiveTeamId,
                      createdBy: adminProfileId,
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
                  value={effectiveOwnerId}
                  onChange={(e) => setOwnerId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                >
                  {ownerOptions.map((o: any) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Team</label>
                <select
                  value={effectiveTeamId}
                  onChange={(e) => setTeamId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                >
                  {teamOptions.map((t: any) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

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
                    Severity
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

              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                  }}
                  className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-50 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!effectiveOwnerId || !effectiveTeamId || !adminProfileId}
                  className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Create risk
                </button>
              </div>
            </form>
          ) : null}
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-slate-400">
                <tr className="border-b border-slate-800">
                  <th className="py-3 pr-4">Title</th>
                  <th className="py-3 pr-4">Team</th>
                  <th className="py-3 pr-4">Owner</th>
                  <th className="py-3 pr-4">Score</th>
                  <th className="py-3 pr-4">Severity</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Due</th>
                  <th className="py-3 pr-4">Actions</th>
                </tr>
              </thead>
              <tbody className="text-slate-200">
                {risks
                  .slice()
                  .sort((a: any, b: any) => (b.riskScore ?? 0) - (a.riskScore ?? 0))
                  .map((r: any) => (
                    <tr key={r.id} className="border-b border-slate-800/60">
                      <td className="py-3 pr-4">
                        <Link
                          href={`/risks/${r.id}`}
                          className="font-medium text-slate-50 hover:underline"
                        >
                          {r.title}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">{r.team?.name ?? "—"}</td>
                      <td className="py-3 pr-4">{r.owner?.displayName ?? "—"}</td>
                      <td className="py-3 pr-4 font-semibold text-slate-50">
                        {r.riskScore}
                      </td>
                      <td className="py-3 pr-4">{r.severity}</td>
                      <td className="py-3 pr-4">{r.status}</td>
                      <td className="py-3 pr-4 text-slate-300">
                        {r.dueAt ? new Date(r.dueAt).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() => db.transact(db.tx.risks[r.id].delete())}
                          className="rounded-lg border border-red-900/40 bg-red-950/20 px-3 py-1.5 text-xs font-semibold text-red-200 hover:bg-red-950/30"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                {risks.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-slate-400">
                      No risks yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </RequireAdmin>
  );
}

