import type { AppState } from "../../appTypes";
import { SettingsPage as SettingsPageContent } from "../../features/settings/components/SettingsPage";

export function SettingsPage({ state }: { state: AppState }) {
  return <SettingsPageContent state={state} />;
}
