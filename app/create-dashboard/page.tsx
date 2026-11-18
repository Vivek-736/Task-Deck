"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutGrid,
  BarChart3,
  PieChart,
  TrendingUp,
  Layers,
  User,
  Megaphone,
  Briefcase,
  Code2,
  Settings,
  Check,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Plus,
  Play,
  Calendar,
  Terminal,
} from "lucide-react";

// Available Color Swatches matching image
const COLOR_OPTIONS = [
  { id: "blue", label: "Royal Blue", hex: "#2563EB", bgClass: "bg-blue-600" },
  { id: "sky", label: "Sky Blue", hex: "#0284C7", bgClass: "bg-sky-500" },
  { id: "purple", label: "Purple", hex: "#7C3AED", bgClass: "bg-purple-600" },
  { id: "pink", label: "Pink", hex: "#EC4899", bgClass: "bg-pink-500" },
  { id: "teal", label: "Teal", hex: "#14B8A6", bgClass: "bg-teal-500" },
  { id: "amber", label: "Amber", hex: "#F59E0B", bgClass: "bg-amber-500" },
  { id: "slate", label: "Slate", hex: "#475569", bgClass: "bg-slate-600" },
];

// Available Icons matching image
const ICON_OPTIONS = [
  { id: "layout-grid", label: "Dashboard Grid", icon: LayoutGrid },
  { id: "bar-chart-3", label: "Bar Chart", icon: BarChart3 },
  { id: "pie-chart", label: "Pie Chart", icon: PieChart },
  { id: "trending-up", label: "Trending Up", icon: TrendingUp },
  { id: "layers", label: "Layers", icon: Layers },
  { id: "user", label: "User", icon: User },
  { id: "megaphone", label: "Marketing", icon: Megaphone },
  { id: "briefcase", label: "Business", icon: Briefcase },
  { id: "code", label: "Developer", icon: Code2 },
  { id: "settings", label: "Settings", icon: Settings },
];

// Available Templates matching image
const TEMPLATE_OPTIONS = [
  {
    id: "blank",
    title: "Blank",
    subtitle: "A clean slate to build your custom deck",
    previewType: "blank",
  },
  {
    id: "creator",
    title: "Creator",
    subtitle: "YouTube, video metrics & subscriber goals",
    previewType: "creator",
  },
  {
    id: "daily",
    title: "Daily",
    subtitle: "Tasks, routine checklists & habit tracking",
    previewType: "daily",
  },
  {
    id: "business",
    title: "Business",
    subtitle: "Revenue KPIs, monthly deals & growth gauges",
    previewType: "business",
  },
  {
    id: "devs",
    title: "Devs",
    subtitle: "GitHub commits, CI/CD builds & API latency",
    previewType: "devs",
  },
];

