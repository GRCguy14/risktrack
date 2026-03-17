"use client";

import React from "react";
import { useRouter } from "next/navigation";
import db from "@/lib/db";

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

function SecondaryButton(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={[
        "inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-slate-900/40 px-4 py-3 text-sm font-semibold text-slate-50",
        "hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { isLoading, user, error } = db.useAuth();

  const [sentEmail, setSentEmail] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string>("");

  React.useEffect(() => {
    if (!isLoading && user) {
      router.replace("/");
    }
  }, [isLoading, user, router]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-md">
        <Card
          title="Signing you in…"
          subtitle="We’re checking your session. This usually takes a moment."
        >
          <div className="text-sm text-slate-300">Loading…</div>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md">
        <Card
          title="Something went wrong"
          subtitle="We couldn’t load authentication. Please refresh and try again."
        >
          <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-sm text-red-200">
            {error.message}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md space-y-4">
      {!sentEmail ? (
        <Card
          title="Log in with a magic code"
          subtitle="Enter your email and we’ll send you a 6-digit verification code. We’ll create your account automatically if it’s your first time."
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitting(true);
              setFormError("");
              const nextEmail = email.trim().toLowerCase();
              setSentEmail(nextEmail);
              db.auth.sendMagicCode({ email: nextEmail }).catch((err: any) => {
                setSentEmail("");
                setFormError(err?.body?.message ?? err?.message ?? "Unknown error");
              }).finally(() => setSubmitting(false));
            }}
            className="space-y-3"
          >
            <TextInput
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
              autoComplete="email"
            />
            {formError ? (
              <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-200">
                {formError}
              </div>
            ) : null}
            <PrimaryButton type="submit" disabled={submitting || !email.trim()}>
              Send code
            </PrimaryButton>
          </form>
        </Card>
      ) : (
        <Card
          title="Enter your 6-digit code"
          subtitle={`We sent a code to ${sentEmail}. Paste it below to finish signing in.`}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitting(true);
              setFormError("");
              db.auth
                .signInWithMagicCode({ email: sentEmail, code })
                .catch((err: any) => {
                  setCode("");
                  setFormError(
                    err?.body?.message ?? err?.message ?? "Invalid code"
                  );
                })
                .finally(() => setSubmitting(false));
            }}
            className="space-y-3"
          >
            <TextInput
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value.trim())}
              required
              autoFocus
              autoComplete="one-time-code"
            />
            {formError ? (
              <div className="rounded-xl border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-200">
                {formError}
              </div>
            ) : null}
            <PrimaryButton type="submit" disabled={submitting || code.length < 4}>
              Verify & sign in
            </PrimaryButton>
          </form>

          <div className="mt-4">
            <SecondaryButton
              type="button"
              onClick={() => {
                setSentEmail("");
                setCode("");
                setFormError("");
              }}
              disabled={submitting}
            >
              Use a different email
            </SecondaryButton>
          </div>
        </Card>
      )}
    </div>
  );
}

