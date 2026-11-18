"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentAvatar, AvatarId } from "@/components/agent-avatar";
import { AgentWorkspace } from "@/components/agent-workspace";
import {
  LayoutGrid,
  Home,
  Plus,
  Search,
  Bell,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Check,
  LogOut,
  Bot,
  User as UserIcon,
  UserRound,
  Layers,
  BarChart3,
  PieChart,
  TrendingUp,
  Megaphone,
  Briefcase,
  Code2,
  Loader2,
  X,
  Palette,
  FileText,
  ImageIcon,
} from "lucide-react";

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
  createdAt: string;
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
}

const AVATAR_OPTIONS: { id: AvatarId; label: string }[] = [
  { id: "robot", label: "Robot" },
  { id: "sparkles", label: "Sparkles" },
  { id: "headset", label: "Assistant" },
  { id: "cloud", label: "Cloud Bot" },
  { id: "cat", label: "Cat Bot" },
];

const COLOR_OPTIONS = [
  { id: "blue", hex: "#2563EB", label: "Royal Blue" },
  { id: "purple", hex: "#A855F7", label: "Lavender" },
  { id: "teal", hex: "#2DD4BF", label: "Mint" },
  { id: "sky", hex: "#60A5FA", label: "Sky Blue" },
  { id: "orange", hex: "#FB923C", label: "Peach" },
  { id: "pink", hex: "#F472B6", label: "Pink" },
];

const MODEL_OPTIONS = [
  { id: "Kimi", name: "Kimi", desc: "Moonshot Kimi AI" },
  { id: "Claude 3.7 Sonnet", name: "Claude 3.7 Sonnet", desc: "Anthropic BYOK" },
  { id: "Claude 3.5 Sonnet", name: "Claude 3.5 Sonnet", desc: "Anthropic BYOK" },
  { id: "ChatGPT (GPT-4o)", name: "ChatGPT (GPT-4o)", desc: "OpenAI BYOK" },
  { id: "Codex", name: "Codex", desc: "OpenAI Codex" },
  { id: "Cursor AI", name: "Cursor AI", desc: "Cursor Subscription" },
  { id: "Ollama / Local", name: "Ollama / Local", desc: "Self-hosted Local LLM" },
  { id: "Platform Default", name: "Platform Default", desc: "Built-in AI Assistant" },
];

interface DashboardShellProps {
  initialAgentId?: string | null;
}

