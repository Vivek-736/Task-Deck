export type WidgetSize = "small" | "medium" | "large";

export interface WidgetDesignOption {
  id: "option_a" | "option_b";
  title: string;
  subtitle?: string;
  style:
    | "metric_trend"
    | "bar_breakdown"
    | "donut_gauge"
    | "area_chart"
    | "checklist"
    | "telemetry_logs";
  color: string;
  iconName?: string;
  primaryMetric?: string;
  delta?: string;
  deltaType?: "positive" | "negative" | "neutral";
  chartData?: Array<{ name: string; value: number; secondary?: number }>;
  breakdownItems?: Array<{ label: string; value: string; badge?: string; status?: string }>;
  checklistItems?: Array<{ id: string; text: string; done: boolean }>;
  description: string;
}

export interface WidgetRecommendation {
  id: string;
  agentId: string;
  title: string;
  topic: string;
  promptQuestion: string; // "Do you want to add a widget for this? I can create a widget and add it to your dashboard."
  suggestedType: string;
  previewData?: any;
  status: "suggested" | "accepted" | "declined";
}

export interface WidgetDesignSelection {
  id: string;
  recommendationId?: string;
  title: string;
  agentId: string;
  dashboardId?: string;
  options: [WidgetDesignOption, WidgetDesignOption];
  selectedOptionId?: "option_a" | "option_b";
  status: "pending_choice" | "created";
}

export interface WidgetDataPayload {
  size: WidgetSize;
  activeOption: WidgetDesignOption;
  sizes: {
    small: {
      compactMetric?: string;
      badge?: string;
    };
    medium: {
      primaryMetric?: string;
      delta?: string;
      chartType?: string;
    };
    large: {
      primaryMetric?: string;
      delta?: string;
      expandedChart?: boolean;
      detailedLogs?: boolean;
    };
  };
  scheduleId?: string;
  scheduleTaskName?: string;
  lastSyncedAt?: string;
  sourceAgentId?: string;
  sourceAgentName?: string;
}

export interface WidgetRecord {
  id: string;
  userId: string;
  dashboardId?: string | null;
  agentId?: string | null;
  title: string;
  type: string;
  data: string | null;
  createdAt: Date | string;
  parsedData?: WidgetDataPayload;
}