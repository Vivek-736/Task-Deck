"use client";

export const dynamic = "force-dynamic";

import { DashboardProvider } from "@/components/dashboard-context";
import { DashboardLayoutShell } from "@/components/dashboard-layout-shell";

export default function DashboardRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardProvider>
      <DashboardLayoutShell>{children}</DashboardLayoutShell>
    </DashboardProvider>
  );
}