export function DashboardShell({ initialAgentId = null }: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();

  // Authentication & Data state
  const [user, setUser] = useState<UserProfile | null>(null);
  const [dashboardsList, setDashboardsList] = useState<DashboardRecord[]>([]);
  const [activeDashboard, setActiveDashboard] = useState<DashboardRecord | null>(null);
  const [agentsList, setAgentsList] = useState<AgentRecord[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(initialAgentId);
  const [singleAgentData, setSingleAgentData] = useState<AgentRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingAgent, setLoadingAgent] = useState(false);

  // Layout & UI interactive states
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateAgentModal, setShowCreateAgentModal] = useState(false);

  // Agent Creation Dialog state
  const [agentName, setAgentName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarId>("robot");
  const [selectedColor, setSelectedColor] = useState("#2563EB");
  const [selectedModel, setSelectedModel] = useState("Kimi");
  const [instructions, setInstructions] = useState("");
  const [creatingAgent, setCreatingAgent] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Update selectedAgentId if initialAgentId prop changes
  useEffect(() => {
    setSelectedAgentId(initialAgentId);
  }, [initialAgentId]);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch session, dashboards, and database agents
  useEffect(() => {
    async function loadData() {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        // 1. Validate session
        const sessionRes = await fetch("/api/auth/session", { headers });
        const sessionData = await sessionRes.json();

        if (sessionData.authenticated && sessionData.user) {
          setUser(sessionData.user);

          // 2. Fetch dashboards
          const dashRes = await fetch("/api/dashboards", { headers });
          if (dashRes.ok) {
            const dashData = await dashRes.json();
            const list: DashboardRecord[] = dashData.dashboards || [];

            // If user has NO dashboards, route to /create-dashboard
            if (list.length === 0) {
              router.replace("/create-dashboard");
              return;
            }

            setDashboardsList(list);
            setActiveDashboard(list[0]);
          }

          // 3. Fetch user's real saved agents from the database (no mockup agents)
          const agentRes = await fetch("/api/agents", { headers });
          if (agentRes.ok) {
            const agentData = await agentRes.json();
            setAgentsList(agentData.agents || []);
          }
        } else {
          router.replace("/sign-in");
          return;
        }
      } catch (err) {
        console.error("Dashboard initialization error:", err);
        router.replace("/sign-in");
        return;
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [router]);

  // Load specific agent from database if an agent ID is selected
  useEffect(() => {
    if (!selectedAgentId) {
      setSingleAgentData(null);
      return;
    }

    // First check if already in loaded agentsList
    const foundInList = agentsList.find((a) => a.id === selectedAgentId);
    if (foundInList) {
      setSingleAgentData(foundInList);
      return;
    }

    // Otherwise fetch directly from /api/agents/[id]
    async function fetchAgentById() {
      setLoadingAgent(true);
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/agents/${selectedAgentId}`, { headers });
        if (res.ok) {
          const data = await res.json();
          if (data.agent) {
            setSingleAgentData(data.agent);
          }
        }
      } catch (err) {
        console.error("Failed to fetch agent by ID:", err);
      } finally {
        setLoadingAgent(false);
      }
    }

    fetchAgentById();
  }, [selectedAgentId, agentsList]);

  // Handle Sign Out
  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/session", { method: "POST" });
    } catch (_) {}
    localStorage.removeItem("taskdeck_token");
    router.push("/sign-in");
  };

  // Handle Create AI Agent Submission
  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentName.trim()) {
      setCreateError("Please enter an agent name");
      return;
    }

    setCreatingAgent(true);
    setCreateError(null);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/agents", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: agentName.trim(),
          avatar: selectedAvatar,
          color: selectedColor,
          model: selectedModel,
          systemPrompt: instructions.trim() || null,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create agent");
      }

      // Immediately prepend newly created agent to sidebar agents list
      setAgentsList((prev) => [data.agent, ...prev]);

      // Reset form fields and close modal
      setAgentName("");
      setSelectedAvatar("robot");
      setSelectedColor("#2563EB");
      setSelectedModel("Kimi");
      setInstructions("");
      setShowCreateAgentModal(false);

      // Navigate to the newly created agent's dedicated /id page!
      router.push(`/dashboard/${data.agent.id}`);
    } catch (err: any) {
      console.error("Agent creation failed:", err);
      setCreateError(err.message || "Failed to create agent");
    } finally {
      setCreatingAgent(false);
    }
  };

  // Active agent object: from singleAgentData or matching item in agentsList
  const activeAgent =
    singleAgentData ||
    agentsList.find((a) => a.id === selectedAgentId) ||
    null;

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-xs font-semibold text-muted-foreground">
            Loading your TaskDeck workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* ======================================================== */}
      {/* 1. LEFT COLLAPSIBLE SIDEBAR                              */}
      {/* ======================================================== */}
      <aside
        className={`relative flex flex-col border-r border-border bg-card transition-all duration-300 ease-in-out ${
          isCollapsed ? "w-16" : "w-64"
        }`}
      >
        {/* Top App Branding */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          <Link
            href="/dashboard"
            onClick={() => setSelectedAgentId(null)}
            className="flex items-center gap-2.5 overflow-hidden"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 shadow-md shadow-blue-500/20">
              <Layers className="h-5 w-5 text-white" />
            </div>
            {!isCollapsed && (
              <span className="text-base font-bold tracking-tight text-foreground">
                TaskDeck
              </span>
            )}
          </Link>
        </div>

        {/* Dashboard Dropdown Selector */}
        <div className="border-b border-border p-3">
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-border bg-background p-2 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:bg-muted ${
                isCollapsed ? "px-2" : "px-3"
              }`}
              title={activeDashboard ? activeDashboard.name : "Select Dashboard"}
            >
              <div className="flex items-center gap-2 truncate">
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white text-[10px]"
                  style={{ backgroundColor: activeDashboard?.color || "#2563EB" }}
                >
                  <LayoutGrid className="h-3 w-3" />
                </div>
                {!isCollapsed && (
                  <span className="truncate">
                    {activeDashboard ? activeDashboard.name : "Default Dashboard"}
                  </span>
                )}
              </div>
              {!isCollapsed && <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />}
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && !isCollapsed && (
              <div className="absolute top-full left-0 z-50 mt-1.5 w-full rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-xl">
                <div className="max-h-48 overflow-y-auto">
                  {dashboardsList.map((dash) => (
                    <button
                      key={dash.id}
                      onClick={() => {
                        setActiveDashboard(dash);
                        setIsDropdownOpen(false);
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-foreground hover:bg-muted transition-colors"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <div
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: dash.color }}
                        />
                        <span className="truncate font-medium">{dash.name}</span>
                      </div>
                      {activeDashboard?.id === dash.id && (
                        <Check className="h-3.5 w-3.5 text-blue-600" />
                      )}
                    </button>
                  ))}
                </div>

                <div className="my-1 border-t border-border" />

                <Link
                  href="/create-dashboard?new=true"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create New Dashboard</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Navigation & Action Options */}
        <div className="space-y-1.5 px-3 pt-2">
          {/* Dashboard Navigation Option */}
          <Link
            href="/dashboard"
            onClick={() => setSelectedAgentId(null)}
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
              isCollapsed ? "justify-center px-0" : ""
            } ${
              selectedAgentId === null
                ? "bg-blue-50 text-blue-600 shadow-xs dark:bg-blue-950/60 dark:text-blue-300 font-bold"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
            title="Dashboard"
          >
            <Home className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
            {!isCollapsed && <span>Dashboard</span>}
          </Link>

          {/* + Create AI Agent Bot Button */}
          <button
            onClick={() => setShowCreateAgentModal(true)}
            className={`flex w-full cursor-pointer items-center gap-2 rounded-xl border border-blue-200/90 bg-blue-50/40 py-2 text-xs font-semibold text-blue-700 transition-all hover:border-blue-400 hover:bg-blue-50 hover:shadow-xs active:scale-[0.99] dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-300 ${
              isCollapsed ? "justify-center px-0" : "px-3"
            }`}
            title="Create AI Agent Bot"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            {!isCollapsed && <span className="truncate">Create AI Agent</span>}
          </button>
        </div>

        {/* AI Agents List Section (Rendered from Database ONLY) */}
        <div className="mt-5 flex-1 overflow-y-auto px-3">
          {!isCollapsed && (
            <div className="flex items-center justify-between px-1 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              <span>AI Agents</span>
              <span className="text-[10px] font-mono font-medium text-muted-foreground/80">
                {agentsList.length}
              </span>
            </div>
          )}

          <div className="mt-2 space-y-1">
            {agentsList.length > 0 ? (
              agentsList.map((agent) => {
                const isSelected = selectedAgentId === agent.id;
                return (
                  <Link
                    key={agent.id}
                    href={`/dashboard/${agent.id}`}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`group flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs transition-colors ${
                      isCollapsed ? "justify-center px-0" : ""
                    } ${
                      isSelected
                        ? "bg-blue-50 text-blue-600 font-semibold shadow-xs dark:bg-blue-950/60 dark:text-blue-300"
                        : "hover:bg-muted text-foreground"
                    }`}
                    title={`${agent.name} (${agent.model || "AI Agent"})`}
                  >
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                      style={{
                        backgroundColor: `${agent.color || "#2563EB"}18`,
                      }}
                    >
                      <AgentAvatar
                        avatar={agent.avatar || "robot"}
                        color={agent.color || "#2563EB"}
                        className="h-4 w-4"
                      />
                    </div>
                    {!isCollapsed && (
                      <span className="truncate font-medium group-hover:text-blue-600 text-left">
                        {agent.name}
                      </span>
                    )}
                  </Link>
                );
              })
            ) : (
              /* Nicely Designed Empty State for AI Agents */
              <div
                className={`flex flex-col items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 p-4 text-center ${
                  isCollapsed ? "p-2" : "p-4"
                }`}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Bot className="h-4 w-4" />
                </div>
                {!isCollapsed && (
                  <>
                    <p className="mt-2 text-xs font-semibold text-foreground">No agents yet</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground leading-snug">
                      Build your first agent bot to automate workflows.
                    </p>
                    <button
                      onClick={() => setShowCreateAgentModal(true)}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add an Agent</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section: Settings & User Avatar */}
        <div className="border-t border-border p-3 space-y-1">
          {/* Settings option */}
          <Link
            href="#settings"
            className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors ${
              isCollapsed ? "justify-center px-0" : ""
            }`}
            title="Settings"
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </Link>

          {/* User Profile Footer */}
          <div className="relative pt-1" ref={userMenuRef}>
            <div
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl p-1.5 hover:bg-muted transition-colors ${
                isCollapsed ? "justify-center" : ""
              }`}
              title={user.name || user.email}
            >
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User Avatar"}
                  width={28}
                  height={28}
                  unoptimized
                  className="h-7 w-7 shrink-0 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white uppercase shadow-xs">
                  {user.name?.[0] || user.email[0]}
                </div>
              )}
              {!isCollapsed && (
                <div className="truncate text-left">
                  <p className="text-xs font-semibold text-foreground truncate leading-tight">
                    {user.name || user.email.split("@")[0]}
                  </p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {user.email}
                  </p>
                </div>
              )}
            </div>

            {/* User Dropdown Menu */}
            {isUserMenuOpen && (
              <div className="absolute bottom-full left-2 z-50 mb-2 w-56 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl">
                <div className="px-2 py-1.5 border-b border-border mb-1">
                  <p className="text-xs font-bold text-foreground">{user.name || "User"}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                </div>
                <button
                  onClick={handleSignOut}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10 transition-colors font-medium"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 2. RIGHT SIDE: HEADER & MAIN WORKSPACE                   */}
      {/* ======================================================== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Right Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card/60 px-4 sm:px-6 backdrop-blur-md">
          {/* Left: Collapse Button & View Title / Selected Agent */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </button>
            {selectedAgentId && activeAgent ? (
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-xl border shadow-2xs"
                  style={{
                    borderColor: `${activeAgent.color || "#2563EB"}40`,
                    backgroundColor: `${activeAgent.color || "#2563EB"}15`,
                  }}
                >
                  <AgentAvatar
                    avatar={activeAgent.avatar || "robot"}
                    color={activeAgent.color || "#2563EB"}
                    className="h-4.5 w-4.5"
                  />
                </div>
                <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  {activeAgent.name}
                </h1>
              </div>
            ) : (
              <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                Dashboard
              </h1>
            )}
          </div>

          {/* Right Header Controls: Search, ThemeToggle, Notification, Avatar */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Search Input Bar */}
            <div className="relative hidden sm:block w-48 lg:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-full rounded-full border border-border bg-background py-1.5 pl-8 pr-3 text-xs text-foreground outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {/* Theme Toggle Button */}
            <ThemeToggle />

            {/* Notification Bell Icon */}
            <button
              className="relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Notifications"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-blue-600 ring-2 ring-background" />
            </button>

            {/* User Avatar in Header */}
            <div className="flex items-center">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User Avatar"}
                  width={30}
                  height={30}
                  unoptimized
                  className="h-8 w-8 rounded-full object-cover border border-border shadow-xs"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white shadow-xs">
                  {user.name?.[0] || user.email[0]}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ======================================================== */}
        {/* 3. MAIN DASHBOARD CONTENT AREA / AGENT WORKSPACE         */}
        {/* ======================================================== */}
        <main
          className={`flex-1 ${
            selectedAgentId && activeAgent
              ? "overflow-hidden p-3 sm:p-5 lg:p-6"
              : "overflow-y-auto p-4 sm:p-6 lg:p-8"
          }`}
        >
          {loadingAgent ? (
            <div className="flex h-full w-full items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
                <p className="text-xs text-muted-foreground">Loading agent details...</p>
              </div>
            </div>
          ) : selectedAgentId && activeAgent ? (
            <AgentWorkspace
              agent={activeAgent}
              user={user || { name: "User", email: "user@example.com", image: null }}
            />
          ) : selectedAgentId && !activeAgent ? (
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
                onClick={() => setSelectedAgentId(null)}
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
              >
                Back to Dashboard
              </Link>
            </div>
          ) : (
            /* Blueprint Canvas Container with Dotted/Subtle Border matching Wireframe */
            <div className="relative flex min-h-[calc(100vh-8rem)] w-full items-center justify-center rounded-2xl border-2 border-dashed border-border/80 bg-muted/10 p-6 transition-colors dark:bg-muted/5">
              {/* Visual Empty State Content */}
              <div className="flex max-w-md flex-col items-center text-center">
                {/* Clean Modern Window Illustration matching wireframe */}
                <div className="relative mb-6 w-56 sm:w-64">
                  {/* Outer Window Frame */}
                  <div className="overflow-hidden rounded-2xl border-2 border-blue-200/80 bg-card p-3 shadow-xl shadow-blue-500/5 dark:border-blue-900/50">
                    {/* Traffic Light Dots */}
                    <div className="mb-2.5 flex items-center gap-1.5 border-b border-border/60 pb-2">
                      <div className="h-2 w-2 rounded-full bg-blue-300 dark:bg-blue-800" />
                      <div className="h-2 w-2 rounded-full bg-blue-300 dark:bg-blue-800" />
                      <div className="h-2 w-2 rounded-full bg-blue-300 dark:bg-blue-800" />
                    </div>

                    {/* Interior Mockup Blocks */}
                    <div className="grid grid-cols-12 gap-2">
                      {/* Left Big Card Block */}
                      <div className="col-span-7 h-20 rounded-xl bg-blue-100/70 dark:bg-blue-950/50" />
                      {/* Right Stacked Blocks */}
                      <div className="col-span-5 flex flex-col justify-between space-y-2">
                        <div className="h-9 w-full rounded-lg bg-blue-100/60 dark:bg-blue-950/40" />
                        <div className="h-9 w-full rounded-lg bg-blue-100/60 dark:bg-blue-950/40" />
                      </div>
                    </div>
                  </div>

                  {/* Subtle Horizontal Base Shadow Lines underneath */}
                  <div className="mx-auto mt-4 h-1.5 w-36 rounded-full bg-blue-200/60 dark:bg-blue-950/60" />
                  <div className="mx-auto mt-1.5 h-1 w-24 rounded-full bg-blue-100/50 dark:bg-blue-950/30" />
                </div>

                {/* Headline & Description */}
                <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  No widgets added yet.
                </h2>
                <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  Connect integrations, automate repetitive tasks, or let your AI agent fleet synthesize smart charts and KPI metrics directly onto your deck.
                </p>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => setShowCreateAgentModal(true)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Create AI Agent</span>
                  </button>

                  <Link
                    href="/create-dashboard?new=true"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground hover:bg-muted shadow-2xs transition-colors"
                  >
                    <Layers className="h-4 w-4 text-blue-600" />
                    <span>New Dashboard</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ======================================================== */}
      {/* 4. MODAL: CREATE AI AGENT (WIREFRAME-ACCURATE DESIGN)     */}
      {/* ======================================================== */}
      {showCreateAgentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs transition-opacity">
          <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-2xl transition-all">
            {/* Header: Dynamic Selected Avatar in Color + Title + Subtitle + Close Button */}
            <div className="flex items-start justify-between border-b border-border/80 pb-5">
              <div className="flex items-center gap-3.5">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-200"
                  style={{
                    borderColor: `${selectedColor}60`,
                    backgroundColor: `${selectedColor}15`,
                  }}
                >
                  <AgentAvatar
                    avatar={selectedAvatar}
                    color={selectedColor}
                    className="h-7 w-7 transition-transform duration-200"
                  />
                </div>
                <div>
                  <h3 className="text-xl font-bold tracking-tight text-foreground">
                    Create AI Agent
                  </h3>
                  <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
                    Set up a new AI agent for your dashboard
                  </p>
                </div>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowCreateAgentModal(false)}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Error Message banner */}
            {createError && (
              <div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                {createError}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleCreateAgent} className="mt-6 space-y-5">
              {/* Row 1: Agent Name */}
              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-4 flex items-center gap-2 text-xs font-semibold text-foreground">
                  <UserRound className="h-4 w-4 text-muted-foreground" />
                  <span>Agent Name</span>
                </div>
                <div className="sm:col-span-8">
                  <input
                    type="text"
                    required
                    value={agentName}
                    onChange={(e) => setAgentName(e.target.value)}
                    placeholder="e.g. Research Agent"
                    autoFocus
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                  />
                </div>
              </div>

              {/* Row 2: Choose Avatar */}
              <div className="grid grid-cols-1 sm:grid-cols-12 items-start gap-2 sm:gap-4">
                <div className="sm:col-span-4 flex items-center gap-2 text-xs font-semibold text-foreground pt-2">
                  <ImageIcon className="h-4 w-4 text-muted-foreground" />
                  <span>Choose Avatar</span>
                </div>
                <div className="sm:col-span-8">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {AVATAR_OPTIONS.map((opt) => {
                      const isSelected = selectedAvatar === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSelectedAvatar(opt.id as AvatarId)}
                          title={opt.label}
                          className={`group relative flex h-14 w-14 cursor-pointer items-center justify-center rounded-2xl border-2 transition-all hover:scale-105 active:scale-95 ${
                            isSelected
                              ? "shadow-sm"
                              : "border-border bg-background hover:border-blue-300 dark:hover:border-slate-700"
                          }`}
                          style={
                            isSelected
                              ? {
                                  borderColor: selectedColor,
                                  backgroundColor: `${selectedColor}18`,
                                }
                              : undefined
                          }
                        >
                          <AgentAvatar
                            avatar={opt.id}
                            color={isSelected ? selectedColor : "#94A3B8"}
                            className="h-7 w-7 transition-colors"
                          />
                          {isSelected && (
                            <span
                              className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[9px] text-white shadow-xs"
                              style={{ backgroundColor: selectedColor }}
                            >
                              <Check className="h-2.5 w-2.5 stroke-3" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 3: Color Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-4 flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Palette className="h-4 w-4 text-muted-foreground" />
                  <span>Color</span>
                </div>
                <div className="sm:col-span-8">
                  <div className="flex items-center gap-2 sm:gap-2.5">
                    {COLOR_OPTIONS.map((c) => {
                      const isSelected = selectedColor === c.hex;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedColor(c.hex)}
                          title={c.label}
                          className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 ${
                            isSelected ? "ring-2 ring-offset-2 ring-foreground scale-105" : ""
                          }`}
                          style={{ backgroundColor: c.hex }}
                        >
                          {isSelected && (
                            <Check className="h-4 w-4 text-white stroke-3 drop-shadow-xs" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Row 4: AI Model Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 sm:gap-4">
                <div className="sm:col-span-4 flex items-center gap-2 text-xs font-semibold text-foreground">
                  <Bot className="h-4 w-4 text-muted-foreground" />
                  <span>AI Model</span>
                </div>
                <div className="sm:col-span-8">
                  <div className="relative">
                    <select
                      value={selectedModel}
                      onChange={(e) => setSelectedModel(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm text-foreground shadow-2xs outline-none transition-all focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 pr-9 cursor-pointer"
                    >
                      {MODEL_OPTIONS.map((m) => (
                        <option key={m.id} value={m.id} className="bg-popover text-popover-foreground">
                          {m.name} ({m.desc})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>
              </div>

              {/* Row 5: Instructions (Optional) */}
              <div className="grid grid-cols-1 sm:grid-cols-12 items-start gap-2 sm:gap-4">
                <div className="sm:col-span-4 flex flex-col gap-0.5 pt-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <FileText className="h-4 w-4 text-muted-foreground" />
                    <span>Instructions</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground sm:pl-6">(Optional)</span>
                </div>
                <div className="sm:col-span-8">
                  <textarea
                    rows={3}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Provide specific guidelines, goals, or role instructions for this agent..."
                    className="w-full rounded-xl border border-border bg-background p-3 text-xs sm:text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 resize-none"
                  />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/80">
                <button
                  type="button"
                  onClick={() => setShowCreateAgentModal(false)}
                  className="cursor-pointer rounded-xl border border-border bg-background px-4 py-2 text-xs sm:text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingAgent || !agentName.trim()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:scale-95 disabled:opacity-50 transition-all"
                >
                  {creatingAgent ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <span>Create Agent</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}