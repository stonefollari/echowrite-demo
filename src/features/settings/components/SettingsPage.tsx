import { aiStrictnesses, providers } from "../../../appConstants";
import type { AppState } from "../../../appTypes";
import { Button, Panel, Select, Surface } from "../../../components/ui";

export function SettingsPage({ state }: { state: AppState }) {
  return (
    <section className="grid gap-4">
      <Panel title="Settings" eyebrow="preferences">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select label="Default provider" value={state.provider} options={providers} onChange={state.setProvider} />
          <Select label="Default strictness" value={state.aiStrictness} options={aiStrictnesses} onChange={state.setAiStrictness} />
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <PreferenceRow label="Developer mode" description="Show classifier and routing diagnostics in Rewrite and Voice." value={state.developerModeEnabled ? "On" : "Off"} />
          <PreferenceRow label="Rewrite history" description="Keep completed rewrites available in the dashboard history." value="On" />
          <PreferenceRow label="Email updates" description="Receive product updates and account notices." value="Off" />
          <PreferenceRow label="Compact dashboard" description="Use denser spacing for long rewrite sessions." value="Off" />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button kind="primaryNoMargin" type="button">Save settings</Button>
          <Button type="button">Reset</Button>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Privacy" eyebrow="data">
          <div className="grid gap-3">
            <Surface className="p-4">
              <p className="text-sm font-semibold text-[#0f172a]">Data export</p>
              <p className="mt-1 text-sm leading-6 text-[#64748b]">Download account, rewrite, voice, and API usage data.</p>
              <Button className="mt-4" type="button">Export data</Button>
            </Surface>
            <Surface className="p-4">
              <p className="text-sm font-semibold text-[#0f172a]">Retention</p>
              <p className="mt-1 text-sm leading-6 text-[#64748b]">Control how long rewrite history and training samples are retained.</p>
              <Button className="mt-4" type="button">Manage retention</Button>
            </Surface>
          </div>
        </Panel>

        <Panel title="Notifications" eyebrow="email">
          <div className="grid gap-3">
            <PreferenceRow label="Rewrite completion" description="Send an email when a long rewrite completes." value="Off" />
            <PreferenceRow label="API quota alerts" description="Notify me when API usage passes 80% of the monthly limit." value="On" />
            <PreferenceRow label="Billing notices" description="Required plan, invoice, and payment notifications." value="On" />
          </div>
        </Panel>
      </div>
    </section>
  );
}

function PreferenceRow({ label, description, value }: { label: string; description: string; value: "On" | "Off" }) {
  return (
    <div className="echo-soft-panel flex items-start justify-between gap-4 p-4">
      <div>
        <p className="text-sm font-semibold text-[#0f172a]">{label}</p>
        <p className="mt-1 text-sm leading-6 text-[#64748b]">{description}</p>
      </div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${value === "On" ? "bg-[#173447] text-white" : "echo-chip"}`}>
        {value}
      </span>
    </div>
  );
}
