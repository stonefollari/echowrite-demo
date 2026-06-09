import type { RewriteRequestPayload } from "../../appTypes";
import type { RewriteResponse, RewriteRunDetail, RewriteRunSummary } from "../../types";
import { getJson, sendJson } from "../../shared/api/http";

export function listRewriteRuns() {
  return getJson<{ runs: RewriteRunSummary[] }>("/api/rewrite/runs");
}

export function createRewrite(input: RewriteRequestPayload) {
  return sendJson<RewriteResponse | { error?: string }>("/api/rewrite", {
    method: "POST",
    body: input
  });
}

export function getRewriteRun(id: string) {
  return getJson<RewriteRunDetail | { error?: string }>(`/api/rewrite/runs/${id}`);
}

export function submitRewriteVariantFeedback(rewriteRunId: string, input: { rewriteVariantId: string; copied: true }) {
  return sendJson<{ error?: string }>(`/api/rewrite/runs/${rewriteRunId}/feedback`, {
    method: "POST",
    body: input
  });
}
