"use client";

import React, { useState } from "react";
import { WidgetRecommendation } from "@/lib/widgets/types";
import { LayoutGrid, Sparkles, Plus, Check, ArrowRight, X } from "lucide-react";

interface WidgetRecommendationCardProps {
  recommendation: WidgetRecommendation;
  agentName: string;
  agentColor?: string;
  onAccept: (rec: WidgetRecommendation) => void;
  onDecline: (rec: WidgetRecommendation) => void;
}

export function WidgetRecommendationCard({
  recommendation,
  agentName,
  agentColor = "#2563EB",
  onAccept,
  onDecline,
}: WidgetRecommendationCardProps) {
  const [declined, setDeclined] = useState(recommendation?.status === "declined");
  const [accepted, setAccepted] = useState(recommendation?.status === "accepted");

  if (!recommendation) return null;

  if (declined) {
    return (
      <div className="my-2 rounded-xl border border-border/60 bg-muted/20 px-3.5 py-2 text-xs text-muted-foreground italic flex items-center justify-between">
        <span>Widget recommendation dismissed.</span>
        <button
          type="button"
          onClick={() => {
            setDeclined(false);
            onAccept(recommendation);
          }}
          className="not-italic text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
        >
          Create anyway
        </button>
      </div>
    );
  }

  return (
    <div className="my-3 w-full max-w-full sm:max-w-2xl overflow-hidden rounded-2xl border-2 border-blue-500/30 bg-card p-4 sm:p-5 shadow-md shadow-blue-500/5 transition-all">
      {/* Header with Sparkles Badge */}
      <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border shadow-xs"
            style={{
              borderColor: `${agentColor}50`,
              backgroundColor: `${agentColor}15`,
            }}
          >
            <LayoutGrid className="h-4.5 w-4.5" style={{ color: agentColor }} />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-foreground tracking-tight">
                Dashboard Widget Recommendation
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                <Sparkles className="h-2.5 w-2.5" />
                AI Smart Suggest
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Synthesized by {agentName}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setDeclined(true);
            onDecline(recommendation);
          }}
          className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
          title="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Question matching user requirement */}
      <div className="py-3.5 space-y-2">
        <p className="text-sm font-semibold text-foreground leading-snug">
          &ldquo;Do you want to add a widget for this? I can create a widget and add it to your dashboard.&rdquo;
        </p>

        {/* Focus Topic & Preview Pill */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <span className="text-xs text-muted-foreground">Topic:</span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-semibold text-foreground">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: agentColor }}
            />
            {recommendation.title}
          </span>
          {recommendation.previewData?.primaryMetric && (
            <span className="inline-flex items-center rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {recommendation.previewData.primaryMetric}
            </span>
          )}
          {recommendation.previewData?.delta && (
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
              {recommendation.previewData.delta}
            </span>
          )}
        </div>
      </div>

      {/* Interactive CTA Buttons */}
      <div className="flex items-center gap-2.5 pt-2 border-t border-border/50">
        <button
          type="button"
          onClick={() => {
            setAccepted(true);
            onAccept(recommendation);
          }}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Yes, Create Widget</span>
          <ArrowRight className="h-3 w-3" />
        </button>

        <button
          type="button"
          onClick={() => {
            setDeclined(true);
            onDecline(recommendation);
          }}
          className="inline-flex cursor-pointer items-center rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          Maybe Later
        </button>
      </div>
    </div>
  );
}