"use client";

export const dynamic = "force-dynamic";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Layers, Loader2 } from "lucide-react";
import { useDashboard } from "@/components/dashboard-context";
import { DashboardWidgetsGrid } from "@/components/widgets/dashboard-widgets-grid";
import { WidgetRecord, WidgetSize } from "@/lib/widgets/types";

export default function DashboardPage() {
  const { activeDashboard, setShowCreateAgentModal } = useDashboard();
  const [widgets, setWidgets] = useState<WidgetRecord[]>([]);
  const [loadingWidgets, setLoadingWidgets] = useState(true);

  // Fetch widgets for active dashboard
  const fetchDashboardWidgets = async () => {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const dashParam = activeDashboard?.id
        ? `?dashboardId=${encodeURIComponent(activeDashboard.id)}`
        : "";
      const res = await fetch(`/api/widgets${dashParam}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setWidgets(data.widgets || []);
      }
    } catch (err) {
      console.error("Failed to load dashboard widgets:", err);
    } finally {
      setLoadingWidgets(false);
    }
  };

  useEffect(() => {
    fetchDashboardWidgets();
  }, [activeDashboard?.id]);

  // Handle widget size change
  const handleSizeChange = async (widgetId: string, size: WidgetSize) => {
    // Optimistic update
    setWidgets((prev) =>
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
                    color: "#2563EB",
                    description: "",
                  },
                  sizes: {
                    small: {},
                    medium: {},
                    large: {},
                  },
                }),
                size,
              },
            }
          : w
      )
    );

    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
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

  // Handle widget delete
  const handleDeleteWidget = async (widgetId: string) => {
    setWidgets((prev) => prev.filter((w) => w.id !== widgetId));

    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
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

  // Handle widget sync
  const handleSyncWidget = async (widgetId: string) => {
    try {
      const token =
        typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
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

      await fetchDashboardWidgets();
    } catch (err) {
      console.error("Failed to sync widget:", err);
    }
  };

  if (loadingWidgets) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span>Loading dashboard widgets...</span>
        </div>
      </div>
    );
  }

  // If widgets exist, render the full interactive grid
  if (widgets.length > 0) {
    return (
      <DashboardWidgetsGrid
        dashboardName={activeDashboard?.name || "Main Dashboard"}
        dashboardColor={activeDashboard?.color || "#2563EB"}
        widgets={widgets}
        onSizeChange={handleSizeChange}
        onDelete={handleDeleteWidget}
        onSync={handleSyncWidget}
        onCreateAgentClick={() => setShowCreateAgentModal(true)}
      />
    );
  }

  // Otherwise, render blueprint empty state
  return (
    <div className="h-full w-full overflow-hidden flex items-center justify-center">
      {/* Blueprint Canvas Container with Dotted/Subtle Border matching Wireframe */}
      <div className="relative flex h-full w-full items-center justify-center rounded-2xl border-2 border-dashed border-border/80 bg-muted/10 p-6 transition-colors dark:bg-muted/5">
        {/* Visual Empty State Content */}
        <div className="flex max-w-md flex-col items-center text-center">
          {/* Clean Modern Window Illustration matching wireframe */}
          <div className="relative mb-5 w-52 sm:w-60">
            {/* Outer Window Frame */}
            <div className="overflow-hidden rounded-2xl border-2 border-blue-200/80 bg-card p-3 shadow-xl shadow-blue-500/5 dark:border-blue-900/50">
              {/* Traffic Light Dots */}
              <div className="mb-2.5 flex items-center gap-1.5 border-b border-border/60 pb-2">
                <div className="h-2 w-2 rounded-full bg-blue-300 dark:bg-blue-800" />
                <div className="h-2 w-2 rounded-full bg-blue-300 dark:bg-blue-800" />
                <div className="h-2 w-2 rounded-full bg-blue-300 dark:bg-blue-800" />
              </div>

              {/* Interior Mockup Blocks */}
              <div className="grid grid-cols-12 gap-2">
                {/* Left Big Card Block */}
                <div className="col-span-7 h-18 rounded-xl bg-blue-100/70 dark:bg-blue-950/50" />
                {/* Right Stacked Blocks */}
                <div className="col-span-5 flex flex-col justify-between space-y-1.5">
                  <div className="h-8 w-full rounded-lg bg-blue-100/60 dark:bg-blue-950/40" />
                  <div className="h-8 w-full rounded-lg bg-blue-100/60 dark:bg-blue-950/40" />
                </div>
              </div>
            </div>

            {/* Subtle Horizontal Base Shadow Lines underneath */}
            <div className="mx-auto mt-3 h-1.5 w-32 rounded-full bg-blue-200/60 dark:bg-blue-950/60" />
            <div className="mx-auto mt-1 h-1 w-20 rounded-full bg-blue-100/50 dark:bg-blue-950/30" />
          </div>

          {/* Headline & Description */}
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            No widgets added yet.
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Connect integrations, automate repetitive tasks, or let your AI agent fleet synthesize smart charts and KPI metrics directly onto your deck.
          </p>

          {/* Action Buttons */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setShowCreateAgentModal(true)}
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.98]"
            >
              <Plus className="h-4 w-4" />
              <span>Create AI Agent</span>
            </button>

            <Link
              href="/create-dashboard?new=true"
              className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground hover:bg-muted shadow-2xs transition-colors"
            >
              <Layers className="h-4 w-4 text-blue-600" />
              <span>New Dashboard</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}