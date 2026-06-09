import type { AppState } from "../../appTypes";
import { EchoRewriteDashboard } from "../../features/dashboard/components/EchoRewriteDashboard";

export function DashboardPage({ state }: { state: AppState }) {
  return <EchoRewriteDashboard state={state} />;
}
