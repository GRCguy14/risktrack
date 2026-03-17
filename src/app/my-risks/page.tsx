"use client";

import Link from "next/link";
import { InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../../instant.schema";
import db from "@/lib/db";
import RequireAuth from "@/components/RequireAuth";
import { useCurrentProfile, useEnsureProfile } from "@/lib/profile";

const query = {
  risks: { owner: {}, team: {} },
} satisfies InstaQLParams<AppSchema>;

type Status = "Open" | "In Progress" | "Resolved";

export default function MyRisksPage() {
  useEnsureProfile();
  const { isLoading: profileLoading, profile } = useCurrentProfile();
  const { isLoading, error, data } = db.useQuery(query);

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

  const myRisks =
    profile && profile.team
      ? (data?.risks ?? []).filter(
          (r: any) =>
            r.owner?.id === profile.id && r.team?.id === profile.team!.id
        )
      : [];

  return (
    <RequireAuth>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h1 className="text-xl font-semibold tracking-tight text-slate-50">
            My Risks
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Focus on what’s assigned to you. Update status as you work.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
          {!profile?.team ? (
            <div className="p-2 text-sm text-slate-300">
              You will able to see the risks associated with your team once you are
              added to a team.
            </div>
          ) : null}
          {myRisks.length === 0 ? (
            <div className="p-2 text-sm text-slate-300">
              Nothing assigned yet. When an Admin assigns you a risk, it’ll show
              up here.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-slate-400">
                  <tr className="border-b border-slate-800">
                    <th className="py-3 pr-4">Title</th>
                    <th className="py-3 pr-4">Score</th>
                    <th className="py-3 pr-4">Severity</th>
                    <th className="py-3 pr-4">Due</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="text-slate-200">
                  {myRisks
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
                        <td className="py-3 pr-4 font-semibold text-slate-50">
                          {r.riskScore}
                        </td>
                        <td className="py-3 pr-4">{r.severity}</td>
                        <td className="py-3 pr-4 text-slate-300">
                          {r.dueAt ? new Date(r.dueAt).toLocaleDateString() : "—"}
                        </td>
                        <td className="py-3 pr-4">{r.status as Status}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </RequireAuth>
  );
}

