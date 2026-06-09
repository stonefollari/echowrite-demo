import { getJson, sendJson } from "../../shared/api/http";
import type { BillingSummary } from "../../types";

export function getBillingSummary() {
  return getJson<{ summary?: BillingSummary; error?: string }>("/api/billing/summary");
}

export function createCheckoutSession() {
  return sendJson<{ url?: string; error?: string }>("/api/billing/checkout", {
    method: "POST",
    body: {}
  });
}

export function createBillingPortalSession() {
  return sendJson<{ url?: string; error?: string }>("/api/billing/portal", {
    method: "POST",
    body: {}
  });
}
