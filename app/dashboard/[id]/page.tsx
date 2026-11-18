"use client";

export const dynamic = "force-dynamic";

import { use } from "react";
import { DashboardShell } from "@/components/dashboard-shell";

export default function AgentDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <DashboardShell initialAgentId={id} />;
}