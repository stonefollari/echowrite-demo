import type { AppState, PublicInfoPageName } from "../../appTypes";
import { PublicInfoPage as PublicInfoPageContent } from "../../features/public/components/PublicPages";

export function PublicInfoPage({ state, page }: { state: AppState; page: PublicInfoPageName }) {
  return <PublicInfoPageContent state={state} page={page} />;
}
