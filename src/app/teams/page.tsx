"use client";

import React from "react";
import Link from "next/link";
import { id, InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../../instant.schema";
import db from "@/lib/db";
import RequireAuth from "@/components/RequireAuth";
import { useCurrentProfile, useEnsureProfile } from "@/lib/profile";
import { isAdminSession } from "@/lib/adminSession";

const query = {
  teams: { members: { user: {} } },
  profiles: { user: {}, team: {} },
} satisfies InstaQLParams<AppSchema>;

function AdminOnly({ children }: { children: React.ReactNode }) {
  useEnsureProfile();
  const { isLoading, role } = useCurrentProfile();

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        Loading…
      </div>
    );
  }

  if (role !== "admin" && !isAdminSession()) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        Team management is admin-only. If you are an admin, sign in via{" "}
        <Link href="/admin/login" className="underline">
          /admin/login
        </Link>{" "}
        and use <span className="font-semibold">Admin → Teams</span>.
      </div>
    );
  }

  return <>{children}</>;
}

export default function TeamsPage() {
  const { isLoading, error, data } = db.useQuery(query);
  const [selectedTeamId, setSelectedTeamId] = React.useState<string | null>(null);
  const [newName, setNewName] = React.useState("");
  const [newDescription, setNewDescription] = React.useState("");

  if (isLoading) {
    return (
      <RequireAuth>
        <AdminOnly>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
            Loading teams…
          </div>
        </AdminOnly>
      </RequireAuth>
    );
  }

  if (error) {
    return (
      <RequireAuth>
        <AdminOnly>
          <div className="rounded-2xl border border-red-900/50 bg-red-950/30 p-6 text-sm text-red-200">
            {error.message}
          </div>
        </AdminOnly>
      </RequireAuth>
    );
  }

  const teams = data?.teams ?? [];
  const profiles = data?.profiles ?? [];

  const selectedTeam =
    (teams.find((t: any) => t.id === selectedTeamId) as any | undefined) ??
    teams[0];

  const members = selectedTeam?.members ?? [];

  const availableProfiles = profiles.filter((p: any) => !p.team);

  return (
    <RequireAuth>
      <AdminOnly>
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <h1 className="text-xl font-semibold tracking-tight text-slate-50">
              Teams
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Group people into teams so members can collaborate on their own risk
              registers, while Admins keep a global view.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
            <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              <h2 className="text-sm font-semibold text-slate-50">All teams</h2>
              <div className="space-y-2">
                {teams.length === 0 ? (
                  <p className="text-sm text-slate-300">
                    No teams yet. Create a team to start organizing risks by squad
                    or function.
                  </p>
                ) : (
                  <ul className="space-y-1 text-sm">
                    {teams.map((team: any) => (
                      <li key={team.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedTeamId(team.id)}
                          className={[
                            "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left",
                            selectedTeam?.id === team.id
                              ? "bg-slate-800 text-slate-50"
                              : "text-slate-200 hover:bg-slate-900",
                          ].join(" ")}
                        >
                          <span className="truncate">{team.name}</span>
                          <span className="text-xs text-slate-400">
                            {team.members?.length ?? 0} members
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <form
                className="space-y-2 border-t border-slate-800 pt-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  const name = newName.trim();
                  if (!name) return;
                  const teamId = id();
                  db.transact([
                    db.tx.teams[teamId].update({
                      name,
                      description: newDescription.trim() || undefined,
                      createdAt: Date.now(),
                    }),
                  ]);
                  setNewName("");
                  setNewDescription("");
                  setSelectedTeamId(teamId);
                }}
              >
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Create team
                </h3>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Team name (e.g., GRC Squad)"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500"
                />
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  rows={2}
                  placeholder="Optional description"
                  className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-emerald-500 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Add team
                </button>
              </form>
            </section>

            <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
              {selectedTeam ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-50">
                        {selectedTeam.name}
                      </h2>
                      <p className="mt-1 text-xs text-slate-400">
                        {selectedTeam.description ||
                          "Assign profiles to this team so they can work on the same risks."}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Members
                    </h3>
                    {members.length === 0 ? (
                      <p className="text-sm text-slate-300">
                        No members yet. Add someone below.
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full min-w-[400px] text-left text-sm">
                          <thead className="text-xs uppercase tracking-wider text-slate-400">
                            <tr className="border-b border-slate-800">
                              <th className="py-2 pr-4">Name</th>
                              <th className="py-2 pr-4">Email</th>
                            </tr>
                          </thead>
                          <tbody className="text-slate-200">
                            {members.map((m: any) => (
                              <tr
                                key={m.id}
                                className="border-b border-slate-800/60 last:border-b-0"
                              >
                                <td className="py-2 pr-4">
                                  {m.displayName ?? m.user?.email ?? m.id}
                                </td>
                                <td className="py-2 pr-4 text-slate-300">
                                  {m.user?.email ?? "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <form
                    className="space-y-2 border-t border-slate-800 pt-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const selectEl = e.currentTarget
                        .elements.namedItem("profile") as HTMLSelectElement;
                      const profileId = selectEl.value;
                      if (!profileId) return;
                      db.transact([
                        db.tx.profiles[profileId]
                          .update({})
                          .link({ team: selectedTeam.id }),
                      ]);
                      selectEl.value = "";
                    }}
                  >
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Add member to team
                    </h3>
                    <select
                      name="profile"
                      className="w-full rounded-xl border border-slate-700 bg-slate-950/40 px-3 py-2 text-sm text-slate-50"
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Select a profile without a team…
                      </option>
                      {availableProfiles.map((p: any) => (
                        <option key={p.id} value={p.id}>
                          {p.displayName ?? p.user?.email ?? p.id}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="w-full rounded-xl bg-slate-800 px-3 py-2 text-sm font-semibold text-slate-50 hover:bg-slate-700 disabled:opacity-50"
                      disabled={availableProfiles.length === 0}
                    >
                      Add to team
                    </button>
                  </form>
                </>
              ) : (
                <p className="text-sm text-slate-300">
                  Create a team on the left to see details here.
                </p>
              )}
            </section>
          </div>
        </div>
      </AdminOnly>
    </RequireAuth>
  );
}

