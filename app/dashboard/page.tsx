"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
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
  Sparkles,
  Layers,
  BarChart3,
  PieChart,
  TrendingUp,
  Megaphone,
  Briefcase,
  Code2,
  Loader2,
  X,
  HelpCircle,
} from "lucide-react";

interface UserProfile {
  id: string;
  name?: string | null;
  email: string;
  image?: string | null;
  provider?: string;
  createdAt?: string;
}

interface DashboardRecord {
  id: string;
  name: string;
  color: string;
  icon: string;
  template: string;
  createdAt: string;
}

interface AgentRecord {
  id: string;
  name: string;
  avatar?: string | null;
  model?: string;
  status?: string;
}

// Icon helper function for dashboards
function renderDashboardIcon(iconName: string, className = "h-4 w-4") {
  switch (iconName) {
    case "bar-chart-3":
      return <BarChart3 className={className} />;
    case "pie-chart":
      return <PieChart className={className} />;
    case "trending-up":
      return <TrendingUp className={className} />;
    case "layers":
      return <Layers className={className} />;
    case "user":
      return <UserIcon className={className} />;
    case "megaphone":
      return <Megaphone className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "code":
      return <Code2 className={className} />;
    case "settings":
      return <Settings className={className} />;
    default:
      return <LayoutGrid className={className} />;
  }
}