export default function CreateDashboardPage() {
  const router = useRouter();

  // Wizard state
  const [step, setStep] = useState<1 | 2>(1);
  const [dashboardName, setDashboardName] = useState("");
  const [selectedColor, setSelectedColor] = useState(COLOR_OPTIONS[0].hex);
  const [selectedIcon, setSelectedIcon] = useState(ICON_OPTIONS[0].id);
  const [selectedTemplate, setSelectedTemplate] = useState("blank");

  // Loading & validation states
  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Auth check & verify if user already has an existing dashboard
  useEffect(() => {
    async function checkExistingDashboards() {
      try {
        const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        // Verify session first
        const sessionRes = await fetch("/api/auth/session", { headers });
        const sessionData = await sessionRes.json();

        if (!sessionData.authenticated || !sessionData.user) {
          router.replace("/sign-in");
          return;
        }

        // Fetch user's dashboards
        const dashRes = await fetch("/api/dashboards", { headers });
        if (dashRes.ok) {
          const dashData = await dashRes.json();
          // If user already has a dashboard and hasn't explicitly requested a new one, navigate to /dashboard
          const searchParams = new URLSearchParams(window.location.search);
          const allowNew = searchParams.get("new") === "true";

          if (dashData.dashboards && dashData.dashboards.length > 0 && !allowNew) {
            router.replace("/dashboard");
            return;
          }
        }
      } catch (err) {
        console.error("Dashboard check failed:", err);
      } finally {
        setInitialLoading(false);
      }
    }

    checkExistingDashboards();
  }, [router]);

  // Handle Step 1 -> Step 2 validation
  const handleProceedToStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!dashboardName.trim()) {
      setErrorMessage("Please enter a name for your dashboard");
      return;
    }

    setStep(2);
  };

  // Handle Final Submission -> Save to Database
  const handleCreateDashboard = async () => {
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };

      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/dashboards", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: dashboardName.trim() || "My Dashboard",
          color: selectedColor,
          icon: selectedIcon,
          template: selectedTemplate,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to create dashboard");
      }

      // Navigate to the dashboard page!
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Create dashboard error:", err);
      
      setErrorMessage(err.message || "Failed to create dashboard");
      setSubmitting(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-muted-foreground">Checking workspace status...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full max-w-full overflow-x-hidden bg-background px-4 py-10 transition-colors sm:px-6 lg:px-8">
      {/* Background ambient accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-600/15" />
        <div className="absolute top-1/2 -right-32 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-600/15" />
      </div>

      {/* Main Flow Container */}
      <main className="relative mx-auto max-w-2xl">
        {/* Title & Subtitle */}
        <div className="text-center">
          <div className="flex flex-row gap-4 items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 shadow-xs">
              <LayoutGrid className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Create Dashboard
            </h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            A simple 3-step flow to set up your new dashboard
          </p>
        </div>

        {/* 3-Step Progress Bar matching Image */}
        <div className="mx-auto mt-8 max-w-lg">
          <div className="relative flex items-center justify-between">
            {/* Connecting line */}
            <div className="absolute top-4 left-6 right-6 -z-10 h-0.5 bg-border">
              <div
                className="h-full bg-blue-600 transition-all duration-300"
                style={{ width: step === 1 ? "25%" : "75%" }}
              />
            </div>

            {/* Step 1 Indicator */}
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${step >= 1
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                    : "border-2 border-border bg-card text-muted-foreground"
                  }`}
              >
                1
              </div>
              <span className="mt-1.5 text-xs font-semibold text-foreground">
                Create Dashboard
              </span>
            </div>

            {/* Step 2 Indicator */}
            <div className="flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all ${step >= 2
                    ? "bg-blue-600 text-white shadow-md shadow-blue-500/30"
                    : "border-2 border-border bg-card text-muted-foreground"
                  }`}
              >
                2
              </div>
              <span
                className={`mt-1.5 text-xs font-semibold transition-colors ${step >= 2 ? "text-foreground" : "text-muted-foreground"
                  }`}
              >
                Choose Template
              </span>
            </div>

            {/* Step 3 Indicator */}
            <div className="flex flex-col items-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-border bg-card text-xs font-bold text-muted-foreground">
                3
              </div>
              <span className="mt-1.5 text-xs font-semibold text-muted-foreground">
                Dashboard Page
              </span>
            </div>
          </div>
        </div>

        {/* Error notification banner */}
        {errorMessage && (
          <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-center text-xs font-medium text-destructive">
            {errorMessage}
          </div>
        )}

        {/* STEP 1: Name, Color, Icon */}
        {step === 1 && (
          <form
            onSubmit={handleProceedToStep2}
            className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-blue-500/5 transition-all"
          >
            {/* Window-like Header bar */}
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-5 py-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  1
                </span>
                <span className="font-semibold text-foreground">Step 1 of 3</span>
              </div>
              {/* Traffic dots */}
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-300 dark:bg-blue-800" />
                <div className="h-2.5 w-2.5 rounded-full bg-blue-400 dark:bg-blue-700" />
                <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Card Title */}
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-xs"
                  style={{ backgroundColor: selectedColor }}
                >
                  <LayoutGrid className="h-5 w-5" />
                </div>
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  Create Dashboard
                </h2>
              </div>

              {/* Dashboard Name Input */}
              <div>
                <label className="block text-xs font-bold tracking-wide uppercase text-muted-foreground">
                  Dashboard Name
                </label>
                <input
                  type="text"
                  required
                  value={dashboardName}
                  onChange={(e) => setDashboardName(e.target.value)}
                  placeholder="e.g. My Dashboard"
                  autoFocus
                  className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              {/* Color Selection Swatches */}
              <div>
                <label className="block text-xs font-bold tracking-wide uppercase text-muted-foreground">
                  Color
                </label>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  {COLOR_OPTIONS.map((c) => {
                    const isSelected = selectedColor === c.hex;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedColor(c.hex)}
                        title={c.label}
                        className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 ${c.bgClass} ${isSelected ? "ring-3 ring-blue-500/30 ring-offset-2 dark:ring-offset-background" : ""
                          }`}
                      >
                        {isSelected && <Check className="h-4 w-4 text-white stroke-3" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Icon Grid Selection */}
              <div>
                <label className="block text-xs font-bold tracking-wide uppercase text-muted-foreground">
                  Icon
                </label>
                <div className="mt-2.5 grid grid-cols-5 gap-2.5 sm:gap-3">
                  {ICON_OPTIONS.map((item) => {
                    const isSelected = selectedIcon === item.id;
                    const IconComp = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedIcon(item.id)}
                        title={item.label}
                        className={`flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border transition-all ${isSelected
                            ? "border-blue-600 bg-blue-50 text-blue-600 shadow-xs dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-400"
                            : "border-border bg-background text-muted-foreground hover:border-blue-300 hover:text-foreground dark:hover:border-slate-700"
                          }`}
                      >
                        <IconComp className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Next Button */}
              <button
                type="submit"
                className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 py-3 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99]"
              >
                <span>Next</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: Choose Template */}
        {step === 2 && (
          <div className="mt-8 overflow-hidden rounded-3xl border border-border bg-card shadow-xl shadow-blue-500/5 transition-all">
            {/* Window-like Header bar */}
            <div className="flex items-center justify-between border-b border-border bg-muted/40 px-5 py-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  2
                </span>
                <span className="font-semibold text-foreground">Step 2 of 3</span>
              </div>
              {/* Traffic dots */}
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded-full bg-blue-300 dark:bg-blue-800" />
                <div className="h-2.5 w-2.5 rounded-full bg-blue-400 dark:bg-blue-700" />
                <div className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              {/* Card Title & Subtitle */}
              <div className="flex items-start gap-3">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                  style={{ backgroundColor: selectedColor }}
                >
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-foreground">
                    Dashboard Template
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Choose a template to get started quickly
                  </p>
                </div>
              </div>

              {/* Template Cards Grid */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                {TEMPLATE_OPTIONS.map((tmpl) => {
                  const isSelected = selectedTemplate === tmpl.id;
                  return (
                    <div
                      key={tmpl.id}
                      onClick={() => setSelectedTemplate(tmpl.id)}
                      className={`group relative cursor-pointer rounded-2xl border p-3.5 transition-all ${isSelected
                          ? "border-blue-600 bg-blue-50/50 shadow-md shadow-blue-500/10 dark:border-blue-500 dark:bg-blue-950/40"
                          : "border-border bg-background hover:border-blue-300 hover:shadow-xs dark:hover:border-slate-700"
                        }`}
                    >
                      {/* Checkmark badge */}
                      {isSelected && (
                        <div className="absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
                          <Check className="h-3 w-3 stroke-3" />
                        </div>
                      )}

                      {/* Visual Miniature Wireframe Mockup */}
                      <div className="mb-3 h-24 w-full overflow-hidden rounded-xl border border-border/80 bg-muted/30 p-2 transition-transform group-hover:scale-[1.01]">
                        {/* Mini Top bar */}
                        <div className="mb-1.5 flex items-center gap-1 border-b border-border/60 pb-1">
                          <div className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                          <div className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                          <div className="h-1.5 w-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
                        </div>

                        {/* Wireframe Interior Content based on template */}
                        {tmpl.previewType === "blank" && (
                          <div className="flex h-14 items-center justify-center rounded-lg border border-dashed border-border bg-background/50">
                            <Plus className="h-6 w-6 text-blue-500" />
                          </div>
                        )}

                        {tmpl.previewType === "creator" && (
                          <div className="grid h-14 grid-cols-12 gap-1.5">
                            <div className="col-span-7 flex flex-col items-center justify-center rounded-md bg-blue-500/10 dark:bg-blue-950/40">
                              <Play className="h-4 w-4 fill-blue-600 text-blue-600" />
                              <div className="mt-1 h-1 w-8 rounded bg-blue-300 dark:bg-blue-700" />
                            </div>
                            <div className="col-span-5 flex flex-col justify-between py-0.5">
                              <div className="h-3 w-full rounded bg-muted" />
                              <div className="h-3 w-full rounded bg-muted" />
                              <div className="h-3 w-full rounded bg-blue-600/20" />
                            </div>
                          </div>
                        )}

                        {tmpl.previewType === "daily" && (
                          <div className="grid h-14 grid-cols-12 gap-1.5">
                            <div className="col-span-6 space-y-1">
                              <div className="flex items-center gap-1">
                                <div className="h-2 w-2 rounded-xs bg-blue-600" />
                                <div className="h-1.5 w-10 rounded bg-muted" />
                              </div>
                              <div className="flex items-center gap-1">
                                <div className="h-2 w-2 rounded-xs bg-blue-600" />
                                <div className="h-1.5 w-8 rounded bg-muted" />
                              </div>
                              <div className="flex items-center gap-1">
                                <div className="h-2 w-2 rounded-xs border border-muted-foreground/40" />
                                <div className="h-1.5 w-11 rounded bg-muted" />
                              </div>
                            </div>
                            <div className="col-span-6 flex flex-col items-center justify-center rounded-md bg-background p-1 border border-border/60">
                              <Calendar className="h-3.5 w-3.5 text-blue-600" />
                              <div className="mt-1 grid grid-cols-4 gap-0.5">
                                {[...Array(8)].map((_, i) => (
                                  <div key={i} className="h-1 w-1 rounded-xs bg-muted" />
                                ))}
                              </div>
                            </div>
                          </div>
                        )}

                        {tmpl.previewType === "business" && (
                          <div className="grid h-14 grid-cols-12 gap-1.5">
                            <div className="col-span-7 flex items-end justify-between gap-1 px-1 pt-2">
                              <div className="h-4 w-2 rounded-t bg-blue-200 dark:bg-blue-900" />
                              <div className="h-7 w-2 rounded-t bg-blue-300 dark:bg-blue-800" />
                              <div className="h-5 w-2 rounded-t bg-blue-200 dark:bg-blue-900" />
                              <div className="h-9 w-2 rounded-t bg-blue-600" />
                              <div className="h-8 w-2 rounded-t bg-blue-400 dark:bg-blue-700" />
                            </div>
                            <div className="col-span-5 flex items-center justify-center">
                              <div className="relative flex h-9 w-9 items-center justify-center rounded-full border-3 border-blue-600 border-t-slate-200 dark:border-t-slate-800">
                                <span className="text-[8px] font-bold">73%</span>
                              </div>
                            </div>
                          </div>
                        )}

                        {tmpl.previewType === "devs" && (
                          <div className="flex h-14 flex-col justify-between rounded-md bg-slate-900 p-1.5 font-mono text-[9px] text-emerald-400">
                            <div className="flex items-center gap-1 text-slate-400">
                              <Terminal className="h-2.5 w-2.5 text-blue-400" />
                              <span>deploy.sh</span>
                            </div>
                            <div className="space-y-0.5 text-[8px] leading-tight">
                              <div className="text-slate-300">✓ build passing</div>
                              <div className="text-emerald-400">✓ latency: 42ms</div>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-sm font-bold text-foreground">
                        {tmpl.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-1">
                        {tmpl.subtitle}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Action Buttons: Back & Create */}
              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep(1)}
                  className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-background px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleCreateDashboard}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99] disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving to Database...</span>
                    </>
                  ) : (
                    <>
                      <span>Create</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}