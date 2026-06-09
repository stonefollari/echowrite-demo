import type { AppState } from "../../appTypes";
import { AuthPage } from "../../features/public/components/PublicPages";

export function LoginPage({ state }: { state: AppState }) {
  return <AuthPage mode="login" state={state} />;
}
