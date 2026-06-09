import type { ApiKeySummary, DeveloperUsage } from "../../types";
import { getJson, sendJson } from "../../shared/api/http";

export function listApiKeys() {
  return getJson<{ apiKeys: ApiKeySummary[] }>("/api/developer/api-keys");
}

export function getDeveloperUsage() {
  return getJson<{ usage: DeveloperUsage }>("/api/developer/usage");
}

export function createApiKeyRequest(input: { name: string }) {
  return sendJson<{ apiKey?: ApiKeySummary; secret?: string; error?: string }>("/api/developer/api-keys", {
    method: "POST",
    body: input
  });
}

export function revokeApiKeyRequest(id: string) {
  return getJson<{ apiKey?: ApiKeySummary; error?: string }>(`/api/developer/api-keys/${id}`, {
    method: "DELETE"
  });
}
