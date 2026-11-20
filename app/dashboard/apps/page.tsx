"use client";

import React, { useState, useEffect } from "react";
import { TOP_20_COMPOSIO_TOOLS, ComposioToolItem } from "@/lib/composio/tools-data";
import { renderAppIcon } from "@/components/generative-ui/tool-connection-card";
import {
  Search,
  CheckCircle2,
  Lock,
  ArrowRight,
  ShieldCheck,
  ExternalLink,
  Sparkles,
  Loader2,
  X,
  Filter,
  Check,
  RefreshCw,
  Boxes,
  Layers,
  ChevronRight,
  Trash2,
} from "lucide-react";

interface ConnectedToolInfo {
  appSlug: string;
  name: string;
  category: string;
  isConnected: boolean;
  accountIdentifier?: string | null;
  connectedAt?: string;
}

const CATEGORIES = [
  "All",
  "Communication",
  "Productivity",
  "Developer",
  "CRM",
  "Storage",
  "Finance",
  "Social",
  "Media",
];

export default function AppsPage() {
  const [toolsState, setToolsState] = useState<ConnectedToolInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [statusFilter, setStatusFilter] = useState<"all" | "connected" | "not_connected">("all");

  // Modal State
  const [activeModalTool, setActiveModalTool] = useState<ComposioToolItem | null>(null);
  const [identifierInput, setIdentifierInput] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [disconnectingSlug, setDisconnectingSlug] = useState<string | null>(null);

  // Fetch tools with live connection status
  const fetchTools = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/composio/tools");
      const data = await res.json();
      if (data.success && Array.isArray(data.tools)) {
        setToolsState(data.tools);
      } else {
        // Fallback default mapping
        setToolsState(
          TOP_20_COMPOSIO_TOOLS.map((t) => ({
            appSlug: t.slug,
            name: t.name,
            category: t.category,
            isConnected: false,
          }))
        );
      }
    } catch (err) {
      console.error("Failed to load tools:", err);
      setToolsState(
        TOP_20_COMPOSIO_TOOLS.map((t) => ({
          appSlug: t.slug,
          name: t.name,
          category: t.category,
          isConnected: false,
        }))
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTools();
  }, []);

  // Handle Connect inside Modal
  const handleConnect = async (tool: ComposioToolItem) => {
    setModalLoading(true);
    setModalError(null);

    try {
      const res = await fetch("/api/composio/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appSlug: tool.slug,
          accountIdentifier: identifierInput.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to connect app");
      }

      // Update state locally
      setToolsState((prev) =>
        prev.map((t) =>
          t.appSlug === tool.slug
            ? {
                ...t,
                isConnected: true,
                accountIdentifier: identifierInput.trim() || `${tool.slug}_account`,
              }
            : t
        )
      );

      setActiveModalTool(null);
      setIdentifierInput("");
    } catch (err: any) {
      setModalError(err.message || "Failed to establish connection.");
    } finally {
      setModalLoading(false);
    }
  };

  // Handle Disconnect
  const handleDisconnect = async (appSlug: string) => {
    setDisconnectingSlug(appSlug);
    try {
      const res = await fetch("/api/composio/disconnect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appSlug }),
      });
      const data = await res.json();
      if (data.success) {
        setToolsState((prev) =>
          prev.map((t) =>
            t.appSlug === appSlug
              ? { ...t, isConnected: false, accountIdentifier: null }
              : t
          )
        );
      }
    } catch (err) {
      console.error("Failed to disconnect:", err);
    } finally {
      setDisconnectingSlug(null);
    }
  };

  // Filter tools
  const filteredTools = TOP_20_COMPOSIO_TOOLS.filter((tool) => {
    const statusInfo = toolsState.find((t) => t.appSlug === tool.slug);
    const isConnected = Boolean(statusInfo?.isConnected);

    // Search query
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.popularActions.some((a) => a.toLowerCase().includes(searchQuery.toLowerCase()));

    // Category filter
    const matchesCategory =
      selectedCategory === "All" || tool.category === selectedCategory;

    // Status filter
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "connected" && isConnected) ||
      (statusFilter === "not_connected" && !isConnected);

    return matchesSearch && matchesCategory && matchesStatus;
  });

  const connectedCount = toolsState.filter((t) => t.isConnected).length;

  return (
    <div className="flex h-full w-full flex-col overflow-y-auto p-4 sm:p-6 lg:p-8 gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Connected Apps &amp; Tools
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
              <Sparkles className="h-3 w-3" />
              Composio MCP
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl">
            Authorize external tools so your autonomous AI agents can read data, send emails,
            schedule calendar meetings, commit code, and dispatch automated workflows on your behalf.
          </p>
        </div>

        {/* Stats Pill & Refresh */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3.5 py-2 text-xs shadow-2xs">
            <span className="text-muted-foreground font-medium">Status:</span>
            <span className="font-bold text-foreground">
              {connectedCount} of {TOP_20_COMPOSIO_TOOLS.length} Connected
            </span>
          </div>
          <button
            onClick={fetchTools}
            disabled={loading}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border/80 bg-card text-muted-foreground hover:bg-muted hover:text-foreground transition-all shadow-2xs active:scale-95"
            title="Refresh connection status"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-blue-600" : ""}`} />
          </button>
        </div>
      </div>

      {/* Filter and Search Section */}
      <div className="flex flex-col gap-4">
        {/* Top Controls Row: Search Input and Status Toggle */}
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by app, capability, or action (e.g. Gmail, PR, Notion)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-input bg-card pl-9 pr-8 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/70 shadow-2xs focus:outline-none focus:ring-2 focus:ring-ring"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter Toggle */}
          <div className="flex items-center rounded-xl border border-border/80 bg-muted/40 p-1 text-xs shrink-0">
            <button
              onClick={() => setStatusFilter("all")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition-all ${
                statusFilter === "all"
                  ? "bg-card text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({TOP_20_COMPOSIO_TOOLS.length})
            </button>
            <button
              onClick={() => setStatusFilter("connected")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition-all ${
                statusFilter === "connected"
                  ? "bg-card text-emerald-600 dark:text-emerald-400 shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Connected ({connectedCount})
            </button>
            <button
              onClick={() => setStatusFilter("not_connected")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-medium transition-all ${
                statusFilter === "not_connected"
                  ? "bg-card text-foreground shadow-xs font-semibold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Available ({TOP_20_COMPOSIO_TOOLS.length - connectedCount})
            </button>
          </div>
        </div>

        {/* Category Tabs: Full Visibility, Wrap on narrow screens, Crisp labels & Item counts */}
        <div className="flex flex-wrap items-center gap-2 pt-1 pb-1">
          {CATEGORIES.map((cat) => {
            const count =
              cat === "All"
                ? TOP_20_COMPOSIO_TOOLS.length
                : TOP_20_COMPOSIO_TOOLS.filter((t) => t.category === cat).length;
            const isSelected = selectedCategory === cat;

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-xs font-semibold"
                    : "border border-border/80 bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10.5px] rounded-full px-1.5 py-0.2 font-mono transition-colors ${
                    isSelected
                      ? "bg-primary-foreground/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground group-hover:text-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tools Grid */}
      {filteredTools.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-muted/20 p-12 text-center">
          <Boxes className="h-10 w-10 text-muted-foreground/60 mb-3" />
          <h3 className="text-base font-semibold text-foreground">No apps found</h3>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            We couldn&apos;t find any integrations matching your query. Try clearing filters or searching for something else.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setSelectedCategory("All");
              setStatusFilter("all");
            }}
            className="mt-4 rounded-xl border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-muted shadow-2xs"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTools.map((tool) => {
            const statusInfo = toolsState.find((t) => t.appSlug === tool.slug);
            const isConnected = Boolean(statusInfo?.isConnected);
            const isDisconnecting = disconnectingSlug === tool.slug;

            return (
              <div
                key={tool.slug}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border/80 bg-card p-4 shadow-xs transition-all hover:border-primary/50 hover:shadow-md"
              >
                {/* Top Section */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    {/* Brand Icon */}
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-xs transition-transform group-hover:scale-105"
                      style={{ backgroundColor: tool.brandColor }}
                    >
                      {renderAppIcon(tool.slug, "h-5 w-5")}
                    </div>

                    {/* Status Badge */}
                    {isConnected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="h-3 w-3" />
                        Connected
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground">
                        <Lock className="h-2.5 w-2.5" />
                        Not Connected
                      </span>
                    )}
                  </div>

                  {/* App Info */}
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-foreground text-sm tracking-tight">
                        {tool.name}
                      </h3>
                      <span className="text-[10px] text-muted-foreground/80 uppercase tracking-wider font-semibold">
                        {tool.category}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>

                  {/* Popular Actions Tags */}
                  <div className="flex flex-wrap gap-1 pt-1">
                    {tool.popularActions.slice(0, 3).map((act, i) => (
                      <span
                        key={i}
                        className="rounded-md bg-muted/60 px-2 py-0.5 text-[10px] text-foreground/80 font-medium"
                      >
                        {act}
                      </span>
                    ))}
                    {tool.popularActions.length > 3 && (
                      <span className="rounded-md bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                        +{tool.popularActions.length - 3}
                      </span>
                    )}
                  </div>

                  {/* Account identifier if connected */}
                  {isConnected && statusInfo?.accountIdentifier && (
                    <div className="rounded-lg bg-muted/40 p-1.5 text-[11px] font-mono text-muted-foreground truncate border border-border/40">
                      ID: {statusInfo.accountIdentifier}
                    </div>
                  )}
                </div>

                {/* Bottom Action Controls */}
                <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setActiveModalTool(tool);
                      setIdentifierInput(statusInfo?.accountIdentifier || "");
                    }}
                    className="text-[11.5px] text-muted-foreground hover:text-foreground font-medium flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    View Details
                    <ChevronRight className="h-3 w-3" />
                  </button>

                  {isConnected ? (
                    <button
                      onClick={() => handleDisconnect(tool.slug)}
                      disabled={isDisconnecting}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 active:scale-95 transition-all disabled:opacity-50"
                    >
                      {isDisconnecting ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Trash2 className="h-3 w-3" />
                      )}
                      <span>Disconnect</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setActiveModalTool(tool);
                        setIdentifierInput("");
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:opacity-90 active:scale-95 transition-all"
                      style={{ backgroundColor: tool.brandColor }}
                    >
                      <span>Connect</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ======================================================== */}
      {/* CONNECT & DETAILS MODAL DIALOG                           */}
      {/* ======================================================== */}
      {activeModalTool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-border/80 px-6 py-4 bg-muted/20">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
                  style={{ backgroundColor: activeModalTool.brandColor }}
                >
                  {renderAppIcon(activeModalTool.slug, "h-6 w-6")}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-foreground">
                      {activeModalTool.name}
                    </h3>
                    <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400">
                      {activeModalTool.category}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Composio MCP Tool Integration
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveModalTool(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  About Integration
                </h4>
                <p className="text-xs text-foreground/90 leading-relaxed">
                  {activeModalTool.description}
                </p>
              </div>

              {/* Supported Actions */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Available Agent Actions
                </h4>
                <div className="grid grid-cols-2 gap-1.5">
                  {activeModalTool.popularActions.map((action, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-1.5 rounded-lg bg-muted/40 px-2.5 py-1.5 text-xs text-foreground/90 border border-border/40"
                    >
                      <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />
                      <span className="truncate">{action}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Scopes */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Requested Permissions &amp; Scopes
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {activeModalTool.scopes.map((s, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 rounded-md bg-secondary/80 px-2 py-1 text-[11px] font-mono text-secondary-foreground"
                    >
                      <ShieldCheck className="h-3 w-3 text-emerald-500" />
                      {s.split("/").pop() || s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Identifier Input */}
              <div className="space-y-1.5 pt-1">
                <label className="text-xs font-semibold text-foreground flex items-center justify-between">
                  <span>{activeModalTool.identifierLabel || "Account Email / Username"}</span>
                  <span className="text-[10px] text-muted-foreground">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder={activeModalTool.identifierPlaceholder || "user@example.com"}
                  value={identifierInput}
                  onChange={(e) => setIdentifierInput(e.target.value)}
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {modalError && (
                <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
                  {modalError}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-border/80 px-6 py-4 bg-muted/20">
              <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                <Lock className="h-3 w-3 text-emerald-500" />
                TLS 1.3 Encrypted &amp; Sandboxed
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModalTool(null)}
                  className="rounded-xl border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleConnect(activeModalTool)}
                  disabled={modalLoading}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-all hover:opacity-90 active:scale-95 disabled:opacity-60"
                  style={{ backgroundColor: activeModalTool.brandColor }}
                >
                  {modalLoading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <span>Connect with Composio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}