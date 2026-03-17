"use client";

const KEY = "risktrack_admin_session";

export function isAdminSession(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "true";
}

export function setAdminSession(enabled: boolean) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, enabled ? "true" : "false");
}

