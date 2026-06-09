import type { User } from "../../appTypes";
import { AccountPage as AccountPageContent } from "../../features/account/components/AccountPage";

export function AccountPage({ user }: { user: User }) {
  return <AccountPageContent user={user} />;
}
