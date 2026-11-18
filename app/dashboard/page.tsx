"use client";

export const dynamic = "force-dynamic";

import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardPage() {
  return <DashboardShell initialAgentId={null} />;
}