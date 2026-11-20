"use client";

import React, { useState, useEffect, useRef } from "react";
import { ComposioToolItem } from "@/lib/composio/tools-data";
import { renderAppIcon } from "./tool-connection-card";
import {
  X,
  ExternalLink,
  Loader2,
  Check,
  ArrowRight,
  Sparkles,
  Lock,
} from "lucide-react";

interface ComposioAuthModalProps {
  tool: ComposioToolItem;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (accountIdentifier?: string) => void;
  accountIdentifier?: string;
  userId?: string;
}

export function ComposioAuthModal({
  tool,
  isOpen,
  onClose,
  onSuccess,
  accountIdentifier,
  userId = "default_user",
}: ComposioAuthModalProps) {
  const [authStep, setAuthStep] = useState<"connecting" | "ready" | "success">("connecting");
  const [userEmail, setUserEmail] = useState(accountIdentifier || "user@example.com");
  const [connectUrl, setConnectUrl] = useState<string>("");
  const [connectedAccountId, setConnectedAccountId] = useState<string>("");
  const [displayAddress, setDisplayAddress] = useState<string>("connect.composio.dev/link/loading...");
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch real Composio connect link when modal opens
  useEffect(() => {
    if (!isOpen) return;

    setAuthStep("connecting");

    let isMounted = true;
    async function initLink() {
      try {
        const res = await fetch("/api/composio/connect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            appSlug: tool.slug,
            action: "initiate",
            userId,
          }),
        });

        const data = await res.json();
        if (isMounted && data.redirectUrl) {
          setConnectUrl(data.redirectUrl);
          if (data.connectedAccountId) {
            setConnectedAccountId(data.connectedAccountId);
          }

          const cleanUrl = data.redirectUrl.replace(/^https?:\/\//, "");
          setDisplayAddress(cleanUrl);

          // Automatically launch the real popup window
          try {
            window.open(
              data.redirectUrl,
              "ComposioAuthWindow",
              "width=540,height=700,scrollbars=yes,resizable=yes"
            );
          } catch {
            // Popup blocker might block auto-open
          }

          setAuthStep("ready");
        }
      } catch (err) {
        console.warn("Failed to generate live connect link:", err);
        if (isMounted) {
          setDisplayAddress(`connect.composio.dev/link/${tool.slug}`);
          setAuthStep("ready");
        }
      }
    }

    initLink();

    return () => {
      isMounted = false;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [isOpen, tool.slug, userId]);

  // Status Polling when connectedAccountId is available
  useEffect(() => {
    if (!isOpen || !connectedAccountId || authStep === "success") return;

    pollIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch("/api/composio/connect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "check_status",
            appSlug: tool.slug,
            connectedAccountId,
            userId,
          }),
        });

        const data = await res.json();
        if (data.isActive) {
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          handleAuthorize();
        }
      } catch {}
    }, 3000);

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [isOpen, connectedAccountId, authStep, tool.slug, userId]);

  if (!isOpen) return null;

  const handleAuthorize = async () => {
    setAuthStep("connecting");

    try {
      // Confirm and persist to database
      const res = await fetch("/api/composio/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appSlug: tool.slug,
          userId,
          accountIdentifier: userEmail.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to connect.");
      }

      setAuthStep("success");

      setTimeout(() => {
        onSuccess(userEmail);
        onClose();
      }, 800);
    } catch (err) {
      console.error("Authorization error:", err);
      setAuthStep("ready");
    }
  };

  const handleOpenExternalWindow = () => {
    const url = connectUrl || `https://connect.composio.dev/link/${tool.slug}`;
    if (typeof window !== "undefined") {
      window.open(url, "ComposioAuthWindow", "width=540,height=700,scrollbars=yes,resizable=yes");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-in fade-in">
      {/* Container holding the dual-window layout (Popup on Left, Info Modal on Right) matching exact wireframe */}
      <div className="relative flex flex-col lg:flex-row items-center justify-center gap-6 max-w-4xl w-full">
        {/* ======================================================== */}
        {/* 1. THE POPUP WINDOW (LEFT WINDOW MATCHING EXACT SCREENSHOT) */}
        {/* ======================================================== */}
        <div className="w-full max-w-[340px] sm:max-w-[360px] overflow-hidden rounded-2xl border border-border/80 bg-background shadow-2xl transition-all">
          {/* macOS Chrome Header Bar */}
          <div className="flex h-9 items-center justify-between border-b border-border/70 bg-muted/60 px-3">
            {/* macOS Traffic Light Buttons */}
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56] border border-black/10 inline-block" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E] border border-black/10 inline-block" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F] border border-black/10 inline-block" />
            </div>

            {/* Window Title */}
            <span className="text-[11px] font-medium text-muted-foreground flex items-center gap-1">
              Composio
            </span>

            <div className="w-10" />
          </div>

          {/* Browser Address Bar */}
          <div className="flex items-center gap-2 border-b border-border/50 bg-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0 animate-pulse" />
            <span className="truncate font-mono text-[10.5px]">
              {displayAddress}
            </span>
          </div>

          {/* Window Body: Composio Connection Card with Gradient Banner */}
          <div className="p-5">
            <div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
              {/* Gradient Banner with Two Floating Logos */}
              <div className="relative flex h-28 items-center justify-center bg-linear-to-r from-purple-200/40 via-amber-100/40 to-rose-200/40 dark:from-purple-950/40 dark:via-amber-950/20 dark:to-rose-950/30 p-4">
                <div className="flex items-center gap-3">
                  {/* Composio Logo Badge */}
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-md text-black ring-1 ring-black/5 dark:bg-zinc-900 dark:text-white">
                    <span className="font-extrabold text-base tracking-tighter">⬢</span>
                  </div>

                  {/* Connecting Arrow */}
                  <div className="flex items-center text-muted-foreground/60">
                    <span className="h-0.5 w-3 bg-muted-foreground/30 inline-block" />
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground/60" />
                  </div>

                  {/* App Logo Badge */}
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-md ring-1 ring-black/5"
                    style={{ backgroundColor: tool.brandColor }}
                  >
                    {renderAppIcon(tool.slug, "h-5 w-5")}
                  </div>
                </div>
              </div>

              {/* Title & Copy */}
              <div className="p-5 text-center space-y-2">
                <h3 className="font-bold text-foreground text-sm tracking-tight leading-snug">
                  Composio wants to connect to your {tool.name}
                </h3>
                <div className="text-[11.5px] text-muted-foreground leading-relaxed">
                  <p>Taking you to {tool.name}</p>
                  <p>Please authenticate to continue</p>
                </div>

                {/* Connecting Action Button (Matching the grey 'Connecting...' button in user's image) */}
                <div className="pt-3">
                  {authStep === "connecting" && (
                    <button
                      type="button"
                      disabled
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-700 text-white py-2.5 px-4 text-xs font-semibold shadow opacity-90 cursor-wait dark:bg-zinc-700"
                    >
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Connecting...</span>
                    </button>
                  )}

                  {authStep === "ready" && (
                    <button
                      type="button"
                      onClick={handleAuthorize}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-xs font-semibold text-white shadow transition-all hover:opacity-95 active:scale-[0.99] cursor-pointer"
                      style={{ backgroundColor: tool.brandColor }}
                    >
                      <span>Authorize with {tool.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}

                  {authStep === "success" && (
                    <div className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-white py-2.5 px-4 text-xs font-semibold shadow animate-in fade-in">
                      <Check className="h-4 w-4" />
                      <span>Successfully Connected!</span>
                    </div>
                  )}
                </div>

                {/* Footer Brand */}
                <div className="pt-3 flex items-center justify-center gap-1 text-[11px] text-muted-foreground/80">
                  <span className="font-medium">Secured by</span>
                  <span className="font-bold text-foreground flex items-center gap-0.5">
                    ⬢ Composio
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================== */}
        {/* 2. THE BACKGROUND DETAILS MODAL (RIGHT WINDOW IN IMAGE)  */}
        {/* ======================================================== */}
        <div className="w-full max-w-[380px] sm:max-w-[400px] overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl p-5 space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                style={{ backgroundColor: tool.brandColor }}
              >
                {renderAppIcon(tool.slug, "h-5 w-5")}
              </div>
              <div>
                <h3 className="font-bold text-foreground text-sm">{tool.name}</h3>
                <p className="text-[11px] text-muted-foreground">{tool.category}</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-muted-foreground leading-relaxed">
            {tool.description}
          </p>

          {/* Section: WHAT YOUR AGENTS CAN DO */}
          <div className="space-y-2 pt-1">
            <h4 className="text-[10.5px] font-bold uppercase tracking-wider text-muted-foreground">
              What your agents can do
            </h4>
            <ul className="space-y-1.5 text-xs text-foreground/90">
              {tool.popularActions.map((action, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Status Box */}
          <div className="rounded-xl border border-border/60 bg-muted/40 p-3 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="font-medium text-foreground">
                {authStep === "success" ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <Check className="h-3 w-3" />
                    Connected
                  </span>
                ) : (
                  "Not connected"
                )}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Sign-in handled by</span>
              <button
                type="button"
                onClick={handleOpenExternalWindow}
                className="inline-flex items-center gap-1 font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
              >
                <span>Composio</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground" />
              </button>
            </div>
          </div>

          {/* Bottom Prompt & Cancel button */}
          <div className="pt-2 flex items-center justify-between gap-3 text-xs">
            <div className="text-[11px] text-muted-foreground leading-snug">
              Finish signing in to {tool.name} in the new window...{" "}
              <button
                type="button"
                onClick={handleOpenExternalWindow}
                className="font-semibold text-primary hover:underline cursor-pointer"
              >
                Open it again ↗
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}