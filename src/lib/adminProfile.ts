"use client";

import React from "react";
import { id as makeId } from "@instantdb/react";
import db from "@/lib/db";
import { isAdminSession } from "@/lib/adminSession";

const KEY = "risktrack_admin_profile_id";

export function useAdminProfileId(): string | undefined {
  const [adminProfileId, setAdminProfileId] = React.useState<string | undefined>(
    undefined
  );

  React.useEffect(() => {
    if (!isAdminSession()) return;
    if (typeof window === "undefined") return;

    let pid = window.localStorage.getItem(KEY) || "";
    if (!pid) {
      pid = makeId();
      window.localStorage.setItem(KEY, pid);
    }

    setAdminProfileId(pid);

    db.transact(
      db.tx.profiles[pid].update(
        {
          displayName: "Admin",
          role: "admin",
          createdAt: Date.now(),
        },
        { upsert: true }
      )
    );
  }, []);

  return adminProfileId;
}

