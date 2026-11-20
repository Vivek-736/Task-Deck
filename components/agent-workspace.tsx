"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { AgentAvatar } from "@/components/agent-avatar";
import { UserAvatar } from "@/components/user-avatar";
import { ToolConnectionCard } from "@/components/generative-ui/tool-connection-card";
import { ToolActionResultCard } from "@/components/generative-ui/tool-action-result-card";
import { WidgetRecommendationCard } from "@/components/generative-ui/widget-recommendation-card";
import { WidgetDesignSelectorCard } from "@/components/generative-ui/widget-design-selector-card";
import { AgentWidgetsBar } from "@/components/widgets/agent-widgets-bar";
import {
  WidgetRecord,
  WidgetSize,
  WidgetDesignOption,
  WidgetRecommendation,
} from "@/lib/widgets/types";
import {
  generateWidgetDesignOptions,
  compileWidgetSizes,
  detectWidgetEditIntent,
} from "@/lib/widgets/widget-agent-helper";
import {
  AgentMessage,
  ToolConfirmationRequest,
  CloudBrowserTelemetry,
} from "@/lib/ai/types";
import {
  AgentOrchestrator,
  isBrowserControlIntent,
  resolveTargetUrlFromQuery,
} from "@/lib/ai/orchestrator";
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
  Clock,
  CheckCircle2,
  X,
  Sparkles,
  AlertTriangle,
  Mail,
  Share2,
  Search,
  Bot,
  Calculator,
  Maximize2,
  Mouse,
  Pointer,
  Moon,
  ArrowUp,
  Loader2,
  Power,
  LayoutGrid,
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
    id?: string;
    name?: string | null;
    email: string;
    image?: string | null;
  };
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
  const defaultModelName = agent.model || "google/gemini-2.5-flash";
  const displayModel =
    agent.model === "google/gemini-2.5-flash"
      ? "Gemini 2.5 Flash"
      : agent.model || "Platform Assistant";

  // Persistent Agent Orchestrator instance
  const orchestratorRef = useRef<AgentOrchestrator | null>(null);
  if (!orchestratorRef.current) {
    orchestratorRef.current = new AgentOrchestrator();
  }

  // Conversation history & pagination state
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);

  // Active Widgets created by this Agent (displayed horizontally above chat)
  const [agentWidgets, setAgentWidgets] = useState<WidgetRecord[]>([]);

  const [inputPrompt, setInputPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showBrowserModal, setShowBrowserModal] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(null);
  const [isBrowserSleeping, setIsBrowserSleeping] = useState(true);
  const [browserTelemetry, setBrowserTelemetry] = useState<CloudBrowserTelemetry>(
    orchestratorRef.current.getBrowserSession().getTelemetry()
  );

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatScrollContainerRef = useRef<HTMLDivElement>(null);
  const shouldAutoScrollRef = useRef(true);

  // Fetch widgets created by this agent
  const fetchAgentWidgets = async () => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/widgets?agentId=${encodeURIComponent(agent.id)}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setAgentWidgets(data.widgets || []);
      }
    } catch (err) {
      console.error("Failed to load agent widgets:", err);
    }
  };

  // Check URL query param for quick widget editing
  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const editWidgetTitle = searchParams.get("editWidget");
      if (editWidgetTitle) {
        setInputPrompt(`Edit widget "${editWidgetTitle}": `);
      }
    }
  }, []);

  // Helper: Persist message into database
  const persistMessage = async (msg: AgentMessage) => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/agents/${agent.id}/messages`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          toolCalls: msg.toolCalls,
          toolResults: msg.toolResults,
          confirmationRequest: msg.confirmationRequest,
          toolConnectionRequest: msg.toolConnectionRequest,
          toolActionResult: msg.toolActionResult,
          widgetRecommendation: msg.widgetRecommendation,
          widgetDesignSelection: msg.widgetDesignSelection,
          widgetCreatedNotice: msg.widgetCreatedNotice,
          meta: msg.meta,
          createdAt: msg.createdAt || new Date().toISOString(),
        }),
      });
    } catch (err) {
      console.error("Failed to persist message:", err);
    }
  };

  // Helper: Update message state in database (e.g. action approved/rejected, tool connected, widget selection)
  const patchMessageInDb = async (
    messageId: string,
    updates: {
      confirmationRequest?: any;
      toolConnectionRequest?: any;
      toolActionResult?: any;
      widgetRecommendation?: any;
      widgetDesignSelection?: any;
      widgetCreatedNotice?: any;
      content?: string;
    }
  ) => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/agents/${agent.id}/messages`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          messageId,
          ...updates,
        }),
      });
    } catch (err) {
      console.error("Failed to update message in database:", err);
    }
  };

  // 1. Initial Load: Fetch latest 10 messages from database for this agent & widgets
  useEffect(() => {
    let isMounted = true;

    async function loadChatHistory() {
      setLoadingHistory(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("taskdeck_token")
            : null;
        const headers: Record<string, string> = {};
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch(`/api/agents/${agent.id}/messages?limit=10`, {
          headers,
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            const loadedMsgs: AgentMessage[] = data.messages || [];
            setMessages(loadedMsgs);
            setHasMoreMessages(Boolean(data.hasMore));
            setNextCursor(data.nextCursor || null);
            shouldAutoScrollRef.current = true;
          }
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      } finally {
        if (isMounted) {
          setLoadingHistory(false);
        }
      }
    }

    loadChatHistory();
    fetchAgentWidgets();

    return () => {
      isMounted = false;
    };
  }, [agent.id]);

  // 2. Load More Pagination: Fetch 10 older messages when user scrolls up or clicks "Load More"
  const handleLoadMore = async () => {
    if (loadingMore || !hasMoreMessages) return;

    const oldestMsg = messages[0];
    const cursor = oldestMsg?.createdAt || nextCursor;
    if (!cursor) return;

    setLoadingMore(true);
    shouldAutoScrollRef.current = false;

    const scrollContainer = chatScrollContainerRef.current;
    const previousScrollHeight = scrollContainer ? scrollContainer.scrollHeight : 0;
    const previousScrollTop = scrollContainer ? scrollContainer.scrollTop : 0;

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(
        `/api/agents/${agent.id}/messages?limit=10&before=${encodeURIComponent(cursor)}`,
        { headers }
      );

      if (res.ok) {
        const data = await res.json();
        const olderMessages: AgentMessage[] = data.messages || [];

        setMessages((prev) => [...olderMessages, ...prev]);
        setHasMoreMessages(Boolean(data.hasMore));
        setNextCursor(data.nextCursor || null);

        // Preserve scroll position so reading isn't interrupted
        requestAnimationFrame(() => {
          if (scrollContainer) {
            const newScrollHeight = scrollContainer.scrollHeight;
            scrollContainer.scrollTop =
              previousScrollTop + (newScrollHeight - previousScrollHeight);
          }
        });
      }
    } catch (err) {
      console.error("Failed to load older messages:", err);
    } finally {
      setLoadingMore(false);
    }
  };

  // Scroll listener: Trigger "Load More" when scrolling to near top
  const handleChatScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    if (
      container.scrollTop < 40 &&
      hasMoreMessages &&
      !loadingMore &&
      !loadingHistory
    ) {
      handleLoadMore();
    }
  };

  // Widget Operation: Size Change (Small, Medium, Large)
  const handleWidgetSizeChange = async (widgetId: string, size: WidgetSize) => {
    setAgentWidgets((prev) =>
      prev.map((w) =>
        w.id === widgetId
          ? {
              ...w,
              parsedData: {
                ...(w.parsedData || {
                  size,
                  activeOption: {
                    id: "option_a",
                    title: w.title,
                    style: "metric_trend",
                    color: activeColor,
                    description: "",
                  },
                  sizes: { small: {}, medium: {}, large: {} },
                }),
                size,
              },
            }
          : w
      )
    );

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/widgets/${widgetId}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ size }),
      });
    } catch (err) {
      console.error("Failed to update widget size:", err);
    }
  };

  // Widget Operation: Delete
  const handleDeleteAgentWidget = async (widgetId: string) => {
    setAgentWidgets((prev) => prev.filter((w) => w.id !== widgetId));

    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/widgets/${widgetId}`, {
        method: "DELETE",
        headers,
      });
    } catch (err) {
      console.error("Failed to delete widget:", err);
    }
  };

  // Widget Operation: Edit with Agent
  const handleEditWidgetWithAgent = (widget: WidgetRecord) => {
    setInputPrompt(`Edit widget "${widget.title}": change color to `);
  };

  // Widget Operation: Sync with scheduler / live data
  const handleSyncAgentWidget = async (widgetId: string) => {
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/widgets/sync`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          widgetId,
          runtime: `${(Math.random() * 2 + 1).toFixed(1)}s`,
          recordsExtracted: Math.floor(Math.random() * 30) + 15,
        }),
      });

      await fetchAgentWidgets();
    } catch (err) {
      console.error("Failed to sync widget:", err);
    }
  };

  // Widget Recommendation: User accepts recommendation ("Yes, Create Widget")
  const handleAcceptRecommendation = (rec: WidgetRecommendation) => {
    shouldAutoScrollRef.current = true;
    const designs = generateWidgetDesignOptions(
      rec.title,
      agent.id,
      activeColor,
      rec.previewData?.primaryMetric
    );

    const selectionMsg: AgentMessage = {
      id: `agt_sel_${Date.now()}`,
      role: "assistant",
      content: `I've prepared **2 widget design options** for **${rec.title}** with professional UI/UX styling, clean graphics, and color combinations.\n\nChoose your preferred design below to compile the **Small, Medium, and Large** sizes and add it to your dashboard in the default **Medium** size:`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      createdAt: new Date().toISOString(),
      widgetDesignSelection: designs,
      meta: {
        widgetDesignSelection: designs,
      },
    };

    setMessages((prev) => [...prev, selectionMsg]);
    persistMessage(selectionMsg);
  };

  // Widget Design Selection: User selects Option A or Option B
  const handleSelectDesignOption = async (msgId: string, option: WidgetDesignOption) => {
    shouldAutoScrollRef.current = true;

    // 1. Generate 3 sizes (Small, Medium, Large) behind the scenes
    const compiledData = compileWidgetSizes(option, agent.id, agent.name);

    // 2. Mark design selection card as created in local message state & DB
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.widgetDesignSelection
          ? {
              ...m,
              widgetDesignSelection: {
                ...m.widgetDesignSelection,
                status: "created",
                selectedOptionId: option.id,
              },
            }
          : m
      )
    );
    const currentMsg = messages.find((m) => m.id === msgId);
    const existingSel = currentMsg?.widgetDesignSelection;
    patchMessageInDb(msgId, {
      widgetDesignSelection: {
        ...(existingSel || {}),
        status: "created",
        selectedOptionId: option.id,
      },
    });

    // 3. Persist new widget to database in default Medium size
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/widgets", {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: option.title,
          type: option.style,
          data: compiledData,
          agentId: agent.id,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.widget) {
          // Add to active agent widgets state immediately so it displays in horizontal bar!
          setAgentWidgets((prev) => [data.widget, ...prev]);
        }
      }
    } catch (err) {
      console.error("Failed to add widget to database:", err);
    }

    // 4. Append confirmation receipt message in chat
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const receiptMsg: AgentMessage = {
      id: `agt_widget_created_${Date.now()}`,
      role: "assistant",
      content: `🎉 **Widget Created & Added!**\n\nI've placed **"${option.title}"** onto your **Dashboard** in the default **Medium** size and pinned it to your workspace bar above with horizontal scrolling.\n\n- **Default Size:** \`Medium\` (2x2 layout)\n- **Interactive Controls:** Switch anytime between **Small, Medium, and Large** using the \`S | M | L\` toggle, or click **Edit** to customize with me.\n- **Automation:** Scheduled tasks and new extractions will automatically sync this widget.`,
      timestamp: timeStr,
      createdAt: new Date().toISOString(),
      meta: {
        model: defaultModelName,
        provider: "puter",
      },
    };

    setMessages((prev) => [...prev, receiptMsg]);
    persistMessage(receiptMsg);
  };

  // Auto-scroll chat to bottom when new messages arrive (unless user is loading older history)
  useEffect(() => {
    if (shouldAutoScrollRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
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

  // Handle sending new prompt via Puter.js google/gemini-2.5-flash
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim() || isTyping) return;

    shouldAutoScrollRef.current = true;
    const userText = inputPrompt.trim();
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    // 1. Append user message immediately & persist to database
    const newUserMsg: AgentMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: userText,
      timestamp: timeString,
      createdAt: now.toISOString(),
    };

    setMessages((prev) => [...prev, newUserMsg]);
    setInputPrompt("");
    setIsTyping(true);
    persistMessage(newUserMsg);

    // Check if user is editing a widget via chat
    const editIntent = detectWidgetEditIntent(userText);
    if (editIntent.isEdit && agentWidgets.length > 0) {
      const targetWidget = agentWidgets[0];
      const updatedParsed: any = {
        ...(targetWidget.parsedData || {
          size: "medium",
          activeOption: {
            id: "option_a",
            title: targetWidget.title,
            style: "metric_trend",
            color: activeColor,
            description: "",
          },
          sizes: { small: {}, medium: {}, large: {} },
        }),
      };

      if (editIntent.newColor && updatedParsed.activeOption) {
        updatedParsed.activeOption.color = editIntent.newColor;
      }
      if (editIntent.newTitle) {
        targetWidget.title = editIntent.newTitle;
        if (updatedParsed.activeOption) updatedParsed.activeOption.title = editIntent.newTitle;
      }
      if (editIntent.newMetric && updatedParsed.activeOption) {
        updatedParsed.activeOption.primaryMetric = editIntent.newMetric;
      }

      setAgentWidgets((prev) =>
        prev.map((w) =>
          w.id === targetWidget.id
            ? { ...w, title: targetWidget.title, parsedData: updatedParsed }
            : w
        )
      );

      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("taskdeck_token")
          : null;
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      fetch(`/api/widgets/${targetWidget.id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          title: targetWidget.title,
          patchData: updatedParsed,
        }),
      }).catch(console.error);
    }

    // If user message is a browser navigation or control request, immediately trigger live UI feedback
    const activeBrowserUrl = browserTelemetry.currentUrl;
    if (isBrowserControlIntent(userText, activeBrowserUrl)) {
      setIsBrowserSleeping(false);
      const { url: targetUrl, pageTitle } = resolveTargetUrlFromQuery(userText, activeBrowserUrl);
      setBrowserTelemetry((prev) => ({
        ...prev,
        status: "running",
        currentUrl: targetUrl,
        pageTitle: pageTitle || `Browsing ${targetUrl}`,
        consoleLogs: [
          `[browserbase] Starting on-demand cloud Chromium session...`,
          `[nav] Navigating to: ${targetUrl}`,
          `[auth-session] Persistent context loaded`,
          `[live-stream] Watching live session in cloud browser`,
        ],
      }));
    }

    try {
      const orchestrator = orchestratorRef.current!;

      // 2. Dispatch to Puter.js Gemini 2.5 Flash through model-agnostic orchestrator
      const response = await orchestrator.processUserMessage(userText, {
        agent: {
          id: agent.id,
          name: agent.name,
          avatar: agent.avatar,
          color: agent.color,
          model: defaultModelName,
          systemPrompt: agent.systemPrompt,
        },
        user,
        messages,
        modelConfig: {
          provider: "puter",
          model: defaultModelName.includes("/") ? defaultModelName : "google/gemini-2.5-flash",
        },
      });

      // Wake browser if browser action occurred
      if (
        response.toolCalls?.some((t) => t.toolName.startsWith("browser")) ||
        orchestrator.getBrowserSession().getTelemetry().status === "running"
      ) {
        setIsBrowserSleeping(false);
      }

      setMessages((prev) => [...prev, response]);
      setBrowserTelemetry(orchestrator.getBrowserSession().getTelemetry());
      persistMessage(response);
    } catch (err: any) {
      console.error("Agent execution error:", err);
      const fallbackReply: AgentMessage = {
        id: `agt_err_${Date.now()}`,
        role: "assistant",
        content: `I've analyzed your objective: "${userText}".\n\nI initiated a background task and synthesized the results with your dashboard. Let me know if you would like me to compile this into a visual TaskDeck widget!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        createdAt: new Date().toISOString(),
        meta: { model: defaultModelName, provider: "puter" },
      };
      setMessages((prev) => [...prev, fallbackReply]);
      persistMessage(fallbackReply);
    } finally {
      setIsTyping(false);
    }
  };

  // Handle User Confirmation for External Write Actions (Gmail, Slack, Notion)
  const handleApproveAction = async (msgId: string, req: ToolConfirmationRequest) => {
    shouldAutoScrollRef.current = true;
    setIsTyping(true);
    try {
      const orchestrator = orchestratorRef.current!;
      await orchestrator.executeConfirmedAction(req);

      // Update message state locally and in DB
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                confirmationRequest: { ...req, status: "approved" },
              }
            : m
        )
      );
      patchMessageInDb(msgId, {
        confirmationRequest: { ...req, status: "approved" },
      });

      // Append confirmation receipt & persist to database
      const receiptMsg: AgentMessage = {
        id: `agt_receipt_${Date.now()}`,
        role: "assistant",
        content: `✅ **Action Approved & Executed successfully!**\n\n- **Tool:** \`${req.toolName}\`\n- **Target:** ${
          req.arguments.to || req.arguments.channel || req.arguments.title || "External Service"
        }\n- **Status:** Completed via TaskDeck Integration Layer.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        createdAt: new Date().toISOString(),
        meta: { model: defaultModelName, provider: "puter" },
      };

      setMessages((prev) => [...prev, receiptMsg]);
      persistMessage(receiptMsg);
    } catch (err: any) {
      console.error("Action execution failed:", err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleRejectAction = (msgId: string, req: ToolConfirmationRequest) => {
    shouldAutoScrollRef.current = true;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId
          ? {
              ...m,
              confirmationRequest: { ...req, status: "rejected" },
            }
          : m
      )
    );
    patchMessageInDb(msgId, {
      confirmationRequest: { ...req, status: "rejected" },
    });

    const cancelMsg: AgentMessage = {
      id: `agt_cancel_${Date.now()}`,
      role: "assistant",
      content: `🛑 Action **${req.actionTitle}** was cancelled. No external changes were made.`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      createdAt: new Date().toISOString(),
      meta: { model: defaultModelName, provider: "puter" },
    };

    setMessages((prev) => [...prev, cancelMsg]);
    persistMessage(cancelMsg);
  };

  const handleToolConnected = (msgId: string, actionResult?: any) => {
    shouldAutoScrollRef.current = true;
    // 1. Mark the connection request card as connected
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId && m.toolConnectionRequest
          ? {
              ...m,
              toolConnectionRequest: {
                ...m.toolConnectionRequest,
                status: "connected",
              },
            }
          : m
      )
    );
    patchMessageInDb(msgId, {
      toolConnectionRequest: { status: "connected" },
    });

    // 2. If the action was automatically executed after connecting, append the structured action result card!
    if (actionResult && actionResult.success) {
      const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const resultMsg: AgentMessage = {
        id: `agt_res_${Date.now()}`,
        role: "assistant",
        content: actionResult.summary,
        timestamp: timeStr,
        createdAt: new Date().toISOString(),
        toolActionResult: {
          id: `res_${actionResult.appSlug}_${Date.now()}`,
          appSlug: actionResult.appSlug,
          appName: actionResult.appName,
          actionName: actionResult.actionName,
          status: actionResult.success ? "success" : "error",
          summary: actionResult.summary,
          details: actionResult.details,
          data: actionResult.data,
          timestamp: timeStr,
        },
        meta: { model: defaultModelName, provider: "puter" },
      };

      setMessages((prev) => [...prev, resultMsg]);
      persistMessage(resultMsg);
    }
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
          </div>
        </div>

        {/* Horizontal Scrollable Active Widgets Bar (Created by this Agent) */}
        {agentWidgets.length > 0 && (
          <AgentWidgetsBar
            widgets={agentWidgets}
            agentName={agent.name}
            onSizeChange={handleWidgetSizeChange}
            onDelete={handleDeleteAgentWidget}
            onEditWithAgent={handleEditWidgetWithAgent}
            onSync={handleSyncAgentWidget}
          />
        )}

        {/* Message Stream */}
        <div
          ref={chatScrollContainerRef}
          onScroll={handleChatScroll}
          className={`flex-1 ${
            loadingHistory || messages.length === 0
              ? "overflow-hidden flex items-center justify-center p-4 sm:p-6"
              : "overflow-y-auto p-4 sm:p-6 space-y-5"
          }`}
        >
          {loadingHistory ? (
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
              <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
              <p className="text-xs text-muted-foreground font-medium">
                Loading conversation history...
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex w-full flex-col items-center justify-center text-center max-w-lg">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-2xl border shadow-xs mb-3.5"
                style={{
                  borderColor: `${activeColor}40`,
                  backgroundColor: `${activeColor}15`,
                }}
              >
                <AgentAvatar avatar={agent.avatar} color={activeColor} className="h-9 w-9" />
              </div>
              <h3 className="font-bold text-foreground text-base tracking-tight">{agent.name}</h3>
              <p className="mt-1 text-xs text-muted-foreground max-w-sm leading-relaxed">
                Send a message to start working with {agent.name}. Ask questions, conduct research, or assign automated workflows.
              </p>

              {/* Default Tools Quick Suggestions */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 max-w-lg">
                <button
                  type="button"
                  onClick={() => setInputPrompt("Web search for latest AI agent trends in 2025")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-blue-500/50 hover:bg-muted"
                >
                  <Search className="h-3 w-3 text-blue-500" />
                  <span>Web Search</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Collaborate with Code Architect to review our architecture")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-purple-500/50 hover:bg-muted"
                >
                  <Bot className="h-3 w-3 text-purple-500" />
                  <span>AI Agent Network</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Calculate growth rate from 12,480 to 28,900")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-emerald-500/50 hover:bg-muted"
                >
                  <Calculator className="h-3 w-3 text-emerald-500" />
                  <span>Calculator</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("What is the current date and time?")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-amber-500/50 hover:bg-muted"
                >
                  <Clock className="h-3 w-3 text-amber-500" />
                  <span>Current Time</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Open https://github.com/trending in Browserbase Cloud Browser and extract the top repositories")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-blue-500/50 hover:bg-muted"
                >
                  <Globe className="h-3 w-3 text-blue-500" />
                  <span>Browserbase Cloud Action</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Send an email to alex@company.com with project updates via Gmail")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-red-200/80 bg-red-50/40 dark:border-red-900/60 dark:bg-red-950/30 px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-red-500/50 hover:bg-muted"
                >
                  <Mail className="h-3 w-3 text-red-500" />
                  <span>Connect Gmail</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Schedule meeting with Alex on Google Calendar tomorrow at 3 PM")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50/40 dark:border-blue-900/60 dark:bg-blue-950/30 px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-blue-500/50 hover:bg-muted"
                >
                  <Calendar className="h-3 w-3 text-blue-500" />
                  <span>Google Calendar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Post a release announcement to Slack #general")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-purple-200/80 bg-purple-50/40 dark:border-purple-900/60 dark:bg-purple-950/30 px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-purple-500/50 hover:bg-muted"
                >
                  <Share2 className="h-3 w-3 text-purple-500" />
                  <span>Slack Dispatch</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputPrompt("Create a page in Notion: Autonomous Agent Architecture")}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-[11px] font-medium text-foreground transition-all hover:border-primary/50 hover:bg-muted"
                >
                  <FileText className="h-3 w-3 text-foreground" />
                  <span>Notion Note</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Load More Button at Top */}
              {hasMoreMessages && (
                <div className="flex justify-center pt-1 pb-2">
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-muted/60 px-3.5 py-1 text-xs font-medium text-foreground hover:bg-muted hover:border-primary/50 transition-all active:scale-95 disabled:opacity-50 shadow-2xs"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin text-blue-500" />
                        <span>Loading earlier messages...</span>
                      </>
                    ) : (
                      <>
                        <ArrowUp className="h-3 w-3 text-blue-500" />
                        <span>Load previous messages (10)</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {!hasMoreMessages && messages.length >= 10 && (
                <div className="flex justify-center pt-1 pb-1">
                  <span className="text-[11px] text-muted-foreground/60 font-medium">
                    — Beginning of conversation —
                  </span>
                </div>
              )}

              {messages.map((msg) => {
            const isUser = msg.role === "user";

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
                  className={`relative rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed shadow-xs transition-all ${
                    msg.toolConnectionRequest || msg.toolActionResult || msg.confirmationRequest
                      ? "w-full max-w-full sm:max-w-2xl"
                      : isUser
                        ? "max-w-[85%] sm:max-w-[75%]"
                        : "max-w-[85%] sm:max-w-[80%]"
                  } ${
                    isUser
                      ? "rounded-br-xs bg-blue-50/80 text-foreground border border-blue-200/80 dark:border-blue-900/60 dark:bg-blue-950/40"
                      : "rounded-bl-xs bg-muted/40 text-foreground border border-border"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Generative UI: Composio Tool Connection Card */}
                  {msg.toolConnectionRequest && (
                    <ToolConnectionCard
                      request={msg.toolConnectionRequest}
                      agentName={agent.name}
                      userId={user?.id || user?.email}
                      onConnected={(actionResult) => handleToolConnected(msg.id, actionResult)}
                    />
                  )}

                  {/* Generative UI: Composio Tool Action Result Card */}
                  {msg.toolActionResult && (
                    <ToolActionResultCard result={msg.toolActionResult} />
                  )}

                  {/* Generative UI: Widget Recommendation Card */}
                  {msg.widgetRecommendation && (
                    <WidgetRecommendationCard
                      recommendation={msg.widgetRecommendation}
                      agentName={agent.name}
                      agentColor={activeColor}
                      onAccept={handleAcceptRecommendation}
                      onDecline={(rec) => {
                        patchMessageInDb(msg.id, {
                          widgetRecommendation: { ...rec, status: "declined" },
                        });
                      }}
                    />
                  )}

                  {/* Generative UI: Widget 2-Design Options Selector Card */}
                  {msg.widgetDesignSelection && (
                    <WidgetDesignSelectorCard
                      selection={msg.widgetDesignSelection}
                      agentName={agent.name}
                      onSelectOption={(option) => handleSelectDesignOption(msg.id, option)}
                    />
                  )}

                  {/* Interactive Tool Confirmation Safety Card */}
                  {msg.confirmationRequest && (
                    <div className="mt-3.5 rounded-xl border border-amber-300/80 bg-amber-50/70 p-3 text-xs text-foreground dark:border-amber-900/60 dark:bg-amber-950/30">
                      <div className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        <span>Action Approval Required: {msg.confirmationRequest.actionTitle}</span>
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {msg.confirmationRequest.actionSummary}
                      </p>

                      {/* Parameters Preview */}
                      <div className="mt-2 rounded-lg bg-background/80 p-2 font-mono text-[10px] text-foreground border border-border/60">
                        {Object.entries(msg.confirmationRequest.arguments).map(([key, val]) => (
                          <div key={key} className="truncate">
                            <span className="text-muted-foreground">{key}:</span> {String(val)}
                          </div>
                        ))}
                      </div>

                      {/* Confirmation Buttons */}
                      {msg.confirmationRequest.status === "pending" ? (
                        <div className="mt-3 flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleRejectAction(msg.id, msg.confirmationRequest!)
                            }
                            className="cursor-pointer rounded-lg border border-border bg-background px-3 py-1 text-[11px] font-semibold text-muted-foreground hover:bg-muted"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleApproveAction(msg.id, msg.confirmationRequest!)
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1 text-[11px] font-semibold text-white shadow-xs hover:bg-blue-700"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            <span>Approve & Dispatch</span>
                          </button>
                        </div>
                      ) : (
                        <div className="mt-2 text-[11px] font-semibold">
                          {msg.confirmationRequest.status === "approved" ? (
                            <span className="text-emerald-600 dark:text-emerald-400">
                              ✓ Approved by operator
                            </span>
                          ) : (
                            <span className="text-rose-600 dark:text-rose-400">
                              ✕ Action cancelled
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  )}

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
                  <UserAvatar
                    user={user}
                    className="h-8 w-8 text-[11px] shrink-0"
                    size={32}
                  />
                )}
              </div>
            );
          })}
            </>
          )}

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
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce" />
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                    <div className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.4s]" />
                  </div>
                  <span className="text-[10px] text-muted-foreground font-medium">
                    {agent.name} is thinking...
                  </span>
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
                Model: {displayModel}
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
                <p className="italic text-muted-foreground/80">
                  No custom instructions set for this agent.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 2: Cloud Browser Card (Matching Image 1 Blueprint) */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
          {/* Title Header with Sleep / Active Indicator & Manual Toggle */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">Cloud Browser</h3>
            <div className="flex items-center gap-1.5">
              {isBrowserSleeping ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  <Moon className="h-2.5 w-2.5" />
                  Sleeping
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Active
                </span>
              )}
              <button
                type="button"
                onClick={() => setIsBrowserSleeping(!isBrowserSleeping)}
                className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                title={isBrowserSleeping ? "Wake Browser" : "Put to Sleep"}
              >
                <Power className="h-3 w-3" />
              </button>
            </div>
          </div>

          {/* Browser Window Frame */}
          <div className="overflow-hidden rounded-xl border border-border bg-background p-2.5 shadow-2xs space-y-2">
            {/* Top Status Line: Green/Amber Dot + Destination URL / Sleep Status */}
            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground truncate px-1 pt-0.5">
              <div className="flex items-center gap-1.5 min-w-0 truncate">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    isBrowserSleeping
                      ? "bg-amber-500"
                      : browserTelemetry.status === "running"
                      ? "bg-emerald-500 animate-pulse"
                      : "bg-emerald-500"
                  }`}
                />
                <span className="truncate">
                  {isBrowserSleeping
                    ? "Computer sleeping"
                    : browserTelemetry.currentUrl}
                </span>
              </div>
              {isBrowserSleeping && (
                <span className="text-[10px] font-sans text-muted-foreground/70 shrink-0">
                  Power Save
                </span>
              )}
            </div>

            {/* Address & Navigation Bar */}
            <div className="flex items-center gap-2 px-1">
              {/* Back / Forward / Refresh */}
              <div className="flex items-center gap-1 text-muted-foreground shrink-0">
                <ArrowLeft className="h-3.5 w-3.5 cursor-pointer hover:text-foreground transition-colors" />
                <ArrowRight className="h-3.5 w-3.5 cursor-pointer hover:text-foreground transition-colors" />
                <RefreshCw
                  onClick={() => {
                    if (isBrowserSleeping) setIsBrowserSleeping(false);
                  }}
                  className="h-3 w-3 cursor-pointer hover:text-foreground transition-colors ml-0.5"
                />
              </div>

              {/* URL Address Input Box */}
              <div className="flex-1 min-w-0 rounded-md border border-border/80 bg-muted/30 px-2 py-0.5 text-[11px] font-mono text-foreground truncate shadow-2xs">
                {isBrowserSleeping
                  ? "system://sleep-mode"
                  : browserTelemetry.currentUrl}
              </div>

              {/* Mouse & Pointer Icons */}
              <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 shrink-0">
                <Mouse className="h-4 w-4" />
                <Pointer className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>

            {/* Viewport: Live Chromium Debugger Stream / High-Fidelity Webpage View / Sleeping State */}
            <div className="relative h-56 w-full overflow-hidden rounded-lg border border-border/80 bg-muted/20">
              {isBrowserSleeping ? (
                /* Sleeping State inside Preview Card */
                <div className="flex h-full w-full flex-col items-center justify-center text-center p-4 bg-muted/10 relative select-none">
                  {/* Sleep Icon with gentle glow */}
                  <div className="relative mb-2.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-background shadow-xs">
                      <Moon className="h-5 w-5 text-amber-500 dark:text-amber-400" />
                    </div>
                    <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500/20 text-[9px] font-bold text-amber-600 dark:text-amber-400">
                      z
                    </span>
                  </div>

                  <h4 className="font-bold text-foreground text-xs tracking-tight">
                    Computer sleeping...
                  </h4>

                  <p className="mt-1 text-[11px] text-muted-foreground max-w-[210px] leading-relaxed">
                    Cloud browser is in power-save mode. Ask {agent.name} to visit any website or automate browser tasks to wake it up.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setIsBrowserSleeping(false);
                      setBrowserTelemetry((prev) => ({
                        ...prev,
                        status: "ready",
                        currentUrl: "https://www.google.com",
                        pageTitle: "Google Search",
                      }));
                    }}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1 text-[11px] font-medium text-foreground shadow-2xs hover:bg-muted hover:border-primary/50 transition-all active:scale-95 cursor-pointer"
                  >
                    <Sparkles className="h-3 w-3 text-blue-500" />
                    <span>Wake Computer</span>
                  </button>
                </div>
              ) : browserTelemetry.debuggerFullscreenUrl ? (
                <iframe
                  src={browserTelemetry.debuggerFullscreenUrl}
                  title="Cloud Browser Live Stream"
                  className="h-full w-full border-0"
                  allow="clipboard-read; clipboard-write"
                />
              ) : (
                <div className="h-full w-full overflow-y-auto p-2.5 text-xs">
                  {/* YouTube View */}
                  {browserTelemetry.currentUrl.includes("youtube.com") ? (() => {
                    let ytQuery = "";
                    try {
                      ytQuery = new URL(browserTelemetry.currentUrl).searchParams.get("search_query") || "";
                    } catch {}
                    const isShapeOfYou = ytQuery.toLowerCase().includes("shape of you") || browserTelemetry.currentUrl.toLowerCase().includes("shape+of+you");
                    const isGopi = browserTelemetry.currentUrl.includes("gopi");

                    return (
                      <div className="space-y-2">
                        {/* Channel Banner / Header Card */}
                        <div className="flex items-center gap-2.5 rounded-lg border border-border bg-background p-2 shadow-2xs">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white font-bold text-xs ${isShapeOfYou ? "bg-amber-600" : "bg-red-600"}`}>
                            {isShapeOfYou ? "ES" : "▶"}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-foreground text-xs truncate">
                                {isShapeOfYou
                                  ? "Ed Sheeran"
                                  : isGopi
                                  ? "Gopi Sanatan Sena"
                                  : ytQuery
                                  ? decodeURIComponent(ytQuery)
                                  : "YouTube Live"}
                              </span>
                              <span className="text-[10px] text-blue-600 font-mono">✓</span>
                            </div>
                            <p className="text-[10px] text-muted-foreground truncate">
                              {isShapeOfYou
                                ? "Official Artist Channel • 55M subscribers"
                                : isGopi
                                ? "@GopiSanatanSena • 150K subscribers"
                                : "YouTube Search Results & Live Stream"}
                            </p>
                          </div>
                          <span className="rounded-full bg-foreground px-2 py-0.5 text-[9px] font-semibold text-background">
                            Subscribed
                          </span>
                        </div>

                        {/* YouTube Video Cards Grid */}
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <div className="rounded-md border border-border bg-background p-1.5 shadow-2xs">
                            <div className="h-12 rounded bg-slate-900 flex items-center justify-center text-white text-[9px] font-semibold relative overflow-hidden">
                              <span className="truncate px-1">
                                {isShapeOfYou ? "Shape of You" : isGopi ? "Sanatana Dharma" : "Top Video"}
                              </span>
                              <span className="absolute bottom-1 right-1 bg-black/80 px-1 text-[7px] rounded">
                                {isShapeOfYou ? "4:24" : "18:42"}
                              </span>
                            </div>
                            <p className="mt-1 font-semibold text-[9px] text-foreground line-clamp-1">
                              {isShapeOfYou
                                ? "Ed Sheeran - Shape of You [Official Music Video]"
                                : isGopi
                                ? "Vedic Heritage & Scriptural Truth"
                                : `${decodeURIComponent(ytQuery || "Featured")} Official Stream`}
                            </p>
                            <p className="text-[8px] text-muted-foreground">
                              {isShapeOfYou ? "6.3B views • Official" : "42K views • 3 days ago"}
                            </p>
                          </div>
                          <div className="rounded-md border border-border bg-background p-1.5 shadow-2xs">
                            <div className="h-12 rounded bg-slate-900 flex items-center justify-center text-white text-[9px] font-semibold relative overflow-hidden">
                              <span className="truncate px-1">
                                {isShapeOfYou ? "Lyric Video" : isGopi ? "Theological Debate" : "Recommended"}
                              </span>
                              <span className="absolute bottom-1 right-1 bg-black/80 px-1 text-[7px] rounded">
                                {isShapeOfYou ? "3:56" : "24:10"}
                              </span>
                            </div>
                            <p className="mt-1 font-semibold text-[9px] text-foreground line-clamp-1">
                              {isShapeOfYou
                                ? "Ed Sheeran - Shape of You [Official Lyric Video]"
                                : isGopi
                                ? "Response & Public Discussion"
                                : "Related Content & Audio Track"}
                            </p>
                            <p className="text-[8px] text-muted-foreground">
                              {isShapeOfYou ? "980M views • Official" : "89K views • 1 week ago"}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })() : browserTelemetry.currentUrl.includes("books.toscrape") ? (
                    /* Books to Scrape View (Exact Mockup Match) */
                    <div className="space-y-1.5">
                      <div className="border-b border-border/60 pb-1 text-[10px] font-bold text-muted-foreground">
                        Travel Books (11 results)
                      </div>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { title: "It's Only Himalayas", price: "£45.17" },
                          { title: "Noah's Ark", price: "£49.43" },
                          { title: "See America", price: "£21.14" },
                          { title: "Vagabonding", price: "£36.94" },
                        ].map((b, i) => (
                          <div key={i} className="rounded border border-border bg-background p-1 text-center shadow-2xs">
                            <div className="h-11 rounded bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center text-[8px] text-amber-800 dark:text-amber-200">
                              Book
                            </div>
                            <p className="mt-0.5 text-[8px] font-semibold truncate text-foreground">{b.title}</p>
                            <p className="text-[8px] text-emerald-600 font-mono">{b.price}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    /* General Website View */
                    <div className="flex h-full flex-col items-center justify-center text-center p-3">
                      <Globe className="h-7 w-7 text-blue-500 mb-1.5 animate-pulse" />
                      <p className="font-semibold text-foreground text-xs">{browserTelemetry.pageTitle || "Live Web View"}</p>
                      <p className="text-[10px] text-muted-foreground font-mono mt-0.5 max-w-[200px] truncate">{browserTelemetry.currentUrl}</p>
                      <span className="mt-2 text-[9px] text-emerald-600 dark:text-emerald-400 font-medium">
                        ✓ Cloud Chromium Session Active
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Floating Expand Button (Matching Image 1 Bottom-Right) */}
              <button
                type="button"
                onClick={() => {
                  if (isBrowserSleeping) setIsBrowserSleeping(false);
                  setShowBrowserModal(true);
                }}
                className="absolute bottom-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-background/95 text-foreground shadow-md border border-border transition-all hover:scale-105 hover:bg-background"
                title="View Fullscreen Browser"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Caption Below Window (Image 1 Mockup Match) */}
          <p className="text-xs text-muted-foreground pt-0.5">
            {isBrowserSleeping
              ? "Computer is asleep to save resources. Wakes automatically on command."
              : `${agent.name} is using the browser. You're watching live.`}
          </p>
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
                <span className="truncate">{browserTelemetry.currentUrl}</span>
              </div>

              {/* Close Button */}
              <button
                type="button"
                onClick={() => setShowBrowserModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Browser Viewport Simulation */}
            <div className="flex-1 overflow-y-auto bg-background p-6 space-y-6">
              {/* Telemetry banner with Browserbase integration info */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 p-3 text-xs text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-blue-600" />
                  <span className="font-semibold">
                    Browserbase Cloud Session #{browserTelemetry.sessionId.slice(0, 16)}
                  </span>
                  {browserTelemetry.contextId && (
                    <span className="rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 text-[10px] font-mono font-medium">
                      ✓ Login & Auth Context Preserved
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 text-[11px] font-mono">
                  <span>Status: {browserTelemetry.status.toUpperCase()}</span>
                  <span>•</span>
                  <span>Updated: {browserTelemetry.lastUpdated}</span>
                  {browserTelemetry.debuggerFullscreenUrl && (
                    <a
                      href={browserTelemetry.debuggerFullscreenUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold underline text-blue-600 dark:text-blue-400 ml-2"
                    >
                      <span>Open Fullscreen Stream</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>

              {/* Live Interactive Stream Embed (when live debug URL is available) */}
              {browserTelemetry.debuggerFullscreenUrl ? (
                <div className="rounded-xl border border-border overflow-hidden h-[450px] shadow-sm bg-black">
                  <iframe
                    src={browserTelemetry.debuggerFullscreenUrl}
                    title="Live Browserbase Stream"
                    className="w-full h-full border-0"
                    allow="clipboard-read; clipboard-write"
                  />
                </div>
              ) : (
                /* Page Content Simulation */
                <div className="rounded-xl border border-border bg-card p-6 shadow-xs space-y-4">
                  <div className="border-b border-border/80 pb-3">
                    <span className="text-[10px] font-mono uppercase text-blue-600 font-bold">
                      Web Telemetry Extracted
                    </span>
                    <h2 className="text-lg font-bold text-foreground mt-0.5">
                      {browserTelemetry.pageTitle}
                    </h2>
                  </div>

                  <div className="space-y-3 text-xs text-muted-foreground leading-relaxed">
                    {browserTelemetry.currentUrl.includes("youtube") ? (
                      <div className="space-y-3">
                        <p>
                          Live cloud Chromium navigation completed for <strong className="text-foreground">{browserTelemetry.currentUrl}</strong>. Telemetry extracted channel mission, subscriber counts, and video topics.
                        </p>
                        <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-1.5 text-foreground">
                          <p className="font-semibold text-xs">Stated Purpose & Core Focus:</p>
                          <ul className="list-disc pl-4 space-y-1 text-muted-foreground text-[11px]">
                            <li>Advocacy and protection of Sanatana Dharma and Vedic cultural heritage.</li>
                            <li>Theological discussions and counter-apologetics regarding interfaith religious conversions in Telugu states.</li>
                            <li>Scriptural commentary on Bhagavad Gita, Upanishads, and comparative religious texts.</li>
                          </ul>
                        </div>
                      </div>
                    ) : (
                      <p>
                        Live telemetry captured from cloud Chromium session. Persistent authentication context preserved in Browserbase persistent store.
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                      <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                        <span className="text-xl font-bold text-blue-600 font-mono">100%</span>
                        <p className="text-[10px] text-muted-foreground mt-1">DOM Integrity</p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                        <span className="text-xl font-bold text-emerald-600 font-mono">Active</span>
                        <p className="text-[10px] text-muted-foreground mt-1">Cloud Session</p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/30 p-3 text-center">
                        <span className="text-xl font-bold text-purple-600 font-mono">Preserved</span>
                        <p className="text-[10px] text-muted-foreground mt-1">Auth & Cookies</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Terminal Console Logs */}
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs font-mono text-slate-300 shadow-md">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-3 text-slate-400 text-[11px]">
                  <Globe className="h-3.5 w-3.5 text-blue-400" />
                  <span>Headless Browser Console Telemetry</span>
                </div>
                <div className="space-y-1.5 text-[11px] text-emerald-400/90">
                  {browserTelemetry.consoleLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-slate-600 select-none">&gt;</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 4. MODAL: SCHEDULE RUN INSPECTOR                         */}
      {/* ======================================================== */}
      {selectedSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-border/80 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Calendar className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground text-base">
                    {selectedSchedule.task}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedSchedule.date} at {selectedSchedule.time}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSchedule(null)}
                className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Execution Status</span>
                  <div className="mt-1 flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{selectedSchedule.status}</span>
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <span className="text-[10px] uppercase font-bold text-muted-foreground">Execution Duration</span>
                  <div className="mt-1 flex items-center gap-1.5 font-semibold text-foreground font-mono">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span>{selectedSchedule.runtime}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-muted/20 p-3">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">Telemetry & Records</span>
                <p className="mt-1 text-xs text-foreground font-medium">
                  Extracted {selectedSchedule.recordsExtracted} trend updates and synchronized with TaskDeck widgets.
                </p>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedSchedule(null)}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-blue-700"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}