export default function DashboardPage() {
  const router = useRouter();

  // Authentication & Data state
  const [user, setUser] = useState<UserProfile | null>(null);
  const [dashboardsList, setDashboardsList] = useState<DashboardRecord[]>([]);
  const [activeDashboard, setActiveDashboard] = useState<DashboardRecord | null>(null);
  const [agentsList, setAgentsList] = useState<AgentRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Layout & UI interactive states
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateAgentModal, setShowCreateAgentModal] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentAvatar, setNewAgentAvatar] = useState("🤖");
  const [creatingAgent, setCreatingAgent] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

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

  // Fetch session, dashboards, and agents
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

          // 3. Fetch user's created agents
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

  // Handle Sign Out
  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/session", { method: "POST" });
    } catch (_) {}
    localStorage.removeItem("taskdeck_token");
    router.push("/sign-in");
  };

  // Quick Create Agent Bot handler
  const handleQuickCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName.trim()) return;

    setCreatingAgent(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/agents", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: newAgentName.trim(),
          avatar: newAgentAvatar,
          model: "claude-3-7-sonnet",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAgentsList((prev) => [data.agent, ...prev]);
        setNewAgentName("");
        setShowCreateAgentModal(false);
      }
    } catch (err) {
      console.error("Agent creation failed:", err);
    } finally {
      setCreatingAgent(false);
    }
  };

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
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground transition-colors">
      {/* ======================================================== */}
      {/* 1. LEFT SIDEBAR                                         */}
      {/* ======================================================== */}
      <aside
        className={`relative flex flex-col border-r border-border bg-card transition-all duration-300 ease-in-out select-none ${
          isCollapsed ? "w-18" : "w-64"
        }`}
      >
        {/* Top: Logo & App Name */}
        <div className="flex h-16 items-center px-4">
          <Link
            href="/"
            className="flex items-center gap-3 group overflow-hidden"
            title="TaskDeck Home"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-600/10 p-0.5 shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/favicon.svg"
                alt="TaskDeck Logo"
                width={36}
                height={36}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            {!isCollapsed && (
              <span className="text-base font-bold tracking-tight text-foreground whitespace-nowrap">
                TaskDeck<span className="text-blue-600">.ai</span>
              </span>
            )}
          </Link>
        </div>

        {/* Dashboard Selector Dropdown Picker */}
        <div className="px-3 py-2" ref={dropdownRef}>
          <div className="relative">
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-background py-2 text-xs font-semibold transition-all hover:bg-muted/60 ${
                isCollapsed ? "px-2.5 justify-center" : "px-3"
              }`}
              title={activeDashboard?.name || "Select Dashboard"}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <div
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white text-[10px]"
                  style={{ backgroundColor: activeDashboard?.color || "#2563EB" }}
                >
                  {renderDashboardIcon(activeDashboard?.icon || "layout-grid", "h-3 w-3")}
                </div>
                {!isCollapsed && (
                  <span className="truncate text-foreground font-medium">
                    {activeDashboard?.name || "Default Dashboard"}
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform ${
                    isDropdownOpen ? "rotate-180" : ""
                  }`}
                />
              )}
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 z-50 mt-1.5 w-60 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl">
                <div className="px-2 py-1 text-[10px] font-bold tracking-wider uppercase text-muted-foreground">
                  Your Dashboards
                </div>
                <div className="max-h-48 space-y-0.5 overflow-y-auto">
                  {dashboardsList.map((dash) => {
                    const isSelected = activeDashboard?.id === dash.id;
                    return (
                      <button
                        key={dash.id}
                        onClick={() => {
                          setActiveDashboard(dash);
                          setIsDropdownOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                          isSelected
                            ? "bg-blue-50 text-blue-600 font-semibold dark:bg-blue-950/60 dark:text-blue-400"
                            : "hover:bg-muted text-foreground"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <div
                            className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-white text-[9px]"
                            style={{ backgroundColor: dash.color || "#2563EB" }}
                          >
                            {renderDashboardIcon(dash.icon, "h-2.5 w-2.5")}
                          </div>
                          <span className="truncate">{dash.name}</span>
                        </div>
                        {isSelected && <Check className="h-3 w-3 shrink-0 text-blue-600" />}
                      </button>
                    );
                  })}
                </div>

                <div className="my-1 border-t border-border" />

                <Link
                  href="/create-dashboard?new=true"
                  onClick={() => setIsDropdownOpen(false)}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50 dark:hover:bg-blue-950/60"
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
          {/* Dashboard Navigation Option (Active) */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
              isCollapsed ? "justify-center px-0" : ""
            } bg-blue-50 text-blue-600 shadow-xs dark:bg-blue-950/60 dark:text-blue-300`}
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

        {/* AI Agents List Section */}
        <div className="mt-5 flex-1 overflow-y-auto px-3">
          {!isCollapsed && (
            <div className="px-1 text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
              AI Agents
            </div>
          )}

          <div className="mt-2 space-y-1">
            {agentsList.length > 0 ? (
              agentsList.map((agent) => (
                <div
                  key={agent.id}
                  className={`group flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs transition-colors hover:bg-muted ${
                    isCollapsed ? "justify-center px-0" : ""
                  }`}
                  title={agent.name}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs shadow-2xs dark:bg-blue-950/80">
                    {agent.avatar || "👤"}
                  </span>
                  {!isCollapsed && (
                    <span className="truncate font-medium text-foreground group-hover:text-blue-600">
                      {agent.name}
                    </span>
                  )}
                </div>
              ))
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
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      Build your first agent bot to automate workflows.
                    </p>
                    <button
                      onClick={() => setShowCreateAgentModal(true)}
                      className="mt-2.5 text-[11px] font-semibold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      + Add an Agent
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
            className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${
              isCollapsed ? "justify-center px-0" : ""
            }`}
            title="Settings"
          >
            <Settings className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Settings</span>}
          </Link>

          {/* User profile row & avatar */}
          <div
            className={`relative flex items-center justify-between rounded-xl px-2 py-2 hover:bg-muted/40 transition-colors ${
              isCollapsed ? "justify-center px-0" : ""
            }`}
            ref={userMenuRef}
          >
            <div
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2.5 cursor-pointer truncate"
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
      {/* 2. RIGHT SIDE: HEADER & MAIN DASHBOARD CANVAS           */}
      {/* ======================================================== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Right Header */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card/60 px-4 sm:px-6 backdrop-blur-md">
          {/* Left: Collapse Button & View Title */}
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
            <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              Dashboard
            </h1>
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
        {/* 3. MAIN DASHBOARD CONTENT AREA (EMPTY STATE WIREFRAME)   */}
        {/* ======================================================== */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {/* Blueprint Canvas Container with Dotted/Subtle Border matching Wireframe */}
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
        </main>
      </div>

      {/* ======================================================== */}
      {/* 4. MODAL: QUICK CREATE AI AGENT BOT                      */}
      {/* ======================================================== */}
      {showCreateAgentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl transition-all">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                  <Bot className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-foreground">Create AI Agent Bot</h3>
              </div>
              <button
                onClick={() => setShowCreateAgentModal(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleQuickCreateAgent} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase">
                  Agent Name
                </label>
                <input
                  type="text"
                  required
                  value={newAgentName}
                  onChange={(e) => setNewAgentName(e.target.value)}
                  placeholder="e.g. Research Agent, Sales Owl"
                  autoFocus
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground shadow-2xs outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase">
                  Choose Avatar Icon
                </label>
                <div className="mt-2 flex items-center gap-2">
                  {["🤖", "🦉", "🐰", "🐱", "⚡", "🔬", "📊", "🎯"].map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setNewAgentAvatar(emoji)}
                      className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border text-base transition-all ${
                        newAgentAvatar === emoji
                          ? "border-blue-600 bg-blue-50 shadow-xs dark:bg-blue-950"
                          : "border-border hover:bg-muted"
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateAgentModal(false)}
                  className="rounded-xl border border-border px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingAgent}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
                >
                  {creatingAgent ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <span>Create Agent</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}