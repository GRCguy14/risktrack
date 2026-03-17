"use client";

import React from "react";
import { useParams } from "next/navigation";
import { id, InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../../../instant.schema";
import db from "@/lib/db";
import RequireAuth from "@/components/RequireAuth";
import { useCurrentProfile, useEnsureProfile } from "@/lib/profile";
import { isAdminSession } from "@/lib/adminSession";
import { useAdminProfileId } from "@/lib/adminProfile";

type Status = "Open" | "In Progress" | "Resolved";
type Severity = "High" | "Medium" | "Low";
type Category =
  | "Access Control"
  | "Data Privacy"
  | "Network Security"
  | "Third-Party Risk"
  | "Incident Response"
  | "Vulnerability Management";

function canEditRisk(opts: { adminMode: boolean }) {
  return opts.adminMode;
}

export default function RiskDetailPage() {
  useEnsureProfile();
  const params = useParams<{ id: string }>();
  const riskId = params.id;
  const { isLoading: profileLoading, profile, role, team } = useCurrentProfile();
  const [adminMode, setAdminMode] = React.useState(false);
  const adminProfileId = useAdminProfileId();

  React.useEffect(() => {
    setAdminMode(isAdminSession());
  }, []);

  const q = React.useMemo(() => {
    return {
      risks: {
        $: { where: { id: riskId } },
        owner: {},
        createdBy: {},
        team: {},
        comments: { author: {} },
      },
      teams: {},
      profiles: { user: {}, team: {} },
    } satisfies InstaQLParams<AppSchema>;
  }, [riskId]);

  const { isLoading, error, data } = db.useQuery(q);
  const risk = data?.risks?.[0];
  const allTeams: Array<{ id: string; name: string }> =
    data?.teams?.map((t: any) => ({
      id: t.id,
      name: t.name ?? t.id,
    })) ?? [];
  const ownerOptions: Array<{ id: string; label: string }> =
    data?.profiles
      ?.filter((p: any) => !p.disabled)
      ?.map((p: any) => ({
        id: p.id,
        label: p.displayName ?? p.user?.email ?? p.id,
      })) ?? [];

  const [commentText, setCommentText] = React.useState("");
  const [editOpen, setEditOpen] = React.useState(false);
  const [editTitle, setEditTitle] = React.useState("");
  const [editDescription, setEditDescription] = React.useState("");
  const [editMitigation, setEditMitigation] = React.useState("");
  const [editCategory, setEditCategory] = React.useState<Category>("Access Control");
  const [editLikelihood, setEditLikelihood] = React.useState(3);
  const [editImpact, setEditImpact] = React.useState(3);
  const [editSeverity, setEditSeverity] = React.useState<Severity>("Medium");
  const [editStatus, setEditStatus] = React.useState<Status>("Open");
  const [editOwnerId, setEditOwnerId] = React.useState<string>("");
  const [editTeamId, setEditTeamId] = React.useState<string>("");
  const [editDueAt, setEditDueAt] = React.useState<string>("");

  React.useEffect(() => {
    if (!risk) return;
    setEditTitle(String(risk.title ?? ""));
    setEditDescription(String(risk.description ?? ""));
    setEditMitigation(String(risk.mitigation ?? ""));
    setEditCategory((risk.category as Category) ?? "Access Control");
    setEditLikelihood(Number(risk.likelihood ?? 3));
    setEditImpact(Number(risk.impact ?? 3));
    setEditSeverity((risk.severity as Severity) ?? "Medium");
    setEditStatus((risk.status as Status) ?? "Open");
    setEditOwnerId(String(risk.owner?.id ?? ""));
    setEditTeamId(String(risk.team?.id ?? ""));
    setEditDueAt(
      risk.dueAt ? new Date(risk.dueAt).toISOString().slice(0, 10) : ""
    );
  }, [risk?.id]);

  if (profileLoading || isLoading) {
    return (
      <RequireAuth>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          Loading…
        </div>
      </RequireAuth>
    );
  }

  if (error) {
    return (
      <RequireAuth>
        <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-6 text-sm text-red-200">
          {error.message}
        </div>
      </RequireAuth>
    );
  }

  if (!risk) {
    return (
      <RequireAuth>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          Risk not found.
        </div>
      </RequireAuth>
    );
  }

  const canUpdateStatus = canEditRisk({ adminMode });
  const canChat =
    adminMode ||
    (!!team?.id && !!risk.team?.id && team.id === risk.team.id);

  const score = editLikelihood * editImpact;

  return (
    <RequireAuth>
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-slate-950/30">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-balance text-2xl font-semibold tracking-tight text-slate-50">
                {risk.title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                {risk.description || "No description provided."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-200">
                <span className="rounded-full bg-slate-800 px-3 py-1 ring-1 ring-slate-700">
                  Category: <span className="font-semibold">{risk.category}</span>
                </span>
                <span className="rounded-full bg-slate-800 px-3 py-1 ring-1 ring-slate-700">
                  Score: <span className="font-semibold">{risk.riskScore}</span>
                </span>
                <span className="rounded-full bg-slate-800 px-3 py-1 ring-1 ring-slate-700">
                  Severity:{" "}
                  <span className="font-semibold">{risk.severity as Severity}</span>
                </span>
                <span className="rounded-full bg-slate-800 px-3 py-1 ring-1 ring-slate-700">
                  Owner:{" "}
                  <span className="font-semibold">
                    {risk.owner?.displayName ?? "—"}
                  </span>
                </span>
                <span className="rounded-full bg-slate-800 px-3 py-1 ring-1 ring-slate-700">
                  Due:{" "}
                  <span className="font-semibold">
                    {risk.dueAt ? new Date(risk.dueAt).toLocaleDateString() : "—"}
                  </span>
                </span>
              </div>
            </div>

            <div className="w-full sm:w-64 space-y-4">
              <div>
                <div className="text-xs font-medium text-slate-300">Status</div>
                <select
                  value={risk.status as Status}
                  disabled={!canUpdateStatus}
                  onChange={(e) => {
                    const nextStatus = e.target.value as Status;
                    db.transact(
                      db.tx.risks[risk.id].update(
                        { status: nextStatus, updatedAt: Date.now() },
                        { upsert: false }
                      )
                    );
                  }}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50 disabled:opacity-50"
                >
                  {(["Open", "In Progress", "Resolved"] as Status[]).map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {!canUpdateStatus ? (
                  <p className="mt-2 text-xs text-slate-400">
                    Only Admin can edit risk fields.
                  </p>
                ) : null}
              </div>

              {adminMode && allTeams.length > 0 && (
                <div>
                  <div className="text-xs font-medium text-slate-300">Team</div>
                  <select
                    value={risk.team?.id ?? ""}
                    onChange={(e) => {
                      const nextTeamId = e.target.value;
                      if (!nextTeamId || nextTeamId === risk.team?.id) return;
                      db.transact(
                        db
                          .tx.risks[risk.id]
                          .update({ updatedAt: Date.now() }, { upsert: false })
                          .link({ team: nextTeamId })
                      );
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                  >
                    <option value="" disabled>
                      Select a team…
                    </option>
                    {allTeams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-xs text-slate-400">
                    Change which team owns this risk.
                  </p>
                </div>
              )}

              {adminMode ? (
                <button
                  type="button"
                  onClick={() => setEditOpen((v) => !v)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-900/40 px-3 py-2 text-sm font-semibold text-slate-50 hover:bg-slate-900"
                >
                  {editOpen ? "Close editor" : "Edit risk"}
                </button>
              ) : null}
            </div>
          </div>
        </section>

        {adminMode && editOpen ? (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-sm font-semibold text-slate-50">Edit risk</h2>
            <form
              className="mt-4 grid gap-3 md:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault();
                const now = Date.now();
                const dueAtMs = editDueAt ? new Date(editDueAt).getTime() : undefined;
                const tx = db.tx.risks[risk.id].update(
                  {
                    title: editTitle.trim(),
                    description: editDescription.trim(),
                    mitigation: editMitigation.trim() || undefined,
                    category: editCategory,
                    likelihood: editLikelihood,
                    impact: editImpact,
                    riskScore: score,
                    severity: editSeverity,
                    status: editStatus,
                    dueAt: dueAtMs,
                    updatedAt: now,
                  },
                  { upsert: false }
                );

                const links: any = {};
                if (editOwnerId) links.owner = editOwnerId;
                if (editTeamId) links.team = editTeamId;
                db.transact(Object.keys(links).length ? tx.link(links) : tx);
                setEditOpen(false);
              }}
            >
              <div className="md:col-span-2">
                <label className="text-xs font-medium text-slate-300">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-medium text-slate-300">
                  Description
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-medium text-slate-300">
                  Mitigation strategies
                </label>
                <textarea
                  value={editMitigation}
                  onChange={(e) => setEditMitigation(e.target.value)}
                  rows={3}
                  className="mt-1 w-full resize-none rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Category</label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                >
                  {(
                    [
                      "Access Control",
                      "Data Privacy",
                      "Network Security",
                      "Third-Party Risk",
                      "Incident Response",
                      "Vulnerability Management",
                    ] as Category[]
                  ).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Owner</label>
                <select
                  value={editOwnerId}
                  onChange={(e) => setEditOwnerId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                >
                  <option value="" disabled>
                    Select an owner…
                  </option>
                  {ownerOptions.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300">Team</label>
                <select
                  value={editTeamId}
                  onChange={(e) => setEditTeamId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                >
                  <option value="" disabled>
                    Select a team…
                  </option>
                  {allTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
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
                    value={editLikelihood}
                    onChange={(e) => setEditLikelihood(Number(e.target.value))}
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
                    value={editImpact}
                    onChange={(e) => setEditImpact(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    Score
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
                    value={editSeverity}
                    onChange={(e) => setEditSeverity(e.target.value as Severity)}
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
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as Status)}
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
                  value={editDueAt}
                  onChange={(e) => setEditDueAt(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-3 text-sm text-slate-50"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="rounded-xl bg-slate-800 px-4 py-2.5 text-sm font-semibold text-slate-50 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Save changes
                </button>
              </div>
            </form>
          </section>
        ) : null}

        <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h2 className="text-sm font-semibold text-slate-50">Chat</h2>
          <p className="mt-1 text-xs text-slate-400">
            Discuss this risk with your team. Messages are visible to everyone who can access this risk.
          </p>

          <div className="mt-4 space-y-3">
            {(risk.comments ?? [])
              .slice()
              .sort((a: any, b: any) => (a.createdAt ?? 0) - (b.createdAt ?? 0))
              .map((c: any) => (
                <div
                  key={c.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/30 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-xs font-medium text-slate-200">
                      {c.author?.displayName ?? "Someone"}
                    </div>
                    <div className="text-xs text-slate-500">
                      {c.createdAt ? new Date(c.createdAt).toLocaleString() : ""}
                    </div>
                  </div>
                  <div className="mt-2 whitespace-pre-wrap text-sm text-slate-300">
                    {c.text}
                  </div>
                </div>
              ))}

            {(risk.comments ?? []).length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/30 p-4 text-sm text-slate-300">
                No messages yet. Send the first message to start the discussion.
              </div>
            ) : null}
          </div>

          <form
            className="mt-4 space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canChat) return;
              const authorId = profile?.id ?? adminProfileId;
              if (!authorId) return;
              const text = commentText.trim();
              if (!text) return;
              const commentId = id();
              db.transact([
                db.tx.comments[commentId]
                  .update({ text, createdAt: Date.now() })
                  .link({ risk: risk.id, author: authorId }),
              ]);
              setCommentText("");
            }}
          >
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              rows={3}
              placeholder="Write a message…"
              className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50 placeholder:text-slate-500 disabled:opacity-50"
              disabled={!canChat}
            />
            {!canChat ? (
              <div className="text-xs text-slate-400">
                Chat is disabled because you are not in the team assigned to this risk.
              </div>
            ) : null}
            <div className="flex items-center justify-end">
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                disabled={!canChat}
              >
                Send
              </button>
            </div>
          </form>
        </section>

        {risk.mitigation && (
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h2 className="text-sm font-semibold text-slate-50">
              Mitigation strategies
            </h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-300">
              {risk.mitigation}
            </p>
          </section>
        )}
      </div>
    </RequireAuth>
  );
}

