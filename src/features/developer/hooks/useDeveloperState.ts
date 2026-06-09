import { useCallback, useEffect, useState } from "react";
import type { ApiKeySummary, DeveloperUsage } from "../../../types";
import { getMockApiKeys, getMockDeveloperUsage } from "../../../dev/mockAppState";
import { isPortfolioDemo } from "../../../lib/demoEnv";
import { createApiKeyRequest, getDeveloperUsage, listApiKeys, revokeApiKeyRequest } from "../api";

export function useDeveloperState(input: {
  userId: string | null;
  apiAccessEnabled: boolean;
  path: string;
  setError: (value: string | null) => void;
  showToast: (message: string) => void;
}) {
  const [apiKeys, setApiKeys] = useState<ApiKeySummary[]>([]);
  const [developerUsage, setDeveloperUsage] = useState<DeveloperUsage | null>(null);
  const [newApiKeySecret, setNewApiKeySecret] = useState<string | null>(null);
  const [isDeveloperLoading, setIsDeveloperLoading] = useState(false);

  const refreshDeveloperData = useCallback(async () => {
    if (isPortfolioDemo) {
      setApiKeys(getMockApiKeys("dev-pro"));
      setDeveloperUsage(getMockDeveloperUsage("dev-pro"));
      setIsDeveloperLoading(false);
      return;
    }

    if (!input.userId || !input.apiAccessEnabled) return;
    setIsDeveloperLoading(true);
    try {
      const [keysResponse, usageResponse] = await Promise.all([listApiKeys(), getDeveloperUsage()]);

      if (keysResponse.response.ok) {
        setApiKeys(keysResponse.body.apiKeys);
      }

      if (usageResponse.response.ok) {
        setDeveloperUsage(usageResponse.body.usage);
      }
    } finally {
      setIsDeveloperLoading(false);
    }
  }, [input.apiAccessEnabled, input.userId]);

  useEffect(() => {
    if (input.userId && input.apiAccessEnabled && input.path === "/dev") {
      void refreshDeveloperData();
    }
  }, [input.apiAccessEnabled, input.path, input.userId, refreshDeveloperData]);

  const resetDeveloperState = useCallback(() => {
    setApiKeys([]);
    setDeveloperUsage(null);
    setNewApiKeySecret(null);
  }, []);

  async function createApiKey(name: string) {
    const trimmedName = name.trim();
    if (!trimmedName) return;

    input.setError(null);
    if (isPortfolioDemo) {
      const mockKey: ApiKeySummary = {
        id: `key-${Date.now()}`,
        name: trimmedName,
        keyPrefix: "ew_live_DEMO",
        lastUsedAt: null,
        revokedAt: null,
        createdAt: new Date().toISOString()
      };
      setApiKeys((current) => [mockKey, ...current]);
      setNewApiKeySecret("ew_live_sk_mock_portfolio_demo_secret");
      input.showToast("Mock API key generated");
      return;
    }

    try {
      if (!input.apiAccessEnabled) {
        throw new Error("API access is not available on the current plan.");
      }
      const { response, body } = await createApiKeyRequest({ name: trimmedName });
      if (!response.ok || !body.apiKey || !body.secret) throw new Error(body.error ?? "Could not create API key");
      setApiKeys((current) => [body.apiKey as ApiKeySummary, ...current]);
      setNewApiKeySecret(body.secret);
      input.showToast("API key generated");
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not create API key");
    }
  }

  async function revokeApiKey(id: string) {
    input.setError(null);
    if (isPortfolioDemo) {
      setApiKeys((current) => current.map((key) => key.id === id ? { ...key, revokedAt: new Date().toISOString() } : key));
      input.showToast("Mock API key revoked");
      return;
    }

    try {
      if (!input.apiAccessEnabled) {
        throw new Error("API access is not available on the current plan.");
      }
      const { response, body } = await revokeApiKeyRequest(id);
      if (!response.ok || !body.apiKey) throw new Error(body.error ?? "Could not revoke API key");
      setApiKeys((current) => current.map((key) => key.id === id ? (body.apiKey as ApiKeySummary) : key));
      input.showToast("API key revoked");
    } catch (caught) {
      input.setError(caught instanceof Error ? caught.message : "Could not revoke API key");
    }
  }

  return {
    apiKeys,
    developerUsage,
    newApiKeySecret,
    isDeveloperLoading,
    refreshDeveloperData,
    createApiKey,
    revokeApiKey,
    resetDeveloperState
  };
}
