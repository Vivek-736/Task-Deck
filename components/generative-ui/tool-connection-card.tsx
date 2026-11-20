"use client";

import React, { useState } from "react";
import { ToolConnectionRequest } from "@/lib/ai/types";
import {
  Mail,
  Calendar,
  MessageSquare,
  BookOpen,
  Github,
  HardDrive,
  Table,
  Disc,
  Twitter,
  CheckCircle2,
  Database,
  Video,
  Music,
  CreditCard,
  Server,
  Lock,
  ShieldCheck,
  Loader2,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Layers,
  Check,
} from "lucide-react";

interface ToolConnectionCardProps {
  request: ToolConnectionRequest;
  agentName?: string;
  userId?: string;
  onConnected?: (actionResult?: any) => void;
}

// Icon helper for top 20 apps
export function renderAppIcon(slug: string, className = "h-5 w-5") {
  const s = slug.toLowerCase();
  switch (s) {
    case "gmail":
      return <Mail className={className} />;
    case "googlecalendar":
      return <Calendar className={className} />;
    case "slack":
      return <MessageSquare className={className} />;
    case "notion":
      return <BookOpen className={className} />;
    case "github":
      return <Github className={className} />;
    case "googledrive":
      return <HardDrive className={className} />;
    case "googlesheets":
      return <Table className={className} />;
    case "discord":
      return <Disc className={className} />;
    case "twitter":
      return <Twitter className={className} />;
    case "linear":
      return <CheckCircle2 className={className} />;
    case "airtable":
      return <Database className={className} />;
    case "zoom":
      return <Video className={className} />;
    case "spotify":
      return <Music className={className} />;
    case "stripe":
      return <CreditCard className={className} />;
    case "supabase":
      return <Server className={className} />;
    default:
      return <Layers className={className} />;
  }
}

export function ToolConnectionCard({
  request,
  agentName = "AI Agent",
  userId = "default_user",
  onConnected,
}: ToolConnectionCardProps) {
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(request.status === "connected");
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | null>(null);

  const brandColor = request.brandColor || "#2563EB";

  const handleConnect = async () => {
    setConnecting(true);
    setError(null);

    try {
      // 1. Connect via API
      const res = await fetch("/api/composio/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appSlug: request.appSlug,
          userId,
          accountIdentifier: identifier.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to establish connection.");
      }

      setConnected(true);

      // 2. Automatically execute the pending user query now that it is connected
      if (request.pendingUserQuery) {
        try {
          const execRes = await fetch("/api/composio/execute", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              appSlug: request.appSlug,
              userId,
              userQuery: request.pendingUserQuery,
              actionName: request.targetAction,
            }),
          });
          const execData = await execRes.json();
          if (execData.success && onConnected) {
            onConnected(execData);
            return;
          }
        } catch (execErr: any) {
          console.warn("Auto-execution after connect note:", execErr.message);
        }
      }

      if (onConnected) {
        onConnected();
      }
    } catch (err: any) {
      setError(err.message || "Connection failed. Please try again.");
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-border/80 bg-linear-to-b from-card to-card/60 shadow-lg backdrop-blur-md transition-all">
      {/* Top Banner / Header */}
      <div className="flex items-center justify-between border-b border-border/50 px-4 py-3.5 bg-muted/30">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-sm ring-2 ring-white/10"
            style={{ backgroundColor: brandColor }}
          >
            {renderAppIcon(request.appSlug, "h-5 w-5")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-foreground text-sm tracking-tight">
                Connect {request.appName}
              </h4>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-500 dark:text-blue-400">
                <Sparkles className="h-2.5 w-2.5" />
                Composio
              </span>
            </div>
            <p className="text-[12px] text-muted-foreground line-clamp-1">
              {request.appDescription || `Authorize ${request.appName} to execute external agent tasks.`}
            </p>
          </div>
        </div>

        {connected ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Check className="h-3.5 w-3.5" />
            Connected
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
            <Lock className="h-3 w-3" />
            Action Required
          </span>
        )}
      </div>

      {/* Body Content */}
      <div className="p-4 space-y-3.5">
        <div className="rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground border border-border/40">
          <p className="font-medium text-foreground mb-1">
            {agentName} requires access to {request.appName} to proceed:
          </p>
          <p className="italic text-foreground/80 font-mono text-[11.5px] bg-background/60 p-2 rounded-lg border border-border/40">
            &ldquo;{request.pendingUserQuery}&rdquo;
          </p>
        </div>

        {/* Permissions Scope list */}
        {request.requiredScopes && request.requiredScopes.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Requested Permissions
            </span>
            <div className="flex flex-wrap gap-1.5">
              {request.requiredScopes.map((scope, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 rounded-md bg-secondary/80 px-2 py-0.5 text-[11px] font-mono text-secondary-foreground"
                >
                  <ShieldCheck className="h-3 w-3 text-emerald-500" />
                  {scope.split("/").pop() || scope}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Error alert if any */}
        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-2.5 text-xs text-destructive">
            {error}
          </div>
        )}

        {/* Action Controls */}
        {connected ? (
          <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs text-emerald-700 dark:text-emerald-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              <span>
                <strong>{request.appName}</strong> verified and ready. Task resumed!
              </span>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                type="text"
                placeholder={`Account email / username (optional)`}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="flex-1 rounded-xl border border-input bg-background/80 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                onClick={handleConnect}
                disabled={connecting}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-white shadow transition-all hover:opacity-95 active:scale-[0.98] disabled:opacity-60"
                style={{ backgroundColor: brandColor }}
              >
                {connecting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    Connect {request.appName}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
            <p className="text-[11px] text-muted-foreground text-center">
              Secured by Composio MCP Auth Gateway. Credentials are encrypted and sandboxed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}