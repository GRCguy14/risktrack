"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { isAdminSession } from "@/lib/adminSession";

export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ok, setOk] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const allowed = isAdminSession();
    setOk(allowed);
    if (!allowed) router.replace("/admin/login");
  }, [router]);

  if (ok === null) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 text-sm text-slate-300">
        Loading…
      </div>
    );
  }

  if (!ok) return null;
  return <>{children}</>;
}

