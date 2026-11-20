"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { WidgetRecord, WidgetSize } from "@/lib/widgets/types";
import { WidgetCard } from "./widget-card";
import { Plus, Bot, LayoutGrid, Layers, RefreshCw } from "lucide-react";

interface DashboardWidgetsGridProps {
  dashboardName: string;
  dashboardColor?: string;
  widgets: WidgetRecord[];
  onSizeChange: (widgetId: string, size: WidgetSize) => void;
  onDelete: (widgetId: string) => void;
  onSync: (widgetId: string) => void;
  onCreateAgentClick: () => void;
}

export function DashboardWidgetsGrid({
  dashboardName,
  dashboardColor = "#2563EB",
  widgets,
  onSizeChange,
  onDelete,
  onSync,
  onCreateAgentClick,
}: DashboardWidgetsGridProps) {
  const router = useRouter();

  const handleEditWithAgent = (widget: WidgetRecord) => {
    if (widget.agentId) {
      router.push(`/dashboard/${widget.agentId}?editWidget=${encodeURIComponent(widget.title)}`);
    } else {
      router.push(`/dashboard`);
    }
  };

  return (
    <div className="h-full w-full overflow-y-auto p-4 sm:p-6 space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-full shadow-xs"
              style={{ backgroundColor: dashboardColor }}
            />
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {dashboardName}
            </h1>
            <span className="rounded-full bg-blue-500/10 px-2.5 py-0.5 text-xs font-bold text-blue-600 dark:text-blue-400">
              {widgets.length} {widgets.length === 1 ? "Widget" : "Widgets"}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Live operational canvas with automated agent telemetry and smart charts.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onCreateAgentClick}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 active:scale-95"
          >
            <Bot className="h-3.5 w-3.5" />
            <span>Create AI Agent</span>
          </button>

          <Link
            href="/create-dashboard?new=true"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted shadow-2xs transition-colors"
          >
            <Layers className="h-3.5 w-3.5 text-blue-600" />
            <span>New Deck</span>
          </Link>
        </div>
      </div>

      {/* Widgets Responsive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {widgets.map((w) => (
          <WidgetCard
            key={w.id}
            widget={w}
            onSizeChange={onSizeChange}
            onDelete={onDelete}
            onEditWithAgent={handleEditWithAgent}
            onSync={onSync}
          />
        ))}
      </div>
    </div>
  );
}