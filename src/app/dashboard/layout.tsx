import type { ReactNode } from "react";
import { InactivityGuard } from "../../components/auth/inactivity-guard";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <InactivityGuard />
      {children}
    </>
  );
}