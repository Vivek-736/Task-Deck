"use client";

export const dynamic = "force-dynamic";

import React, { use, useState, useEffect } from "react";
import Link from "next/link";
import { Bot, Loader2 } from "lucide-react";
import { AgentWorkspace } from "@/components/agent-workspace";
import { useDashboard, AgentRecord } from "@/components/dashboard-context";

export default function AgentDashboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { agentsList, user, loading } = useDashboard();

  const [directAgent, setDirectAgent] = useState<AgentRecord | null>(null);
  const [directLoading, setDirectLoading] = useState(false);
  const [attemptedDirectFetch, setAttemptedDirectFetch] = useState(false);

  // Fast synchronous lookup from memory
  const agentFromList = agentsList.find((a) => a.id === id);
  const activeAgent = agentFromList || directAgent;

  // Fallback direct fetch ONLY if not found in list and global loading is complete
  useEffect(() => {
    if (agentFromList || loading || attemptedDirectFetch) return;

    let isMounted = true;
    async function fetchDirectAgent() {
      setDirectLoading(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("taskdeck_token")
            : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/agents/${id}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (isMounted && data.agent) {
            setDirectAgent(data.agent);
          }
        }
      } catch (err) {
        console.error("Direct agent fetch failed:", err);
      } finally {
        if (isMounted) {
          setDirectLoading(false);
          setAttemptedDirectFetch(true);
        }
      }
    }

    fetchDirectAgent();

    return () => {
      isMounted = false;
    };
  }, [id, agentFromList, loading, attemptedDirectFetch]);

  if (activeAgent) {
    return (
      <div className="h-full w-full flex-1 overflow-hidden">
        <AgentWorkspace
          agent={activeAgent}
          user={user || { name: "User", email: "user@example.com", image: null }}
        />
      </div>
    );
  }

  if (loading || directLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <p className="text-xs text-muted-foreground">Loading agent details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Bot className="h-6 w-6" />
      </div>
      <h3 className="text-base font-bold text-foreground">Agent Not Found</h3>
      <p className="text-xs text-muted-foreground max-w-sm">
        The agent you requested could not be found or may have been deleted.
      </p>
      <Link
        href="/dashboard"
        className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}