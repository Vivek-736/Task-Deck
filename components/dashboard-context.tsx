"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { AvatarId } from "@/components/agent-avatar";

export interface UserProfile {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  provider?: string;
  createdAt?: string;
}

export interface DashboardRecord {
  id: string;
  name: string;
  color: string;
  icon: string;
  template: string;
  createdAt?: string;
}

export interface AgentRecord {
  id: string;
  name: string;
  avatar?: string | null;
  color?: string | null;
  model?: string;
  provider?: string;
  systemPrompt?: string | null;
  status?: string;
  createdAt?: string;
}

interface DashboardContextType {
  user: UserProfile | null;
  dashboardsList: DashboardRecord[];
  activeDashboard: DashboardRecord | null;
  setActiveDashboard: (d: DashboardRecord) => void;
  agentsList: AgentRecord[];
  setAgentsList: React.Dispatch<React.SetStateAction<AgentRecord[]>>;
  loading: boolean;
  isCollapsed: boolean;
  setIsCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  showCreateAgentModal: boolean;
  setShowCreateAgentModal: React.Dispatch<React.SetStateAction<boolean>>;
  handleSignOut: () => Promise<void>;
  createAgent: (data: {
    name: string;
    avatar: AvatarId;
    color: string;
    model: string;
    systemPrompt?: string | null;
  }) => Promise<AgentRecord>;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [dashboardsList, setDashboardsList] = useState<DashboardRecord[]>([]);
  const [activeDashboard, setActiveDashboard] = useState<DashboardRecord | null>(null);
  const [agentsList, setAgentsList] = useState<AgentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showCreateAgentModal, setShowCreateAgentModal] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialData() {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("taskdeck_token")
            : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        // 1. Validate session
        const sessionRes = await fetch("/api/auth/session", { headers });
        const sessionData = await sessionRes.json();

        if (!sessionData.authenticated || !sessionData.user) {
          router.replace("/sign-in");
          return;
        }

        if (!isMounted) return;
        setUser(sessionData.user);

        // 2. Fetch dashboards & agents in parallel
        const [dashRes, agentRes] = await Promise.all([
          fetch("/api/dashboards", { headers }),
          fetch("/api/agents", { headers }),
        ]);

        if (dashRes.ok) {
          const dashData = await dashRes.json();
          const list: DashboardRecord[] = dashData.dashboards || [];

          if (list.length === 0) {
            router.replace("/create-dashboard");
            return;
          }

          if (isMounted) {
            setDashboardsList(list);
            setActiveDashboard(list[0]);
          }
        }

        if (agentRes.ok) {
          const agentData = await agentRes.json();
          if (isMounted) {
            setAgentsList(agentData.agents || []);
          }
        }
      } catch (err) {
        console.error("DashboardProvider initialization error:", err);
        router.replace("/sign-in");
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/session", { method: "POST" });
    } catch (_) {}
    localStorage.removeItem("taskdeck_token");
    router.push("/sign-in");
  };

  const createAgent = async (payload: {
    name: string;
    avatar: AvatarId;
    color: string;
    model: string;
    systemPrompt?: string | null;
  }) => {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("taskdeck_token")
        : null;
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch("/api/agents", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to create agent");
    }

    // Immediately update agents list in memory
    setAgentsList((prev) => [data.agent, ...prev]);
    return data.agent as AgentRecord;
  };

  return (
    <DashboardContext.Provider
      value={{
        user,
        dashboardsList,
        activeDashboard,
        setActiveDashboard,
        agentsList,
        setAgentsList,
        loading,
        isCollapsed,
        setIsCollapsed,
        showCreateAgentModal,
        setShowCreateAgentModal,
        handleSignOut,
        createAgent,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
}