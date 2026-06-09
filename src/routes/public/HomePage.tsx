import type { AppState } from "../../appTypes";
import { PublicHome } from "../../features/public/components/PublicPages";

export function HomePage({ state }: { state: AppState }) {
  return <PublicHome state={state} />;
}
