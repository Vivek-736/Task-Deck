"use client";

import React, { useState } from "react";
import { WidgetDesignSelection, WidgetDesignOption } from "@/lib/widgets/types";
import {
  Palette,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  BarChart3,
  PieChart,
  Layers,
  ArrowRight,
} from "lucide-react";

interface WidgetDesignSelectorCardProps {
  selection: WidgetDesignSelection;
  agentName: string;
  onSelectOption: (option: WidgetDesignOption) => void;
}

export function WidgetDesignSelectorCard({
  selection,
  agentName,
  onSelectOption,
}: WidgetDesignSelectorCardProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    selection?.selectedOptionId || null
  );

  const handleSelect = (option: WidgetDesignOption) => {
    setSelectedId(option.id);
    onSelectOption(option);
  };

  const options = Array.isArray(selection?.options) ? selection.options : [];
  const optA = options[0];
  const optB = options[1];

  if (!selection) return null;

  // If options array is empty or unavailable (e.g. historical persisted state)
  if (!optA || !optB) {
    if (selection.status === "created") {
      return (
        <div className="my-3 w-full max-w-full sm:max-w-2xl overflow-hidden rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              Widget &ldquo;{selection.title || "Dashboard Widget"}&rdquo; Added to Deck (Medium)
            </span>
          </div>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Added to your active dashboard in default Medium size and pinned to the agent workspace header bar.
          </p>
        </div>
      );
    }
    return null;
  }

  return (
    <div className="my-3 w-full max-w-full sm:max-w-2xl overflow-hidden rounded-2xl border-2 border-indigo-500/30 bg-card p-4 sm:p-5 shadow-lg shadow-indigo-500/5 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/40 text-indigo-600 dark:text-indigo-400">
            <Palette className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-bold text-foreground tracking-tight">
                Choose a Widget Design
              </h4>
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-2.5 w-2.5" />
                2 Options Generated
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Select your preferred visual layout for &ldquo;{selection.title}&rdquo;
            </p>
          </div>
        </div>

        <span className="text-[10px] font-mono text-muted-foreground uppercase bg-muted/40 px-2 py-0.5 rounded">
          Medium Default
        </span>
      </div>

      {selection.status === "created" && (
        <div className="mt-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400 flex items-center justify-between">
          <span className="flex items-center gap-1.5 font-bold">
            <CheckCircle2 className="h-4 w-4" />
            <span>Widget Added to Dashboard (Medium Default)</span>
          </span>
          <span className="font-mono text-[10px]">S · M · L Compiled</span>
        </div>
      )}

      {/* 2 Design Options Side by Side */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-4">
        {/* OPTION A: Metric & Trend Style */}
        <div
          className={`relative flex flex-col justify-between rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
            selectedId === optA.id
              ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/20 shadow-md shadow-blue-500/10 ring-2 ring-blue-500/20"
              : "border-border/80 bg-background hover:border-blue-400/80 hover:bg-muted/30"
          }`}
          onClick={() => handleSelect(optA)}
        >
          {selectedId === optA.id && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-blue-600 text-white px-2 py-0.5 text-[10px] font-bold shadow-xs">
              <CheckCircle2 className="h-3 w-3" />
              Selected
            </div>
          )}

          <div>
            {/* Top Label */}
            <div className="flex items-center gap-2">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: optA.color }}
              >
                <TrendingUp className="h-3.5 w-3.5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Design Option A
                </span>
                <h5 className="text-xs font-bold text-foreground line-clamp-1">
                  {optA.title}
                </h5>
              </div>
            </div>

            {/* Visual Graphic Mockup: Metric + Sparkline/Area */}
            <div className="my-3 rounded-lg border border-border/70 bg-muted/20 p-2.5 space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-black font-mono tracking-tight text-foreground">
                  {optA.primaryMetric || "KPI Metric"}
                </span>
                {optA.delta && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
                    {optA.delta}
                  </span>
                )}
              </div>

              {/* Mini Sparkline / Area Chart Graphic */}
              <div className="h-10 w-full overflow-hidden flex items-end gap-1 pt-1">
                {[35, 45, 40, 60, 55, 75, 90, 85, 100].map((v, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-xs transition-all"
                    style={{
                      height: `${v}%`,
                      backgroundColor: optA.color,
                      opacity: 0.35 + (i / 9) * 0.65,
                    }}
                  />
                ))}
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {optA.description}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSelect(optA);
            }}
            className={`mt-3.5 w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              selectedId === optA.id
                ? "bg-blue-600 text-white shadow-xs hover:bg-blue-700"
                : "border border-border bg-muted/50 text-foreground hover:bg-muted"
            }`}
          >
            <span>{selectedId === optA.id ? "Design Selected" : "Choose Design A"}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        {/* OPTION B: Visual Breakdown / Donut Gauge Style */}
        <div
          className={`relative flex flex-col justify-between rounded-xl border-2 p-3.5 transition-all cursor-pointer ${
            selectedId === optB.id
              ? "border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20 shadow-md shadow-indigo-500/10 ring-2 ring-indigo-500/20"
              : "border-border/80 bg-background hover:border-indigo-400/80 hover:bg-muted/30"
          }`}
          onClick={() => handleSelect(optB)}
        >
          {selectedId === optB.id && (
            <div className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-indigo-600 text-white px-2 py-0.5 text-[10px] font-bold shadow-xs">
              <CheckCircle2 className="h-3 w-3" />
              Selected
            </div>
          )}

          <div>
            {/* Top Label */}
            <div className="flex items-center gap-2">
              <div
                className="flex h-7 w-7 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: optB.color }}
              >
                <PieChart className="h-3.5 w-3.5" />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  Design Option B
                </span>
                <h5 className="text-xs font-bold text-foreground line-clamp-1">
                  {optB.title}
                </h5>
              </div>
            </div>

            {/* Visual Graphic Mockup: Donut / Progress Breakdown */}
            <div className="my-3 rounded-lg border border-border/70 bg-muted/20 p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-foreground">Target Completion</span>
                <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  78% Goal
                </span>
              </div>

              {/* Progress Bar with multi-segment colors */}
              <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden flex">
                <div className="h-full bg-indigo-600" style={{ width: "52%" }} />
                <div className="h-full bg-emerald-500" style={{ width: "26%" }} />
                <div className="h-full bg-amber-400" style={{ width: "12%" }} />
              </div>

              {/* Categorized Breakdown Pills */}
              <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                <div className="flex items-center justify-between text-[10px] rounded bg-background px-1.5 py-0.5 border border-border/60">
                  <span className="text-muted-foreground truncate">Completed</span>
                  <span className="font-bold font-mono text-foreground">52%</span>
                </div>
                <div className="flex items-center justify-between text-[10px] rounded bg-background px-1.5 py-0.5 border border-border/60">
                  <span className="text-muted-foreground truncate">In Progress</span>
                  <span className="font-bold font-mono text-foreground">26%</span>
                </div>
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {optB.description}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleSelect(optB);
            }}
            className={`mt-3.5 w-full inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              selectedId === optB.id
                ? "bg-indigo-600 text-white shadow-xs hover:bg-indigo-700"
                : "border border-border bg-muted/50 text-foreground hover:bg-muted"
            }`}
          >
            <span>{selectedId === optB.id ? "Design Selected" : "Choose Design B"}</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Footer Note explaining 3 sizes */}
      <div className="mt-3.5 pt-2.5 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-indigo-500" />
          <span>Small, Medium, & Large sizes are automatically compiled.</span>
        </span>
        <span className="font-medium text-foreground">Switch anytime on deck</span>
      </div>
    </div>
  );
}