"use client";

import React from "react";
import { ToolActionResult } from "@/lib/ai/types";
import { renderAppIcon } from "./tool-connection-card";
import {
  CheckCircle2,
  ExternalLink,
  Clock,
  Sparkles,
  Calendar,
  Video,
  Mail,
  Send,
  MessageSquare,
  FileText,
  GitPullRequest,
  AlertCircle,
  Table,
  Music,
  CreditCard,
  Hash,
} from "lucide-react";

interface ToolActionResultCardProps {
  result: ToolActionResult;
}

export function ToolActionResultCard({ result }: ToolActionResultCardProps) {
  const { appSlug, appName, actionName, status, summary, details, data, timestamp } = result;

  const isSuccess = status === "success";

  return (
    <div className="mt-3 overflow-hidden rounded-2xl border border-border/80 bg-linear-to-b from-card to-card/60 shadow-lg backdrop-blur-md transition-all">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/50 px-4 py-3 bg-muted/30">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            {renderAppIcon(appSlug, "h-4 w-4")}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground text-xs">{appName}</span>
              <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[10.5px] font-medium text-secondary-foreground">
                {actionName}
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5">
              <Clock className="h-3 w-3" />
              {timestamp || "Just now"}
            </span>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
            isSuccess
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {isSuccess ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
          {isSuccess ? "Success" : "Failed"}
        </span>
      </div>

      {/* Main Content Area */}
      <div className="p-4 space-y-3.5">
        {/* Summary */}
        <p className="text-xs text-foreground/90 font-medium leading-relaxed">
          {summary}
        </p>

        {/* Specialized Views for Top Apps */}
        {/* 1. Gmail Threads View */}
        {appSlug === "gmail" && data?.threads && (
          <div className="space-y-2 rounded-xl bg-background/60 p-3 border border-border/40">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-red-500" />
              Inbox Threads Retrieved
            </span>
            <div className="space-y-2 mt-1">
              {data.threads.map((t: any, idx: number) => (
                <div
                  key={idx}
                  className="rounded-lg bg-card/80 p-2.5 border border-border/40 text-xs hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground truncate max-w-[200px]">
                      {t.from}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{t.time}</span>
                  </div>
                  <div className="font-medium text-foreground/90 text-[11.5px] mt-0.5">
                    {t.subject}
                  </div>
                  <div className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                    {t.snippet}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Gmail Outgoing Email Sent */}
        {appSlug === "gmail" && details?.to && (
          <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-2">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-muted-foreground">To:</span>
              <span className="font-mono font-medium text-foreground">{details.to}</span>
            </div>
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="text-muted-foreground">Subject:</span>
              <span className="font-medium text-foreground">{details.subject}</span>
            </div>
            {data?.preview && (
              <div className="mt-2 rounded-lg bg-card p-2.5 border border-border/40 font-mono text-[11px] text-foreground/80 whitespace-pre-wrap">
                {data.preview}
              </div>
            )}
          </div>
        )}

        {/* 3. Google Calendar Events */}
        {appSlug === "googlecalendar" && data?.events && (
          <div className="space-y-2 rounded-xl bg-background/60 p-3 border border-border/40">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-blue-500" />
              Today&apos;s Schedule
            </span>
            <div className="space-y-1.5 mt-1">
              {data.events.map((ev: any, idx: number) => (
                <div
                  key={idx}
                  className="flex items-center justify-between rounded-lg bg-card/80 p-2.5 border border-border/40 text-xs"
                >
                  <div>
                    <span className="font-medium text-foreground block">{ev.title}</span>
                    <span className="text-[11px] text-muted-foreground">{ev.time}</span>
                  </div>
                  <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[10.5px] font-medium text-blue-500">
                    {ev.location}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. Google Calendar Event Created */}
        {appSlug === "googlecalendar" && details?.meetLink && (
          <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground text-xs">{details.title}</span>
              <span className="text-emerald-500 font-medium text-[11px]">Confirmed</span>
            </div>
            <div className="text-[11.5px] text-muted-foreground flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-blue-500" />
              {details.time}
            </div>
            <a
              href={details.meetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              <Video className="h-3.5 w-3.5" />
              Join Google Meet
            </a>
          </div>
        )}

        {/* 5. Slack Channel Dispatch */}
        {appSlug === "slack" && details?.channel && (
          <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Hash className="h-3.5 w-3.5 text-purple-500" />
                {details.channel}
              </span>
              <span className="text-emerald-500 text-[11px] font-medium">Broadcasted</span>
            </div>
            {data?.messageText && (
              <div className="rounded-lg bg-card p-2.5 border border-border/40 text-[11.5px] text-foreground/90 font-mono">
                {data.messageText}
              </div>
            )}
          </div>
        )}

        {/* 6. Notion Page Created */}
        {appSlug === "notion" && details?.pageTitle && (
          <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-foreground" />
                {details.pageTitle}
              </span>
              <span className="text-[11px] text-muted-foreground">{details.parent}</span>
            </div>
            {details.url && (
              <a
                href={details.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline pt-1"
              >
                Open in Notion Workspace
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}

        {/* 7. GitHub PR / Issue */}
        {appSlug === "github" && details?.repository && (
          <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground font-mono">{details.repository}</span>
              <span className="rounded-md bg-purple-500/10 px-2 py-0.5 text-[11px] font-medium text-purple-500">
                {details.status}
              </span>
            </div>
            {details.url && (
              <a
                href={details.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary font-medium hover:underline pt-1"
              >
                View on GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        )}

        {/* 8. Google Sheets */}
        {appSlug === "googlesheets" && details?.spreadsheetName && (
          <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-foreground flex items-center gap-1.5">
                <Table className="h-3.5 w-3.5 text-emerald-500" />
                {details.spreadsheetName}
              </span>
              <span className="text-emerald-500 text-[11px] font-medium">Row Appended</span>
            </div>
            {data?.columns && data?.values && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 font-mono text-[10.5px]">
                {data.columns.map((col: string, idx: number) => (
                  <div key={idx} className="rounded bg-card p-1.5 border border-border/40">
                    <span className="text-muted-foreground block text-[10px]">{col}</span>
                    <span className="font-medium text-foreground truncate block">
                      {data.values[idx]}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 9. Stripe Finance Metrics */}
        {appSlug === "stripe" && details?.mrr && (
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs">
              <span className="text-[11px] text-muted-foreground">Current MRR</span>
              <span className="font-bold text-foreground text-sm block mt-0.5">{details.mrr}</span>
            </div>
            <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs">
              <span className="text-[11px] text-muted-foreground">Subscriptions</span>
              <span className="font-bold text-emerald-500 text-sm block mt-0.5">
                {details.activeSubscriptions} ({details.growth})
              </span>
            </div>
          </div>
        )}

        {/* Generic Structured Key-Value Details fallback */}
        {details &&
          !["gmail", "googlecalendar", "slack", "notion", "github", "googlesheets", "stripe"].includes(
            appSlug
          ) && (
            <div className="rounded-xl bg-background/60 p-3 border border-border/40 text-xs space-y-1.5 font-mono">
              {Object.entries(details).map(([key, val]) => (
                <div key={key} className="flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground capitalize">
                    {key.replace(/([A-Z])/g, " $1")}:
                  </span>
                  <span className="font-medium text-foreground truncate max-w-[200px]">
                    {String(val)}
                  </span>
                </div>
              ))}
            </div>
          )}
      </div>
    </div>
  );
}