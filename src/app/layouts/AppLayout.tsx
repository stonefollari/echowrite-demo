import { Navigate, Outlet } from "react-router-dom";
import type { AppState, User } from "../../appTypes";
import { SignedInShell } from "../../features/app-shell/components/SignedInShell";

export function AppLayout({ user, state, isAuthLoaded }: { user: User | null; state: AppState; isAuthLoaded: boolean }) {
  if (!isAuthLoaded) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SignedInShell user={user} state={state}>
      <Outlet />
    </SignedInShell>
  );
}
