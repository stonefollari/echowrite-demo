import { getJson, sendJson } from "../../shared/api/http";
import type { AuthMode, User } from "../../appTypes";
import type { PlanCapabilities } from "../../types";

export function getCurrentUser() {
  return getJson<{ user?: User | null; planCapabilities: PlanCapabilities }>("/api/auth/me");
}

export function submitAuthRequest(mode: AuthMode, input: { email: string; password: string }) {
  return sendJson<{ user?: User; planCapabilities?: PlanCapabilities; error?: string }>(`/api/auth/${mode}`, {
    method: "POST",
    body: input
  });
}

export function logoutRequest() {
  return fetch("/api/auth/logout", {
    method: "POST",
    credentials: "include"
  });
}

export function requestPasswordReset(input: { email: string }) {
  return sendJson<{ ok?: boolean; error?: string; resetPreviewUrl?: string }>("/api/auth/password-reset/request", {
    method: "POST",
    body: input
  });
}

export function confirmPasswordReset(input: { token: string; password: string }) {
  return sendJson<{ ok?: boolean; error?: string }>("/api/auth/password-reset/confirm", {
    method: "POST",
    body: input
  });
}

export function resendEmailVerification() {
  return sendJson<{ ok?: boolean; alreadyVerified?: boolean; error?: string; verificationPreviewUrl?: string }>("/api/auth/email-verification/resend", {
    method: "POST",
    body: {}
  });
}

export function confirmEmailVerification(input: { token: string }) {
  return sendJson<{ ok?: boolean; error?: string }>("/api/auth/email-verification/confirm", {
    method: "POST",
    body: input
  });
}

export function deleteAccountRequest(input: { password: string }) {
  return sendJson<{ ok?: boolean; error?: string; code?: string }>("/api/auth/delete-account", {
    method: "POST",
    body: input
  });
}
