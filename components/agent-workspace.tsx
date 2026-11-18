"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { AgentAvatar } from "@/components/agent-avatar";
import {
  MessageSquare,
  Paperclip,
  Send,
  Settings,
  Calendar,
  ChevronRight,
  ExternalLink,
  Globe,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Lock,
  Shield,
  FileText,
  User,
  Clock,
  CheckCircle2,
  X,
} from "lucide-react";

export interface AgentWorkspaceProps {
  agent: {
    id: string;
    name: string;
    avatar?: string | null;
    color?: string | null;
    model?: string;
    systemPrompt?: string | null;
    status?: string;
  };
  user: {
    name?: string | null;
    email: string;
    image?: string | null;
  };
}

interface ChatMessage {
  id: string;
  sender: "user" | "agent";
  text: string;
  timestamp: string;
}

interface ScheduleItem {
  id: string;
  date: string;
  time: string;
  task: string;
  status: "Success" | "Completed";
  runtime: string;
  recordsExtracted: number;
}

export function AgentWorkspace({ agent, user }: AgentWorkspaceProps) {
  const activeColor = agent.color || "#2563EB";

  // Conversation history state initialized with wireframe mockup messages
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg_1",
      sender: "user",
      text: "Can you research the latest trends in AI agents for 2025?",
      timestamp: "10:24 AM",
    },
    {
      id: "msg_2",
      sender: "agent",
      text: "Sure! I'll research the latest trends in AI agents for 2025, including key developments, popular use cases, and notable tools. I'll compile a concise summary for you shortly.",
      timestamp: "10:24 AM",
    },
    {
      id: "msg_3",
      sender: "user",
      text: "Great, also include a few source links.",
      timestamp: "10:25 AM",
    },
    {
      id: "msg_4",
      sender: "agent",
      text: "Got it! I'm working on a summary of the key trends in AI agents for 2025 and will include a few reliable source links. Here's what I'll cover:\n• Top trends and predictions\n• Real-world use cases\n• Notable platforms and tools\n• Source links for further reading",
      timestamp: "10:25 AM",
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showBrowserModal, setShowBrowserModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Schedule history items matching image
  const scheduleHistory: ScheduleItem[] = [
    {
      id: "sch_1",
      date: "Jan 20, 2025",
      time: "9:00 AM",
      task: "Auto research (weekly)",
      status: "Success",
      runtime: "14.2s",
      recordsExtracted: 28,
    },
    {
      id: "sch_2",
      date: "Jan 13, 2025",
      time: "9:00 AM",
      task: "Auto research (weekly)",
      status: "Success",
      runtime: "12.8s",
      recordsExtracted: 31,
    },
    {
      id: "sch_3",
      date: "Jan 6, 2025",
      time: "9:00 AM",
      task: "Auto research (weekly)",
      status: "Success",
      runtime: "15.1s",
      recordsExtracted: 24,
    },
  ];

  // Handle sending new prompt
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isTyping) return;

    const userText = inputPrompt.trim();
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // 1. Append user message
    const newMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: "user",
      text: userText,
      timestamp: timeString,
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputPrompt("");
    setIsTyping(true);

    // 2. Simulate realistic agent response after brief delay
    setTimeout(() => {
      const agentReply: ChatMessage = {
        id: `agt_${Date.now()}`,
        sender: "agent",
        text: `I've analyzed your request: "${userText}".\n\nI dispatched a task to the Cloud Browser to gather fresh data. Everything is synchronized with your dashboard and ready for widget generation. Let me know if you would like me to compile this into a deck widget!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, agentReply]);
      setIsTyping(false);
    }, 900);
  };

  return (
    <div className="flex h-full w-full flex-col lg:flex-row gap-5 overflow-hidden">
      {/* ======================================================== */}
      {/* 1. CHAT UI CONTAINER (LEFT / CENTER COLUMN)              */}
      {/* ======================================================== */}
      <section className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-colors">
        {/* Chat Header Bar */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-muted/30 px-5">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <span className="font-bold text-foreground text-sm tracking-tight">Chat</span>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-medium text-foreground">{agent.name}</span>
            <span className="text-muted-foreground/60">•</span>
            <span className="font-mono text-[11px]">{agent.model || "Kimi"}</span>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {messages.map((msg) => {
            const isUser = msg.sender === "user";

            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {/* Agent Avatar on Left */}
                {!isUser && (
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border shadow-2xs"
                    style={{
                      borderColor: `${activeColor}40`,
                      backgroundColor: `${activeColor}15`,
                    }}
                  >
                    <AgentAvatar avatar={agent.avatar} color={activeColor} className="h-5 w-5" />
                  </div>
                )}

                {/* Message Bubble */}
                <div
                  className={`relative max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed shadow-xs transition-all ${
                    isUser
                      ? "rounded-br-xs bg-blue-50/80 text-foreground border border-blue-200/80 dark:border-blue-900/60 dark:bg-blue-950/40"
                      : "rounded-bl-xs bg-muted/40 text-foreground border border-border"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                  <span
                    className={`mt-1.5 block text-[10px] text-muted-foreground ${
                      isUser ? "text-right" : "text-left"
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {/* User Avatar on Right */}
                {isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white text-[11px] font-bold shadow-2xs overflow-hidden">
                    {user.image ? (
                      <Image
                        src={user.image}
                        alt="User"
                        width={32}
                        height={32}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2.5">
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  borderColor: `${activeColor}40`,
                  backgroundColor: `${activeColor}15`,
                }}
              >
                <AgentAvatar avatar={agent.avatar} color={activeColor} className="h-5 w-5" />
              </div>
              <div className="rounded-2xl rounded-bl-xs border border-border bg-muted/40 px-4 py-2.5 shadow-xs">
                <div className="flex items-center gap-1.5">
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce" />
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                  <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Bottom Prompt Input Form */}
        <form
          onSubmit={handleSendMessage}
          className="border-t border-border bg-card p-3 sm:p-4"
        >
          <div className="relative flex items-center rounded-2xl border border-border bg-background px-3 py-1.5 shadow-2xs transition-all focus-within:border-blue-600 focus-within:ring-2 focus-within:ring-blue-600/20">
            {/* Attachment Button */}
            <button
              type="button"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              title="Attach context or files"
            >
              <Paperclip className="h-4 w-4" />
            </button>

            {/* Prompt Input */}
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder={`Type a message to ${agent.name}...`}
              className="flex-1 bg-transparent px-3 py-1.5 text-xs sm:text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputPrompt.trim() || isTyping}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs transition-all hover:bg-blue-700 active:scale-95 disabled:opacity-40"
              title="Send Prompt"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      </section>

      {/* ======================================================== */}
      {/* 2. AGENT DETAILS & SIDEBAR (RIGHT COLUMN)                */}
      {/* ======================================================== */}
      <aside className="w-full lg:w-96 flex flex-col gap-4 overflow-y-auto">
        
        {/* SECTION 1: Agent Configuration Card */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
          {/* Header */}
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <Settings className="h-4 w-4 text-blue-600" />
            <span>Agent Configuration</span>
          </div>

          {/* Agent Banner Card */}
          <div className="flex items-center gap-3.5 rounded-xl border border-border/70 bg-muted/30 p-3">
            {/* Large Avatar */}
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border shadow-xs"
              style={{
                borderColor: `${activeColor}60`,
                backgroundColor: `${activeColor}15`,
              }}
            >
              <AgentAvatar avatar={agent.avatar} color={activeColor} className="h-8 w-8" />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground text-sm truncate">{agent.name}</h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Active
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground truncate font-mono">
                Model: {agent.model || "Kimi"}
              </p>
            </div>
          </div>

          {/* Instructions Box */}
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground mb-2">
              <FileText className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Instructions</span>
            </div>
            <div className="rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground leading-relaxed">
              {agent.systemPrompt ? (
                <p className="line-clamp-4">{agent.systemPrompt}</p>
              ) : (
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded-full bg-blue-200/60 dark:bg-blue-950/60" />
                  <div className="h-2 w-4/5 rounded-full bg-blue-200/50 dark:bg-blue-950/40" />
                  <div className="h-2 w-3/5 rounded-full bg-blue-100/40 dark:bg-blue-950/30" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 2: Cloud Browser Preview Card */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3.5">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Globe className="h-4 w-4 text-blue-600" />
              <span>Cloud Browser Preview</span>
            </div>
          </div>

          {/* Mini Window Preview */}
          <div className="relative overflow-hidden rounded-xl border border-border bg-background p-3 shadow-2xs">
            {/* Browser Top Bar with 3 Dots */}
            <div className="flex items-center justify-between border-b border-border/80 pb-2 mb-2">
              <div className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-rose-400" />
                <div className="h-2 w-2 rounded-full bg-amber-400" />
                <div className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>
              <span className="font-mono text-[9px] text-muted-foreground truncate max-w-[120px]">
                headless://chromium
              </span>
            </div>

            {/* Mock Page Content Layout matching image */}
            <div className="grid grid-cols-12 gap-2 py-1 items-center">
              <div className="col-span-7 h-16 rounded-lg bg-blue-100/60 dark:bg-blue-950/40 flex items-center justify-center">
                <Globe className="h-6 w-6 text-blue-400/80" />
              </div>
              <div className="col-span-5 flex flex-col justify-between space-y-1.5">
                <div className="h-2.5 w-full rounded bg-muted" />
                <div className="h-2 w-3/4 rounded bg-muted" />
                <div className="h-2 w-1/2 rounded bg-blue-600/30" />
              </div>
            </div>

            {/* View Browser Button */}
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => setShowBrowserModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:bg-muted transition-colors shadow-2xs"
              >
                <ExternalLink className="h-3 w-3 text-blue-600" />
                <span>View Browser</span>
              </button>
            </div>
          </div>
        </div>

        {/* SECTION 3: Schedule History Card */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Calendar className="h-4 w-4 text-blue-600" />
              <span>Schedule History</span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Past schedules and automations for this agent.
            </p>
          </div>

          {/* Schedule List matching image */}
          <div className="space-y-2">
            {scheduleHistory.map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedSchedule(item)}
                className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-background p-2.5 text-xs transition-colors hover:border-blue-400 hover:bg-muted/30"
              >
                <div className="flex items-center gap-2 truncate">
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate text-foreground font-medium">
                    {item.date}, {item.time} — {item.task}
                  </span>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ======================================================== */}
      {/* 3. MODAL: FULL CLOUD BROWSER VIEW                        */}
      {/* ======================================================== */}
      {showBrowserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            {/* Browser Window Title Bar */}
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-muted/40 px-4">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <div className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <div className="h-3 w-3 rounded-full bg-[#27C93F]" />
                <div className="ml-3 flex items-center gap-1.5 text-muted-foreground">
                  <ArrowLeft className="h-3.5 w-3.5 cursor-pointer hover:text-foreground" />
                  <ArrowRight className="h-3.5 w-3.5 cursor-pointer hover:text-foreground" />
                  <RefreshCw className="h-3 w-3 cursor-pointer hover:text-foreground ml-1" />
                </div>
              </div>

              {/* URL Address Bar */}
              <div className="flex items-center gap-2 rounded-full border border-border bg-background px-4 py-1 text-xs text-muted-foreground w-1/2 justify-center shadow-2xs font-mono">
                <Lock className="h-3 w-3 text-emerald-600" />
                <span className="truncate">https://research.taskdeck.ai/trends-2025</span>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowBrowserModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Browser Viewport Simulation */}
            <div className="flex-1 overflow-y-auto bg-background p-6 space-y-6">
              {/* Telemetry banner */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 p-3 text-xs text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <span className="font-semibold">Sandboxed Chromium Session #playwright-8834</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span>Status: 200 OK</span>
                  <span>Latency: 48ms</span>
                  <span>DOM Ready: 610ms</span>
                </div>
              </div>

              {/* Simulated Page Content */}
              <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
                <span className="rounded-md bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  Live Scraping Target
                </span>
                <h2 className="text-xl font-bold tracking-tight text-foreground">
                  State of AI Agents in 2025: Autonomous Multi-Modal Operations
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Autonomous agents have evolved beyond basic conversational bots. Key architectures combine persistent memory graphs, sandboxed headless cloud browsers for end-to-end task execution, and dynamic widget synthesis for real-time monitoring.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="rounded-lg border border-border p-3">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Key Finding 1</span>
                    <p className="mt-1 text-xs font-semibold text-foreground">Browser Automation Adoption +240%</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Key Finding 2</span>
                    <p className="mt-1 text-xs font-semibold text-foreground">BYOK Model Hybrid Orchestration</p>
                  </div>
                  <div className="rounded-lg border border-border p-3">
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">Key Finding 3</span>
                    <p className="mt-1 text-xs font-semibold text-foreground">Automated Widget UI Generation</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. MODAL: SCHEDULE HISTORY DETAIL                        */}
      {/* ======================================================== */}
      {selectedSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                <h3 className="font-bold text-foreground text-sm">Schedule Execution Details</h3>
              </div>
              <button
                onClick={() => setSelectedSchedule(null)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Execution Date:</span>
                <span className="font-semibold text-foreground">{selectedSchedule.date}, {selectedSchedule.time}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Task:</span>
                <span className="font-semibold text-foreground">{selectedSchedule.task}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Execution Status:</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {selectedSchedule.status}
                </span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Total Runtime:</span>
                <span className="font-mono text-foreground">{selectedSchedule.runtime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Extracted Records:</span>
                <span className="font-semibold text-foreground">{selectedSchedule.recordsExtracted} items processed</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedSchedule(null)}
                className="rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}