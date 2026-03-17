"use client";

import Link from "next/link";
import RequireAdmin from "@/components/RequireAdmin";

export default function AdminHomePage() {
  return (
    <RequireAdmin>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
          <h1 className="text-xl font-semibold tracking-tight text-slate-50">
            Admin
          </h1>
          <p className="mt-2 text-sm text-slate-300">
            Manage teams, risks, and members.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Link
            href="/admin/risks"
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:bg-slate-900"
          >
            <div className="text-sm font-semibold text-slate-50">Risks</div>
            <p className="mt-1 text-xs text-slate-400">
              Create, edit, and reassign risks across teams.
            </p>
          </Link>
          <Link
            href="/admin/teams"
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:bg-slate-900"
          >
            <div className="text-sm font-semibold text-slate-50">Teams</div>
            <p className="mt-1 text-xs text-slate-400">
              Create teams and assign members.
            </p>
          </Link>
          <Link
            href="/admin/members"
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 hover:bg-slate-900"
          >
            <div className="text-sm font-semibold text-slate-50">Members</div>
            <p className="mt-1 text-xs text-slate-400">
              Disable member access and review team assignments.
            </p>
          </Link>
        </div>
      </div>
    </RequireAdmin>
  );
}

