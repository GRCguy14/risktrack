"use client";

import React from "react";
import { id, InstaQLParams } from "@instantdb/react";
import type { AppSchema } from "../../instant.schema";
import db from "@/lib/db";

export type Role = "admin" | "member";

const profilesQuery = {
  profiles: {
    user: {},
    team: {},
  },
} satisfies InstaQLParams<AppSchema>;

export function useCurrentProfile() {
  const { isLoading: authLoading, user } = db.useAuth();
  const { isLoading, error, data } = db.useQuery(profilesQuery);

  const profile =
    user && data?.profiles
      ? data.profiles.find((p: any) => p.user?.id === user.id)
      : undefined;

  return {
    isLoading: authLoading || isLoading,
    error,
    user,
    profile,
    role: (profile?.role as Role | undefined) ?? undefined,
    team: profile?.team,
    teamId: profile?.team?.id as string | undefined,
    disabled: !!profile?.disabled,
  };
}

export function useEnsureProfile() {
  const { user } = db.useAuth();
  const { isLoading, error, data } = db.useQuery(profilesQuery);
  const createdForUserRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (!user || isLoading || error) return;
    if (!data?.profiles) return;
    if (createdForUserRef.current === user.id) return;

    const existing = data.profiles.find((p: any) => p.user?.id === user.id);
    if (existing) return;

    const isFirstUser = data.profiles.length === 0;
    const role: Role = isFirstUser ? "admin" : "member";

    const displayName = user.email ? user.email.split("@")[0] : "New user";

    createdForUserRef.current = user.id;
    const profileId = id();
    db.transact([
      db.tx.profiles[profileId]
        .update({
          displayName,
          role,
          createdAt: Date.now(),
        })
        .link({ user: user.id }),
    ]);
  }, [user, isLoading, error, data]);
}

