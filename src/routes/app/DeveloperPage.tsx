import type { AppState } from "../../appTypes";
import { DeveloperPage as DeveloperPageContent } from "../../features/developer/components/DeveloperPage";

export function DeveloperPage({ state }: { state: AppState }) {
  return <DeveloperPageContent state={state} />;
}
