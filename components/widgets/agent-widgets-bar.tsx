"use client";

import React, { useRef } from "react";
import { WidgetRecord, WidgetSize } from "@/lib/widgets/types";
import { WidgetCard } from "./widget-card";
import { LayoutGrid, ChevronLeft, ChevronRight, Layers } from "lucide-react";

interface AgentWidgetsBarProps {
  widgets: WidgetRecord[];
  agentName: string;
  onSizeChange: (widgetId: string, size: WidgetSize) => void;
  onDelete: (widgetId: string) => void;
  onEditWithAgent: (widget: WidgetRecord) => void;
  onSync: (widgetId: string) => void;
}

export function AgentWidgetsBar({
  widgets,
  agentName,
  onSizeChange,
  onDelete,
  onEditWithAgent,
  onSync,
}: AgentWidgetsBarProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (!widgets || widgets.length === 0) return null;

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  return (
    <div className="w-full shrink-0 border-b border-border bg-muted/20 p-3 sm:px-5">
      {/* Bar Header */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400">
            <LayoutGrid className="h-3 w-3" />
          </div>
          <span className="text-xs font-bold text-foreground tracking-tight">
            Active Widgets by {agentName}
          </span>
          <span className="rounded-full bg-blue-500/10 px-2 py-0.2 text-[10px] font-bold text-blue-600 dark:text-blue-400">
            {widgets.length}
          </span>
        </div>

        {/* Scroll Navigation Arrows */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={scrollLeft}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            title="Scroll Left"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={scrollRight}
            className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-background text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            title="Scroll Right"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Widgets Stream */}
      <div
        ref={scrollRef}
        className="flex items-start gap-3 overflow-x-auto pb-1.5 scrollbar-none"
      >
        {widgets.map((w) => (
          <WidgetCard
            key={w.id}
            widget={w}
            onSizeChange={onSizeChange}
            onDelete={onDelete}
            onEditWithAgent={onEditWithAgent}
            onSync={onSync}
            compactChatMode={true}
          />
        ))}
      </div>
    </div>
  );
}