"use client";

import React, { useState } from "react";
import { WidgetRecord, WidgetSize, WidgetDesignOption } from "@/lib/widgets/types";
import {
  TrendingUp,
  BarChart2,
  PieChart,
  Layers,
  Sparkles,
  Trash2,
  RefreshCw,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CheckCircle2,
  Bot,
  ExternalLink,
  MoreVertical,
} from "lucide-react";

interface WidgetCardProps {
  widget: WidgetRecord;
  onSizeChange?: (widgetId: string, size: WidgetSize) => void;
  onDelete?: (widgetId: string) => void;
  onEditWithAgent?: (widget: WidgetRecord) => void;
  onSync?: (widgetId: string) => void;
  compactChatMode?: boolean; // When rendered in horizontal scrollbar above agent chat
}

export function WidgetCard({
  widget,
  onSizeChange,
  onDelete,
  onEditWithAgent,
  onSync,
  compactChatMode = false,
}: WidgetCardProps) {
  const parsedData = widget.parsedData;
  const currentSize: WidgetSize = parsedData?.size || "medium";
  const [activeSize, setActiveSize] = useState<WidgetSize>(currentSize);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const activeOption: WidgetDesignOption = parsedData?.activeOption || {
    id: "option_a",
    title: widget.title,
    style: "metric_trend",
    color: "#2563EB",
    primaryMetric: "$28,900",
    delta: "+14.2%",
    deltaType: "positive",
    description: "Synthesized metrics widget",
    chartData: [
      { name: "Mon", value: 30 },
      { name: "Tue", value: 45 },
      { name: "Wed", value: 60 },
      { name: "Thu", value: 55 },
      { name: "Fri", value: 80 },
      { name: "Sat", value: 95 },
    ],
  };

  const activeColor = activeOption.color || "#2563EB";

  const handleSizeClick = (size: WidgetSize) => {
    setActiveSize(size);
    if (onSizeChange) {
      onSizeChange(widget.id, size);
    }
  };

  const handleSyncClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSyncing(true);
    if (onSync) {
      await onSync(widget.id);
    }
    setTimeout(() => setIsSyncing(false), 600);
  };

  // Render chart / sparkline visual
  const renderVisualGraphic = (heightClass = "h-12") => {
    const dataPoints = activeOption.chartData || [
      { name: "1", value: 30 },
      { name: "2", value: 45 },
      { name: "3", value: 40 },
      { name: "4", value: 70 },
      { name: "5", value: 65 },
      { name: "6", value: 90 },
      { name: "7", value: 100 },
    ];

    if (activeOption.style === "donut_gauge") {
      return (
        <div className="w-full space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-muted-foreground">Progress Goal</span>
            <span style={{ color: activeColor }}>
              {activeOption.primaryMetric || "78% Complete"}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-muted overflow-hidden flex">
            <div className="h-full" style={{ width: "65%", backgroundColor: activeColor }} />
            <div className="h-full bg-emerald-500" style={{ width: "20%" }} />
            <div className="h-full bg-amber-400" style={{ width: "10%" }} />
          </div>
        </div>
      );
    }

    // Default: Area / Sparkline Bars
    return (
      <div className={`${heightClass} w-full overflow-hidden flex items-end gap-1.5 pt-1`}>
        {dataPoints.map((dp, i) => {
          const maxVal = Math.max(...dataPoints.map((d) => d.value), 100);
          const heightPercent = Math.min(Math.max((dp.value / maxVal) * 100, 15), 100);
          return (
            <div
              key={i}
              className="flex-1 rounded-t-sm transition-all group relative hover:opacity-100 cursor-pointer"
              style={{
                height: `${heightPercent}%`,
                backgroundColor: activeColor,
                opacity: 0.35 + (i / dataPoints.length) * 0.65,
              }}
              title={`${dp.name}: ${dp.value}`}
            />
          );
        })}
      </div>
    );
  };

  // =========================================================================
  // 1. SMALL SIZE RENDERING
  // =========================================================================
  if (activeSize === "small") {
    return (
      <div
        className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-3.5 shadow-xs transition-all hover:border-border/90 hover:shadow-md ${
          compactChatMode ? "w-64 shrink-0" : "w-full"
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate">
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white font-bold text-xs shadow-2xs"
              style={{ backgroundColor: activeColor }}
            >
              <TrendingUp className="h-3.5 w-3.5" />
            </div>
            <h4 className="text-xs font-bold text-foreground truncate">
              {widget.title}
            </h4>
          </div>

          {/* Size Switcher (S, M, L) */}
          <div className="flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5 text-[9px] font-bold">
            <button
              onClick={() => handleSizeClick("small")}
              className="rounded px-1.5 py-0.5 bg-background text-foreground shadow-2xs"
            >
              S
            </button>
            <button
              onClick={() => handleSizeClick("medium")}
              className="rounded px-1.5 py-0.5 text-muted-foreground hover:text-foreground"
            >
              M
            </button>
            <button
              onClick={() => handleSizeClick("large")}
              className="rounded px-1.5 py-0.5 text-muted-foreground hover:text-foreground"
            >
              L
            </button>
          </div>
        </div>

        {/* Center Primary Metric */}
        <div className="mt-3 flex items-baseline justify-between">
          <span className="text-xl font-black font-mono tracking-tight text-foreground">
            {activeOption.primaryMetric || "$28,900"}
          </span>
          {activeOption.delta && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded">
              <ArrowUpRight className="h-2.5 w-2.5" />
              {activeOption.delta}
            </span>
          )}
        </div>

        {/* Action icons on hover */}
        <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center justify-between text-[10px] text-muted-foreground">
          <span className="truncate flex items-center gap-1 font-mono text-[9px]">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Synced
          </span>

          <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
            {onEditWithAgent && (
              <button
                onClick={() => onEditWithAgent(widget)}
                className="hover:text-blue-600 cursor-pointer p-0.5"
                title="Edit with Agent"
              >
                <Sparkles className="h-3 w-3" />
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(widget.id)}
                className="hover:text-red-500 cursor-pointer p-0.5"
                title="Delete widget"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2. LARGE SIZE RENDERING
  // =========================================================================
  if (activeSize === "large") {
    return (
      <div
        className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-xs transition-all hover:border-border/90 hover:shadow-lg ${
          compactChatMode ? "w-[440px] shrink-0" : "w-full col-span-1 md:col-span-2 lg:col-span-3"
        }`}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="flex items-center gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white font-bold shadow-xs"
              style={{ backgroundColor: activeColor }}
            >
              <TrendingUp className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-foreground">{widget.title}</h4>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Sync
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                {activeOption.description || "Synthesized by AI Agent Fleet"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Size Switcher */}
            <div className="flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5 text-xs font-semibold">
              <button
                onClick={() => handleSizeClick("small")}
                className="rounded px-2 py-0.5 text-muted-foreground hover:text-foreground"
              >
                S
              </button>
              <button
                onClick={() => handleSizeClick("medium")}
                className="rounded px-2 py-0.5 text-muted-foreground hover:text-foreground"
              >
                M
              </button>
              <button
                onClick={() => handleSizeClick("large")}
                className="rounded px-2 py-0.5 bg-background text-foreground shadow-2xs font-bold"
              >
                L
              </button>
            </div>

            {/* Edit with Agent */}
            {onEditWithAgent && (
              <button
                onClick={() => onEditWithAgent(widget)}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1 text-xs font-semibold text-foreground hover:bg-muted shadow-2xs transition-colors cursor-pointer"
                title="Edit this widget using Agent Chat"
              >
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                <span>Edit</span>
              </button>
            )}

            {/* Sync Now */}
            <button
              onClick={handleSyncClick}
              disabled={isSyncing}
              className="p-1.5 rounded-lg border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
              title="Sync latest data"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-blue-600" : ""}`} />
            </button>

            {/* Delete */}
            {onDelete && (
              <button
                onClick={() => onDelete(widget.id)}
                className="p-1.5 rounded-lg border border-border/60 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                title="Delete widget"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Main Metric + Expanded Chart */}
        <div className="my-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Primary Metric
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black font-mono text-foreground">
                {activeOption.primaryMetric || "$28,900"}
              </span>
              {activeOption.delta && (
                <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
                  <ArrowUpRight className="h-3 w-3" />
                  {activeOption.delta}
                </span>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Automated telemetry synced with task scheduler.
            </p>
          </div>

          <div className="md:col-span-2">
            {renderVisualGraphic("h-24")}
          </div>
        </div>

        {/* Telemetry Breakdown Table / Items */}
        <div className="pt-3 border-t border-border/60">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground mb-2">
            <span>Automated Task Telemetry & Breakdown</span>
            <span className="text-[10px] font-mono">
              Last synced: {parsedData?.lastSyncedAt ? new Date(parsedData.lastSyncedAt).toLocaleTimeString() : "Live"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(activeOption.breakdownItems || [
              { label: "Target Quota", value: "$35,000", badge: "82%" },
              { label: "Extraction Rate", value: "98.4%", badge: "High" },
              { label: "Task Status", value: "Active", badge: "Live" },
            ]).map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/20 px-3 py-2 text-xs"
              >
                <span className="text-muted-foreground truncate">{item.label}</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold font-mono text-foreground">{item.value}</span>
                  {item.badge && (
                    <span className="text-[9px] rounded bg-muted px-1.5 py-0.5 text-muted-foreground font-semibold">
                      {item.badge}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. MEDIUM SIZE RENDERING (DEFAULT)
  // =========================================================================
  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs transition-all hover:border-border/90 hover:shadow-md ${
        compactChatMode ? "w-80 shrink-0" : "w-full col-span-1 md:col-span-2"
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 border-b border-border/60 pb-3">
        <div className="flex items-center gap-2.5 truncate">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white font-bold text-xs shadow-2xs"
            style={{ backgroundColor: activeColor }}
          >
            <TrendingUp className="h-4 w-4" />
          </div>
          <div className="truncate">
            <h4 className="text-xs sm:text-sm font-bold text-foreground truncate">
              {widget.title}
            </h4>
            <div className="flex items-center gap-1 text-[10px] text-muted-foreground font-mono">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Synced</span>
            </div>
          </div>
        </div>

        {/* Controls: Size Switcher + Actions */}
        <div className="flex items-center gap-1.5">
          {/* Segmented S | M | L Control */}
          <div className="flex items-center rounded-lg border border-border/80 bg-muted/40 p-0.5 text-[10px] font-bold">
            <button
              type="button"
              onClick={() => handleSizeClick("small")}
              className="rounded px-1.5 py-0.5 transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
              title="Small compact layout"
            >
              S
            </button>
            <button
              type="button"
              onClick={() => handleSizeClick("medium")}
              className="rounded px-1.5 py-0.5 transition-colors cursor-pointer bg-background text-foreground shadow-2xs font-bold"
              title="Medium default layout"
            >
              M
            </button>
            <button
              type="button"
              onClick={() => handleSizeClick("large")}
              className="rounded px-1.5 py-0.5 transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
              title="Large expanded layout"
            >
              L
            </button>
          </div>

          {/* Sync Button */}
          <button
            type="button"
            onClick={handleSyncClick}
            disabled={isSyncing}
            className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            title="Sync latest data"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin text-blue-600" : ""}`} />
          </button>

          {/* Edit with Agent */}
          {onEditWithAgent && (
            <button
              type="button"
              onClick={() => onEditWithAgent(widget)}
              className="p-1 rounded-md text-muted-foreground hover:text-blue-600 hover:bg-muted transition-colors cursor-pointer"
              title="Edit with Agent"
            >
              <Sparkles className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Delete Button */}
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(widget.id)}
              className="p-1 rounded-md text-muted-foreground hover:text-red-500 hover:bg-muted transition-colors cursor-pointer"
              title="Delete widget"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main KPI & Delta */}
      <div className="mt-3.5 flex items-baseline justify-between">
        <div>
          <span className="text-2xl font-black font-mono tracking-tight text-foreground">
            {activeOption.primaryMetric || "$28,900"}
          </span>
        </div>
        {activeOption.delta && (
          <span className="inline-flex items-center gap-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full">
            <ArrowUpRight className="h-3 w-3" />
            {activeOption.delta}
          </span>
        )}
      </div>

      {/* Visual Chart / Sparkline */}
      <div className="my-2.5">
        {renderVisualGraphic("h-14")}
      </div>

      {/* Breakdown summary pills */}
      <div className="mt-2.5 pt-2 border-t border-border/60 flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="truncate max-w-[180px]">
          {activeOption.description || "Synthesized by AI agent"}
        </span>
        <span className="font-mono text-[10px]">
          {parsedData?.lastSyncedAt
            ? new Date(parsedData.lastSyncedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "Live Sync"}
        </span>
      </div>
    </div>
  );
}