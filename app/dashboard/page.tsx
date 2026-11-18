"use client";

export const dynamic = "force-dynamic";

import Image from "next/image";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Bot,
  LayoutGrid,
  Plus,
  Activity,
  LogOut,
  User as UserIcon,
  Database,
  Shield,
  Loader2,
  BarChart3,
  PieChart,
  TrendingUp,
  Layers,
  Megaphone,
  Briefcase,
  Code2,
  Settings,
  Sparkles,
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

function renderDashboardIcon(iconName: string, className = "h-5 w-5") {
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
  const [user, setUser] = useState<UserProfile | null>(null);
  const [dashboardsList, setDashboardsList] = useState<DashboardRecord[]>([]);
  const [activeDashboard, setActiveDashboard] = useState<DashboardRecord | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch authenticated session and database user record + user's dashboard records
  useEffect(() => {
    async function loadSessionAndDashboard() {
      try {
        const token = localStorage.getItem("taskdeck_token");
        const headers: Record<string, string> = {};
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }

        // 1. Validate session
        const res = await fetch("/api/auth/session", { headers });
        const data = await res.json();

        if (data.authenticated && data.user) {
          setUser(data.user);

          // 2. Fetch dashboards for current user
          const dashRes = await fetch("/api/dashboards", { headers });
          if (dashRes.ok) {
            const dashData = await dashRes.json();
            const list = dashData.dashboards || [];

            // If user has NO dashboards, navigate to /create-dashboard
            if (list.length === 0) {
              router.replace("/create-dashboard");
              return;
            }

            setDashboardsList(list);
            setActiveDashboard(list[0]);
          }
        } else {
          // If no active session, redirect to sign-in
          router.replace("/sign-in");
          return;
        }
      } catch (err) {
        console.error("Session fetch failed:", err);
        router.replace("/sign-in");
        return;
      } finally {
        setLoading(false);
      }
    }

    loadSessionAndDashboard();
  }, [router]);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/session", { method: "POST" });
    } catch (_) {}
    localStorage.removeItem("taskdeck_token");
    router.push("/sign-in");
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
    <div className="min-h-screen bg-background text-foreground transition-colors">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-blue-600/10 p-0.5 shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/favicon.svg"
                alt="TaskDeck Logo"
                width={36}
                height={36}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              TaskDeck
            </span>
          </Link>

          {/* Right Header: User info, ThemeToggle, and SignOut */}
          <div className="flex items-center gap-3">
            <ThemeToggle />

            {/* User Profile Pill */}
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-1.5 text-xs">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || "User"}
                  width={24}
                  height={24}
                  unoptimized
                  className="h-6 w-6 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white uppercase">
                  {user.name?.[0] || user.email[0]}
                </div>
              )}
              <div className="flex flex-col text-left">
                <span className="font-semibold text-foreground leading-tight">
                  {user.name || user.email.split("@")[0]}
                </span>
                <span className="text-[10px] text-muted-foreground uppercase">
                  {user.provider || "CloudHike Auth"}
                </span>
              </div>
            </div>

            {/* Sign Out Button */}
            <button
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        {/* Active Dashboard Banner */}
        <div className="relative overflow-hidden rounded-2xl border border-blue-200/80 bg-linear-to-r from-blue-500/10 via-indigo-500/10 to-transparent p-6 dark:border-blue-900/60 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex items-start sm:items-center gap-4">
              {/* Dynamic Dashboard Icon in Chosen Color */}
              <div
                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition-transform hover:scale-105"
                style={{ backgroundColor: activeDashboard?.color || "#2563EB" }}
              >
                {renderDashboardIcon(activeDashboard?.icon || "layout-grid", "h-7 w-7")}
              </div>

              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  <span className="capitalize">{activeDashboard?.template || "Blank"} Template</span>
                  <span className="text-blue-400">•</span>
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Database className="h-3 w-3 text-emerald-600" />
                    Live Database Record
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    {activeDashboard?.name || "My Dashboard"}
                  </h1>
                  {dashboardsList.length > 1 && (
                    <select
                      value={activeDashboard?.id}
                      onChange={(e) => {
                        const found = dashboardsList.find((d) => d.id === e.target.value);
                        if (found) setActiveDashboard(found);
                      }}
                      className="rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-semibold text-foreground shadow-2xs outline-none"
                    >
                      {dashboardsList.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.template})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                  Workspace configured by {user.name || user.email.split("@")[0]} · Multi-model agents ready.
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/create-dashboard?new=true"
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted shadow-2xs transition-colors"
                title="Create another dashboard"
              >
                <Plus className="h-3.5 w-3.5 text-blue-600" />
                <span>New Dashboard</span>
              </Link>
              <button className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700 transition-colors">
                <Plus className="h-3.5 w-3.5" />
                <span>Create AI Agent</span>
              </button>
              <button className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors">
                <LayoutGrid className="h-3.5 w-3.5 text-blue-600" />
                <span>Add Widget</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Active Agents
              </span>
              <Bot className="h-4 w-4 text-blue-600" />
            </div>
            <div className="mt-3 text-2xl font-bold text-foreground">4 Running</div>
            <span className="text-[11px] text-emerald-600 font-medium">● All systems normal</span>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Automated Tasks
              </span>
              <Activity className="h-4 w-4 text-indigo-600" />
            </div>
            <div className="mt-3 text-2xl font-bold text-foreground">58 Executed</div>
            <span className="text-[11px] text-muted-foreground">12 completed today</span>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Deck Widgets
              </span>
              <LayoutGrid className="h-4 w-4 text-purple-600" />
            </div>
            <div className="mt-3 text-2xl font-bold text-foreground">6 Mounted</div>
            <span className="text-[11px] text-muted-foreground">Synced to Agent Page</span>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Account Status
              </span>
              <UserIcon className="h-4 w-4 text-sky-600" />
            </div>
            <div className="mt-3 text-2xl font-bold text-foreground capitalize">
              {user.provider || "Active"}
            </div>
            <span className="text-[11px] text-muted-foreground truncate block">
              {user.email}
            </span>
          </div>
        </div>

        {/* Agent Fleet & Workspaces */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-bold text-foreground">Your Agent Fleet</h3>
            </div>
            <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              4 Configured
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                name: "Sales Owl",
                avatar: "🦉",
                model: "Claude 3.7",
                provider: "BYOK",
                task: "HubSpot pipeline scraper & daily digest",
                status: "Active",
              },
              {
                name: "Inbox Bunny",
                avatar: "🐰",
                model: "GPT-4o",
                provider: "BYOK",
                task: "Gmail triage & priority labeling",
                status: "Active",
              },
              {
                name: "Growth Cat",
                avatar: "🐱",
                model: "Claude 3.5",
                provider: "Custom API",
                task: "Traffic monitoring & SEO crawl",
                status: "Scheduled",
              },
              {
                name: "Ops Bot",
                avatar: "🤖",
                model: "Llama 3.3",
                provider: "Ollama Local",
                task: "Server uptime & webhook listener",
                status: "Standby",
              },
            ].map((agent, i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-muted/20 p-4 transition-all hover:border-blue-400 hover:shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-background border border-border text-lg shadow-2xs">
                    {agent.avatar}
                  </span>
                  <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {agent.status}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-bold text-foreground">{agent.name}</h4>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {agent.task}
                </p>
                <div className="mt-3 pt-2 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>{agent.model}</span>
                  <button className="text-blue-600 hover:underline font-semibold">
                    Open View →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}