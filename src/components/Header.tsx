"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import db from "@/lib/db";
import { isAdminSession, setAdminSession } from "@/lib/adminSession";

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
      className={[
        "rounded-lg px-3 py-2 text-sm transition",
        active ? "bg-slate-800 text-slate-50" : "text-slate-300 hover:bg-slate-900",
      ].join(" ")}
    >
      {label}
    </Link>
  );
}

export default function Header() {
  const { isLoading, user } = db.useAuth();
  const [adminMode, setAdminMode] = React.useState(false);

  React.useEffect(() => {
    setAdminMode(isAdminSession());
  }, []);

  return (
    <header className="border-b border-slate-800 bg-slate-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 text-sm font-semibold text-slate-950">
            RT
          </span>
          <div>
            <div className="text-sm font-semibold tracking-tight">RiskTrack</div>
            <p className="text-xs text-slate-400">
              Replace spreadsheet risk registers with a live dashboard.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <nav className="flex items-center gap-1">
            <NavLink href="/" label="Dashboard" />
            <NavLink href="/my-risks" label="My Risks" />
            {adminMode && <NavLink href="/admin" label="Admin" />}
            {adminMode && <NavLink href="/admin/teams" label="Teams" />}
            {adminMode && <NavLink href="/admin/members" label="Members" />}
          </nav>

          <div className="flex items-center gap-2">
            {isLoading ? (
              <span className="text-xs text-slate-400">Checking sign-in…</span>
            ) : user ? (
              <>
                <span className="hidden text-xs text-slate-300 sm:inline">
                  {user.email}
                </span>
                <button
                  onClick={() => db.auth.signOut()}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-50 hover:bg-slate-700"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400"
                >
                  Member sign in
                </Link>
                <Link
                  href="/admin/login"
                  className="rounded-lg border border-slate-700 bg-slate-900/40 px-3 py-2 text-xs font-semibold text-slate-50 hover:bg-slate-900"
                >
                  Admin sign in
                </Link>
              </>
            )}

            {adminMode ? (
              <button
                type="button"
                onClick={() => {
                  setAdminSession(false);
                  setAdminMode(false);
                }}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/15"
              >
                Admin logout
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}

