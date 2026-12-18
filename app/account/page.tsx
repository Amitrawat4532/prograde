import type { Metadata } from "next";
import { AccountView } from "@/components/account/AccountView";

export const metadata: Metadata = {
  title: "Your account",
  description: "Your cinematicman LUT downloads, courses and purchase history.",
  robots: { index: false, follow: false },
};

/** Static shell — everything account-specific loads in the browser from Supabase. */
export default function AccountPage() {
  return <AccountView />;
}
