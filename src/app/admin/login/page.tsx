"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { isAdminSession, setAdminSession } from "@/lib/adminSession";

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-slate-950/40">
      <h1 className="text-xl font-semibold tracking-tight text-slate-50">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-300">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "w-full rounded-xl border border-slate-700 bg-slate-950/40 px-4 py-3 text-sm text-slate-50",
        "placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

function PrimaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={[
        "inline-flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950",
        "hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (isAdminSession()) router.replace("/admin");
  }, [router]);

  return (
    <div className="mx-auto max-w-md">
      <Card
        title="Admin login"
        subtitle="Sign in as an administrator to manage teams, risks, and members."
      >
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            if (username.trim() !== "admin") {
              setError("Invalid username.");
              return;
            }
            if (password !== "T0rn@d0W@rn1ng") {
              setError("Invalid password.");
              return;
            }
            setAdminSession(true);
            router.replace("/admin");
          }}
        >
          <TextInput
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Username"
            autoComplete="username"
          />
          <TextInput
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            autoComplete="current-password"
          />
          {error ? (
            <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-200">
              {error}
            </div>
          ) : null}
          <PrimaryButton type="submit">Sign in</PrimaryButton>
          <button
            type="button"
            onClick={() => setAdminSession(false)}
            className="w-full rounded-xl border border-slate-700 bg-slate-900/40 px-4 py-3 text-sm font-semibold text-slate-50 hover:bg-slate-900"
          >
            Clear admin session
          </button>
        </form>
      </Card>
    </div>
  );
}

