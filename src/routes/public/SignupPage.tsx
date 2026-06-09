import type { AppState } from "../../appTypes";
import { AuthPage } from "../../features/public/components/PublicPages";

export function SignupPage({ state }: { state: AppState }) {
  return <AuthPage mode="signup" state={state} />;
}
