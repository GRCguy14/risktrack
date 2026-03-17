"use client";

import React from "react";
import { InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../../../instant.schema";
import db from "@/lib/db";
import RequireAdmin from "@/components/RequireAdmin";

const query = {
  profiles: { user: {}, team: {} },
} satisfies InstaQLParams<AppSchema>;

export default function AdminMembersPage() {
  const { isLoading, error, data } = db.useQuery(query);

  if (isLoading) {
    return (
      <RequireAdmin>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
          Loading members…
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

  const profiles = data?.profiles ?? [];

  return (
    <RequireAdmin>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h1 className="text-xl font-semibold tracking-tight text-slate-50">
            Members (Admin)
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Disable a member to block access. This does not delete their InstantDB
            account; it disables the app profile.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="text-xs uppercase tracking-wider text-slate-400">
                <tr className="border-b border-slate-800">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3 pr-4">Team</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Action</th>
                </tr>
              </thead>
              <tbody className="text-slate-200">
                {profiles.map((p: any) => (
                  <tr key={p.id} className="border-b border-slate-800/60">
                    <td className="py-3 pr-4">
                      {p.displayName ?? p.user?.email ?? p.id}
                    </td>
                    <td className="py-3 pr-4 text-slate-300">
                      {p.user?.email ?? "—"}
                    </td>
                    <td className="py-3 pr-4">{p.team?.name ?? "—"}</td>
                    <td className="py-3 pr-4">
                      {p.disabled ? (
                        <span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs text-amber-200 ring-1 ring-amber-500/30">
                          Disabled
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200 ring-1 ring-emerald-500/30">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {!p.disabled ? (
                        <button
                          type="button"
                          onClick={() => {
                            const txs: any[] = [
                              db.tx.profiles[p.id].update(
                                { disabled: true },
                                { upsert: false }
                              ),
                            ];
                            if (p.team?.id) {
                              txs.push(db.tx.profiles[p.id].unlink({ team: p.team.id }));
                            }
                            db.transact(txs);
                          }}
                          className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-950/30"
                        >
                          Disable
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            db.transact(
                              db.tx.profiles[p.id].update(
                                { disabled: false },
                                { upsert: false }
                              )
                            );
                          }}
                          className="rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-1.5 text-xs font-semibold text-slate-50 hover:bg-slate-900"
                        >
                          Re-enable
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

                {profiles.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-slate-400">
                      No members found.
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

