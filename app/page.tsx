"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import Image from "next/image";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Bot,
  Sparkles,
  Cpu,
  Globe,
  LayoutGrid,
  Mail,
  CheckCircle2,
  ArrowRight,
  Zap,
  Clock,
  Compass,
  ChevronRight,
  Database,
  Send,
  Check,
  TrendingUp,
} from "lucide-react";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [selectedAgent, setSelectedAgent] = useState<number>(0);
  const [approvalStatus, setApprovalStatus] = useState<"pending" | "approved" | "declined">("pending");
  const [widgetStatus, setWidgetStatus] = useState<"initial" | "added" | "dismissed">("initial");
  const [tasks, setTasks] = useState([
    { id: 1, text: "Send weekly report", done: true },
    { id: 2, text: "Review 3 new leads", done: true },
    { id: 3, text: "Post launch update", done: false },
  ]);

  useEffect(() => {
    const checkAuth = async () => {
      const token = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
      if (token) {
        setIsAuthenticated(true);
        return;
      }
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          setIsAuthenticated(true);
        }
      } catch (_) {}
    };
    checkAuth();
  }, []);

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const agents = [
    {
      id: 0,
      name: "Sales Owl",
      avatar: "🦉",
      bgColor: "bg-blue-100 dark:bg-blue-950/60",
    },
    {
      id: 1,
      name: "Inbox Bunny",
      avatar: "🐰",
      bgColor: "bg-rose-100 dark:bg-rose-950/60",
    },
    {
      id: 2,
      name: "Growth Cat",
      avatar: "🐱",
      bgColor: "bg-purple-100 dark:bg-purple-950/60",
    },
    {
      id: 3,
      name: "Ops Bot",
      avatar: "🤖",
      bgColor: "bg-emerald-100 dark:bg-emerald-950/60",
    },
  ];

  return (
    <div className="relative min-h-screen bg-background text-foreground transition-colors duration-200">
      {/* Ambient background glows */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-600/15" />
      <div className="pointer-events-none absolute top-20 right-0 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-600/15" />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md transition-colors">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo with App's Favicon */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-blue-600/10 p-0.5 shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/favicon.svg"
                alt="TaskDeck Favicon Logo"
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

          {/* Desktop Navigation Links with Smooth Scrolling Targets */}
          <nav className="hidden items-center gap-7 md:flex text-sm font-medium text-muted-foreground">
            <a href="#hero-preview" className="transition-colors hover:text-blue-600 dark:hover:text-blue-400">
              Deck Preview
            </a>
            <a href="#features" className="transition-colors hover:text-blue-600 dark:hover:text-blue-400">
              Features
            </a>
            <a href="#workflow" className="transition-colors hover:text-blue-600 dark:hover:text-blue-400">
              How It Works
            </a>
            <a href="#architecture" className="transition-colors hover:text-blue-600 dark:hover:text-blue-400">
              Architecture
            </a>
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <ThemeToggle />

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-blue-600 to-indigo-600 px-4 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
              >
                Dashboard <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="hidden text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
                >
                  Sign In
                </Link>

                <Link
                  href="/dashboard"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-linear-to-r from-blue-600 to-indigo-600 px-4 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
                >
                  Get Started <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-20 sm:pt-16 sm:pb-32">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center text-center">
            {/* Announcement Badge */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/80 px-4 py-1.5 text-xs font-semibold text-blue-700 backdrop-blur-xs transition-all hover:bg-blue-100/80 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
              <span className="flex h-2 w-2 rounded-full bg-blue-600 animate-pulse" />
              <span>Autonomous AI Agent Operations Platform</span>
              <span className="text-blue-400 dark:text-blue-600">•</span>
              <span className="text-blue-600 font-medium dark:text-blue-400">Made by Vivek</span>
            </div>

            {/* Reduced, Punchy Headline */}
            <h1 className="max-w-4xl text-3xl font-extrabold tracking-tight sm:text-5xl sm:leading-[1.15]">
              Orchestrate Autonomous Agents Into{" "}<br />
              <span className="bg-linear-to-r from-blue-600 via-indigo-600 to-sky-500 bg-clip-text text-transparent">
                Smart TaskDecks
              </span>
            </h1>

            {/* Reduced, Concise Subtitle */}
            <p className="mt-4 max-w-2xl text-sm sm:text-lg text-muted-foreground leading-relaxed">
              Connect your own model keys (Claude, GPT-4o, Cursor, Ollama) or platform agents. Automate browser tasks, integrate tools, and transform repetitive workflows into live dashboard widgets.
            </p>

            {/* CTA Group */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-6 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
              >
                <Zap className="h-4 w-4" />
                {isAuthenticated ? "Go to Dashboard" : "Launch TaskDeck Free"}
              </Link>
              <a
                href="#architecture"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-blue-200/80 bg-blue-50/50 px-5 text-sm font-semibold text-blue-700 transition-all hover:bg-blue-100/60 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-blue-300"
              >
                <Compass className="h-4 w-4" />
                Architecture Specs
              </a>
            </div>

            {/* Model Pill Ticker */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                BYOK Ready:
              </span>
              {[
                "Claude 3.7",
                "GPT-4o",
                "Cursor AI",
                "Ollama / Local",
                "Platform Default",
              ].map((m, i) => (
                <span
                  key={i}
                  className="rounded-md border border-border bg-muted/60 px-2.5 py-0.5 text-xs font-medium text-foreground"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>

          {/* EXACT HERO SECTION UI PREVIEW MATCHING USER'S SPECIFICATION */}
          <div id="hero-preview" className="relative mx-auto mt-14 max-w-5xl scroll-mt-24 px-2 sm:px-6">
            
            {/* FLOATING CARD 1: TOP RIGHT - "Needs your approval" */}
            <div className="absolute -top-7 right-2 sm:-top-8 sm:right-0 z-30 w-72 sm:w-80 rounded-2xl bg-white p-4 shadow-2xl border border-slate-200/80 dark:bg-slate-900 dark:border-slate-800 transition-transform duration-200 hover:-translate-y-1">
              <div className="flex items-center gap-1.5 text-amber-500 font-semibold text-xs">
                <Sparkles className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>Needs your approval</span>
              </div>
              <h4 className="mt-1 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Post to #sales in Slack
              </h4>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 italic">
                &ldquo;Weekly pipeline: 14 open deals, $182k...&rdquo;
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => setApprovalStatus(approvalStatus === "approved" ? "pending" : "approved")}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold text-white transition-all shadow-xs ${
                    approvalStatus === "approved"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {approvalStatus === "approved" ? (
                    <>
                      <Check className="h-3 w-3" /> Approved
                    </>
                  ) : (
                    <>
                      <Send className="h-3 w-3" /> Approve
                    </>
                  )}
                </button>
                <button
                  onClick={() => setApprovalStatus(approvalStatus === "declined" ? "pending" : "declined")}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                >
                  {approvalStatus === "declined" ? "Declined" : "Decline"}
                </button>
              </div>
            </div>

            {/* FLOATING CARD 2: BOTTOM LEFT - "Sales Owl Widget Recommendation" */}
            <div className="absolute -bottom-8 left-2 sm:-bottom-10 sm:left-0 z-30 w-72 sm:w-80 rounded-2xl bg-white p-4 shadow-2xl border border-slate-200/80 dark:bg-slate-900 dark:border-slate-800 transition-transform duration-200 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs">
                    🦉
                  </span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    Sales Owl
                  </span>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-500">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>working</span>
                </div>
              </div>
              <div className="mt-2.5 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 leading-relaxed dark:bg-slate-800/60 dark:text-slate-300">
                I pulled this month&apos;s deals from HubSpot. Want me to keep this as a widget that updates every morning?
              </div>
              <div className="mt-3 flex items-center gap-2">
                <button
                  onClick={() => setWidgetStatus(widgetStatus === "added" ? "initial" : "added")}
                  className={`rounded-xl px-4 py-1.5 text-xs font-semibold text-white transition-all shadow-xs ${
                    widgetStatus === "added"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {widgetStatus === "added" ? "Widget Added ✓" : "Add widget"}
                </button>
                <button
                  onClick={() => setWidgetStatus(widgetStatus === "dismissed" ? "initial" : "dismissed")}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors"
                >
                  {widgetStatus === "dismissed" ? "Dismissed" : "Not now"}
                </button>
              </div>
            </div>

            {/* MAIN APPLICATION WINDOW FRAME */}
            <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl shadow-blue-500/10 dark:border-slate-800 dark:bg-slate-900">
              {/* Browser Window Title Bar */}
              <div className="relative flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/60">
                {/* Traffic lights */}
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                  <div className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                  <div className="h-3 w-3 rounded-full bg-[#27C93F]" />
                </div>
                {/* Centered Address Pill */}
                <Link
                  href="/dashboard"
                  title="Open live dashboard"
                  className="mx-auto flex items-center gap-1.5 rounded-full border border-slate-200/70 bg-white px-3.5 py-1 text-xs text-slate-500 transition-colors hover:border-blue-300 hover:text-blue-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-blue-400"
                >
                  <Globe className="h-3 w-3" />
                  <span className="font-mono text-[11px]">app.taskdeck.ai/dashboard</span>
                </Link>
                <div className="w-12" />
              </div>

              {/* Window Interior: Left Sidebar + Main Dashboard Canvas */}
              <div className="grid grid-cols-1 md:grid-cols-12 min-h-[480px]">
                
                {/* LEFT SIDEBAR (Col 3) */}
                <aside className="border-b md:border-b-0 md:border-r border-slate-100 p-4 md:col-span-3 dark:border-slate-800/80 space-y-4">
                  {/* Brand Header */}
                  <Link href="/dashboard" className="flex items-center gap-2.5 px-1 pt-1 group">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs group-hover:scale-105 transition-transform">
                      <LayoutGrid className="h-4 w-4" />
                    </div>
                    <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                      TaskDeck<span className="text-blue-600">.ai</span>
                    </span>
                  </Link>

                  {/* Workspace selector */}
                  <div className="flex items-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 dark:bg-blue-950/60 dark:text-blue-300">
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>Business</span>
                  </div>

                  {/* AGENTS Section */}
                  <div>
                    <div className="px-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                      AGENTS
                    </div>
                    <div className="mt-2 space-y-1">
                      {agents.map((agent) => (
                        <div
                          key={agent.id}
                          onClick={() => setSelectedAgent(agent.id)}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs transition-all ${
                            selectedAgent === agent.id
                              ? "bg-white text-slate-900 font-semibold shadow-xs border border-slate-200/80 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/50"
                          }`}
                        >
                          <span className={`flex h-6 w-6 items-center justify-center rounded-full ${agent.bgColor} text-xs`}>
                            {agent.avatar}
                          </span>
                          <span>{agent.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </aside>

                {/* MAIN DASHBOARD CANVAS (Col 9) */}
                <main className="p-4 sm:p-6 md:col-span-9 space-y-4">
                  {/* Greeting Header */}
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      Good morning, Alex
                    </h3>
                    <p className="text-xs text-slate-400 dark:text-slate-500">
                      Updated by your agents 4 min ago
                    </p>
                  </div>

                  {/* Top Row: Revenue Bar Chart (Left) + Quarterly Goal Donut (Right) */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    
                    {/* Revenue Card (8 cols) */}
                    <div className="sm:col-span-8 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800/80 dark:bg-slate-900/40">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Revenue · this month
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                          <TrendingUp className="h-3 w-3" /> 12.4%
                        </span>
                      </div>
                      <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                        $48,290
                      </div>

                      {/* 10 Smooth Rounded Bars matching image */}
                      <div className="mt-4 flex items-end justify-between gap-1.5 sm:gap-2 h-24 pt-2">
                        {[
                          { h: "h-7", active: false },
                          { h: "h-9", active: false },
                          { h: "h-8", active: false },
                          { h: "h-12", active: false },
                          { h: "h-11", active: false },
                          { h: "h-14", active: false },
                          { h: "h-16", active: false },
                          { h: "h-18", active: false },
                          { h: "h-19", active: false },
                          { h: "h-24", active: true },
                        ].map((bar, i) => (
                          <div
                            key={i}
                            className={`w-full rounded-xl transition-all duration-300 ${bar.h} ${
                              bar.active
                                ? "bg-linear-to-b from-blue-500 to-blue-600 shadow-md shadow-blue-500/30"
                                : "bg-blue-100/80 hover:bg-blue-200 dark:bg-blue-950/60 dark:hover:bg-blue-900/60"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Quarterly Goal Circular Progress Card (4 cols) */}
                    <div className="sm:col-span-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 sm:p-5 dark:border-slate-800/80 dark:bg-slate-900/40 flex flex-col items-center justify-center">
                      <div className="relative flex items-center justify-center">
                        <svg className="h-24 w-24 -rotate-90 transform" viewBox="0 0 100 100">
                          {/* Background Track Circle */}
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            className="stroke-slate-200/80 dark:stroke-slate-800"
                            strokeWidth="8"
                            fill="none"
                          />
                          {/* Vibrant Blue 73% Progress Stroke */}
                          <circle
                            cx="50"
                            cy="50"
                            r="36"
                            className="stroke-blue-600"
                            strokeWidth="8"
                            fill="none"
                            strokeDasharray="226.19"
                            strokeDashoffset="61.07"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="absolute text-lg font-bold text-slate-900 dark:text-white">
                          73%
                        </span>
                      </div>
                      <span className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                        Quarterly goal
                      </span>
                    </div>
                  </div>

                  {/* Bottom Row: Needs a reply (Left) + Today Checklist (Right) */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    
                    {/* Needs a reply (6 cols) */}
                    <div className="sm:col-span-6 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800/80 dark:bg-slate-900/40">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 pb-2">
                        <Mail className="h-3.5 w-3.5" />
                        <span>Needs a reply</span>
                      </div>
                      <div className="space-y-2.5 pt-1 text-xs">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Priya · Acme
                            </span>
                          </div>
                          <span className="text-slate-400 dark:text-slate-500">
                            Contract redlines
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Daniel · Stripe
                            </span>
                          </div>
                          <span className="text-slate-400 dark:text-slate-500">
                            Invoice question
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                            <span className="font-semibold text-slate-800 dark:text-slate-200">
                              Mei · Linear
                            </span>
                          </div>
                          <span className="text-slate-400 dark:text-slate-500">
                            Demo next week?
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Today Checklist (6 cols) */}
                    <div className="sm:col-span-6 rounded-2xl border border-slate-100 bg-slate-50/50 p-4 dark:border-slate-800/80 dark:bg-slate-900/40">
                      <div className="text-xs font-medium text-slate-500 dark:text-slate-400 pb-2">
                        Today
                      </div>
                      <div className="space-y-2 pt-1 text-xs">
                        {tasks.map((task) => (
                          <div
                            key={task.id}
                            onClick={() => toggleTask(task.id)}
                            className="flex cursor-pointer items-center gap-2"
                          >
                            {task.done ? (
                              <div className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-white">
                                <Check className="h-2.5 w-2.5" />
                              </div>
                            ) : (
                              <div className="h-4 w-4 rounded-full border border-slate-300 dark:border-slate-600" />
                            )}
                            <span
                              className={`${
                                task.done
                                  ? "line-through text-slate-400 dark:text-slate-500"
                                  : "text-slate-700 dark:text-slate-200 font-medium"
                              }`}
                            >
                              {task.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </main>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Core Architectural Pillars */}
      <section id="features" className="border-t border-border bg-card py-20 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Core Capabilities
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
              Engineered for Complete Agent Autonomy
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground">
              A comprehensive stack combining model choice, cloud browser execution, and intelligent UI synthesis.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="group rounded-2xl border border-border bg-muted/30 p-6 transition-all hover:border-blue-400 hover:bg-card hover:shadow-xl hover:shadow-blue-500/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                Multi-Model BYOK Freedom
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Connect your existing subscriptions for Anthropic Claude, OpenAI ChatGPT, Cursor, or local Ollama instances with zero token markups.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
                <span>Bring Your Own Key</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Feature 2 */}
            <div className="group rounded-2xl border border-border bg-muted/30 p-6 transition-all hover:border-blue-400 hover:bg-card hover:shadow-xl hover:shadow-blue-500/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                AI Agent Core &amp; Memory
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Each agent possesses persistent contextual memory, hierarchical task orchestration, and background cron schedules to execute recurring workflows unattended.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Memory + Cron Scheduler</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Feature 3 */}
            <div className="group rounded-2xl border border-border bg-muted/30 p-6 transition-all hover:border-blue-400 hover:bg-card hover:shadow-xl hover:shadow-blue-500/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-600 text-white shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                Cloud Browser Automation
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Empower your agents with a sandboxed cloud browser to search the web, traverse complex SPAs, fill out forms, bypass API limitations, and extract live data.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400">
                <span>Playwright &amp; Puppeteer Ready</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Feature 4 */}
            <div className="group rounded-2xl border border-border bg-muted/30 p-6 transition-all hover:border-blue-400 hover:bg-card hover:shadow-xl hover:shadow-blue-500/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-700 text-white shadow-md shadow-blue-600/20 group-hover:scale-105 transition-transform">
                <Mail className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                External Tools &amp; Integrations
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Connect your personal workflows to Gmail for email triage, Google Calendar for schedules, custom REST/GraphQL APIs, and PostgreSQL databases.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-blue-700 dark:text-blue-400">
                <span>OAuth &amp; Secure Token Vault</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Feature 5 */}
            <div className="group rounded-2xl border border-border bg-muted/30 p-6 transition-all hover:border-blue-400 hover:bg-card hover:shadow-xl hover:shadow-blue-500/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-500/20 group-hover:scale-105 transition-transform">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                Widget Recommendation Engine
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                TaskDeck detects recurring tasks and automatically suggests 2–3 visual widget layouts (Bar Charts, Donut Charts, Metric KPIs) that compile right into your UI.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-purple-600 dark:text-purple-400">
                <span>Automated UI Synthesis</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>

            {/* Feature 6 */}
            <div className="group rounded-2xl border border-border bg-muted/30 p-6 transition-all hover:border-blue-400 hover:bg-card hover:shadow-xl hover:shadow-blue-500/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white shadow-md shadow-teal-500/20 group-hover:scale-105 transition-transform">
                <LayoutGrid className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-foreground">
                Drag-and-Drop Canvas &amp; Agent Pages
              </h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                Freely arrange widgets on your main dashboard canvas. The same widgets synchronize into the dedicated agent view alongside a live interactive chat stream.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400">
                <span>Dual Synced Workspaces</span>
                <ChevronRight className="h-3 w-3" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Step Lifecycle Section with Smooth Scrolling Target */}
      <section id="workflow" className="py-20 bg-background scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
              End-to-End Flow
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
              The 7-Step TaskDeck Lifecycle
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-muted-foreground">
              Follow how an instruction transforms from natural language prompt into an autonomous dashboard widget.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                title: "Create Agent",
                desc: "Define agent persona, custom avatar, instructions, and permission boundaries.",
                icon: Bot,
                color: "text-blue-600 dark:text-blue-400",
              },
              {
                step: "02",
                title: "Connect Model",
                desc: "Select BYOK (Claude, GPT-4o, Cursor, Ollama) or default to platform quota.",
                icon: Cpu,
                color: "text-indigo-600 dark:text-indigo-400",
              },
              {
                step: "03",
                title: "Chat & Automate",
                desc: "Instruct via chat or set recurring cron schedules for automated execution.",
                icon: Clock,
                color: "text-sky-600 dark:text-sky-400",
              },
              {
                step: "04",
                title: "Tools & Browser",
                desc: "Dispatches to Gmail, Calendar, APIs, or executes live cloud browser scripts.",
                icon: Globe,
                color: "text-teal-600 dark:text-teal-400",
              },
              {
                step: "05",
                title: "Recommend Widgets",
                desc: "Engine analyzes repetitive tasks and offers Bar, Donut, and Metric designs.",
                icon: Sparkles,
                color: "text-purple-600 dark:text-purple-400",
              },
              {
                step: "06",
                title: "Add to Dashboard",
                desc: "Selected widget mounts onto the customizable, draggable main dashboard.",
                icon: LayoutGrid,
                color: "text-blue-600 dark:text-blue-400",
              },
              {
                step: "07",
                title: "Agent Workspace",
                desc: "Same widgets mirror into the agent view with an integrated live chat interface.",
                icon: LayoutGrid,
                color: "text-indigo-600 dark:text-indigo-400",
              },
              {
                step: "★",
                title: "Continuous Feedback",
                desc: "Real-time bi-directional sync keeps data fresh and agents accountable.",
                icon: CheckCircle2,
                color: "text-emerald-600 dark:text-emerald-400",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="relative rounded-xl border border-border bg-card p-5 shadow-2xs transition-all hover:border-blue-400 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    STEP {item.step}
                  </span>
                  <item.icon className={`h-5 w-5 ${item.color}`} />
                </div>
                <h4 className="mt-3 text-base font-bold text-foreground">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Showcase Section with Smooth Scrolling Target */}
      <section id="architecture" className="border-t border-border bg-card py-20 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
            <div className="max-w-xl">
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                System Specs
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl text-foreground">
                Detailed Architecture &amp; Execution Diagrams
              </h2>
              <p className="mt-4 text-base text-muted-foreground leading-relaxed">
                TaskDeck is documented with full sequence flowcharts, technical specs, and a visual system architecture diagram available right inside the repository.
              </p>
              <div className="mt-6 space-y-3">
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Documented in <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-blue-600 dark:text-blue-400">docs/docs.md</code></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Sequence charts in <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-blue-600 dark:text-blue-400">docs/flow.md</code></span>
                </div>
                <div className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle2 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Visual diagram at <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-blue-600 dark:text-blue-400">docs/architecture-diagram.png</code></span>
                </div>
              </div>
            </div>

            {/* Architecture Card Preview */}
            <div className="w-full lg:max-w-lg">
              <div className="overflow-hidden rounded-2xl border border-border bg-muted/30 p-2 shadow-xl">
                <div className="relative rounded-xl border border-border bg-card p-6">
                  <div className="flex items-center justify-between border-b border-border pb-4">
                    <span className="font-semibold text-foreground flex items-center gap-2 text-sm">
                      <Database className="h-4 w-4 text-blue-600" />
                      TaskDeck High-Level Schema
                    </span>
                    <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                      Postgres + Drizzle
                    </span>
                  </div>
                  <div className="mt-4 space-y-2.5 text-xs font-mono">
                    <div className="rounded bg-muted/60 p-2 text-foreground">
                      <span className="text-blue-600 font-semibold">agents:</span> (id, userId, name, modelProvider, systemPrompt, status)
                    </div>
                    <div className="rounded bg-muted/60 p-2 text-foreground">
                      <span className="text-indigo-600 font-semibold">agent_tools:</span> (id, agentId, toolType [gmail, browser, api], credentials)
                    </div>
                    <div className="rounded bg-muted/60 p-2 text-foreground">
                      <span className="text-sky-600 font-semibold">agent_schedules:</span> (id, agentId, cronExpression, taskInstructions)
                    </div>
                    <div className="rounded bg-muted/60 p-2 text-foreground">
                      <span className="text-purple-600 font-semibold">widgets:</span> (id, userId, agentId, widgetType, configJson, layoutGrid)
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-20 bg-background">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-700 via-blue-600 to-indigo-600 px-6 py-14 text-center text-white shadow-2xl sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-2xl" />

            <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-5xl">
              Ready to Orchestrate Your AI Fleet?
            </h2>
            <p className="relative mx-auto mt-4 max-w-2xl text-base text-blue-100 sm:text-lg">
              Start building autonomous agents, scheduling browser workflows, and synthesizing dynamic widgets in minutes.
            </p>
            <div className="relative mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/dashboard"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-8 text-sm font-bold text-blue-700 shadow-md transition-all hover:bg-blue-50 active:scale-[0.98]"
              >
                {isAuthenticated ? "Go to Dashboard →" : "Get Started Free →"}
              </Link>
              {!isAuthenticated && (
                <Link
                  href="/sign-in"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-8 text-sm font-semibold text-white backdrop-blur-xs transition-all hover:bg-white/20"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer with App's Favicon as Logo */}
      <footer className="border-t border-border bg-card py-12 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
            {/* Logo with App's Favicon */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-blue-600/10 p-0.5">
                <Image
                  src="/favicon.svg"
                  alt="TaskDeck Favicon Logo"
                  width={32}
                  height={32}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="text-lg font-bold tracking-tight text-foreground">
                TaskDeck
              </span>
            </div>

            {/* Maker Attribution - Made by Vivek */}
            <div className="text-center sm:text-left">
              <p className="text-sm font-medium text-muted-foreground">
                Crafted with <span className="text-blue-600 dark:text-blue-400 font-bold">💙</span> by{" "}
                <span className="font-bold text-foreground">Vivek</span>
              </p>
            </div>

            {/* Quick Links */}
            <div className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
              <a href="#hero-preview" className="hover:text-blue-600 dark:hover:text-blue-400">
                Preview
              </a>
              <a href="#features" className="hover:text-blue-600 dark:hover:text-blue-400">
                Features
              </a>
              <a href="#workflow" className="hover:text-blue-600 dark:hover:text-blue-400">
                Flow
              </a>
              <a href="#architecture" className="hover:text-blue-600 dark:hover:text-blue-400">
                Architecture
              </a>
              <Link href="/dashboard" className="font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                Dashboard
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}