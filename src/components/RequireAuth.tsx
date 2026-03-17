"use client";

import React from "react";
import { useRouter } from "next/navigation";
import db from "@/lib/db";
import { useCurrentProfile, useEnsureProfile } from "@/lib/profile";
import { isAdminSession } from "@/lib/adminSession";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isLoading, user, error } = db.useAuth();
  useEnsureProfile();
  const { isLoading: profileLoading, profile } = useCurrentProfile();
  const [adminMode, setAdminMode] = React.useState(false);

  React.useEffect(() => {
    setAdminMode(isAdminSession());
  }, []);

  React.useEffect(() => {
    if (!isLoading && !user && !adminMode) {
      router.replace("/login");
    }
  }, [isLoading, user, router, adminMode]);

  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        Loading…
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

  if (!user && !adminMode) return null;
  if (adminMode && !user) return <>{children}</>;
  if (profileLoading) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        Loading your account…
      </div>
    );
  }

  if (profile?.disabled) {
    return (
      <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-6 text-sm text-amber-200">
        Your account has been disabled by an administrator.
        <div className="mt-4">
          <button
            onClick={() => db.auth.signOut()}
            className="rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-slate-50 hover:bg-slate-700"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

