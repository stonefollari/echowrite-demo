import { useState } from "react";
import type { AppState } from "../../../appTypes";
import { primaryButtonClass, secondaryButtonClass, tinyButtonClass } from "../../../classNames";
import { DevMetric, FeedbackLine, Surface, TextInputField, formatHistoryDate, Panel } from "../../../components/ui";

export function DeveloperPage({ state }: { state: AppState }) {
  const [keyName, setKeyName] = useState("Default API key");
  const apiDisabled = !state.planCapabilities.apiAccess;

  async function submitKey(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await state.createApiKey(keyName);
    setKeyName("Default API key");
  }

  return (
    <section className="grid gap-4 lg:grid-cols-3">
      <Panel title="Developer Mode" eyebrow="ui">
        <p className="text-sm leading-6 text-[#64748b]">Show classifier and routing diagnostics in the Rewrite and Voice pages.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            className={state.developerModeEnabled ? primaryButtonClass : secondaryButtonClass}
            type="button"
            onClick={() => state.setDeveloperModeEnabled(!state.developerModeEnabled)}
          >
            {state.developerModeEnabled ? "Developer mode on" : "Enable developer mode"}
          </button>
        </div>
      </Panel>
      <Panel title="API Keys" eyebrow={state.isDeveloperLoading ? "loading" : "developer"}>
        {apiDisabled ? (
          <p className="mb-4 echo-soft-panel p-3 text-sm leading-6 text-[#64748b]">API access is available on Pro.</p>
        ) : null}
        <p className="text-sm leading-6 text-[#64748b]">Create keys for server-to-server EchoWrite usage. Newly generated secrets are only shown once.</p>
        {state.newApiKeySecret ? (
          <div className="mt-4 rounded-[1rem] border border-[#bad7e4]/80 bg-white/38 p-3 backdrop-blur-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1e3a5f]">New key</p>
            <code className="mt-2 block break-all echo-soft-panel p-3 text-sm text-[#0f172a]">{state.newApiKeySecret}</code>
          </div>
        ) : null}
        <form className="mt-5 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row" onSubmit={(event) => void submitKey(event)}>
          <TextInputField label={<span className="sr-only">API key name</span>} className="min-w-0 flex-1" value={keyName} onChange={(event) => setKeyName(event.target.value)} />
          <button className={primaryButtonClass} type="submit" disabled={!keyName.trim() || apiDisabled}>Generate key</button>
        </form>
        <div className="mt-5 divide-y divide-[#e2e8f0]">
          {state.apiKeys.length === 0 ? (
            <p className="echo-soft-panel border-dashed p-4 text-sm text-[#64748b]">No API keys yet.</p>
          ) : state.apiKeys.map((apiKey) => (
            <div className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0" key={apiKey.id}>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{apiKey.name}</p>
                <p className="mt-1 text-xs text-[#64748b]">{apiKey.keyPrefix}... · {apiKey.revokedAt ? "Revoked" : "Active"}</p>
              </div>
              <button className={tinyButtonClass} type="button" disabled={Boolean(apiKey.revokedAt)} onClick={() => void state.revokeApiKey(apiKey.id)}>Revoke</button>
            </div>
          ))}
        </div>
        <FeedbackLine error={state.error} />
      </Panel>
      <Panel title="API Usage" eyebrow="usage">
        <div className="grid gap-3 text-sm">
          <DevMetric label="Requests this month" value={String(state.developerUsage?.requestsThisMonth ?? 0)} />
          <DevMetric label="Rewrite requests" value={String(state.developerUsage?.rewriteRequestsThisMonth ?? 0)} />
          <DevMetric label="Source chars" value={String(state.developerUsage?.sourceCharsThisMonth ?? 0)} />
          <DevMetric label="API requests left" value={String(state.developerUsage?.apiRequestsRemaining ?? 0)} />
          <DevMetric label="Last request" value={state.developerUsage?.lastRequestAt ? formatHistoryDate(state.developerUsage.lastRequestAt) : "None yet"} />
        </div>
        <p className="mt-4 text-sm leading-6 text-[#64748b]">
          API usage is limited by monthly requests and total source characters. Free accounts cannot call the API.
        </p>
      </Panel>
      <Panel title="Integration" eyebrow="docs">
        {apiDisabled ? <p className="mb-4 echo-soft-panel p-3 text-sm leading-6 text-[#64748b]">Upgrade to Pro to enable API access.</p> : null}
        <p className="text-sm leading-6 text-[#64748b]">Use the API key as a bearer token for the server-to-server rewrite endpoint. The public API intentionally exposes a smaller surface than the internal app. Full launch docs live on the public API page.</p>
        <Surface className="mt-4 p-3">
          <p className="text-sm font-semibold text-[#0f172a]">What stays here</p>
          <ul className="mt-3 grid gap-2 text-sm leading-6 text-[#64748b]">
            <li>Generate and revoke API keys.</li>
            <li>Check monthly request and source-character usage.</li>
            <li>Confirm whether the current account has API access.</li>
          </ul>
        </Surface>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className={secondaryButtonClass} type="button" onClick={() => state.navigate("/api")}>Open public API docs</button>
          <button className={secondaryButtonClass} type="button" onClick={() => void state.refreshDeveloperData()}>Refresh usage</button>
        </div>
      </Panel>
    </section>
  );
}
