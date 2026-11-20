/**
 * Widget Agent Helper
 * Powers AI Agent decision-making for widget recommendations, 2-design generation,
 * 3-size compilation (Small, Medium, Large), and chat-based widget editing.
 */

import {
  WidgetDesignOption,
  WidgetDesignSelection,
  WidgetRecommendation,
  WidgetDataPayload,
  WidgetSize,
} from "./types";

/**
 * Evaluates whether the AI agent should suggest creating a dashboard widget.
 */
export function shouldRecommendWidget(
  userText: string,
  responseText: string,
  hasToolsRun: boolean = false
): boolean {
  const lowerUser = userText.toLowerCase().trim();
  const lowerResp = responseText.toLowerCase();

  // If user is already in the middle of a design selection or direct edit, don't re-suggest
  if (
    lowerUser.includes("choose design") ||
    lowerUser.includes("select design") ||
    lowerUser.startsWith("edit widget")
  ) {
    return false;
  }

  // Direct explicit user request for widget
  if (
    lowerUser.includes("create a widget") ||
    lowerUser.includes("add a widget") ||
    lowerUser.includes("make a widget") ||
    lowerUser.includes("build a widget") ||
    lowerUser.includes("widget for this") ||
    lowerUser.includes("dashboard widget")
  ) {
    return true;
  }

  // Detect quantitative / metric / analytical patterns
  const metricKeywords = [
    "revenue",
    "growth",
    "arr",
    "mrr",
    "subscriber",
    "views",
    "conversion",
    "calculate",
    "rate",
    "analytics",
    "percentage",
    "checklist",
    "sprint",
    "schedule",
    "latency",
    "uptime",
    "pipeline",
  ];

  const hasMetricKeyword = metricKeywords.some(
    (kw) => lowerUser.includes(kw) || lowerResp.includes(kw)
  );

  // Check for numbers, currency signs, or percentages in the response
  const hasNumbersOrCurrency =
    /[$€£¥]\s?\d+|\b\d+(?:\.\d+)?%|\b\d{2,}(?:,\d{3})*\b/.test(responseText) ||
    /[$€£¥]\s?\d+|\b\d+(?:\.\d+)?%|\b\d{2,}(?:,\d{3})*\b/.test(userText);

  return (hasMetricKeyword && hasNumbersOrCurrency) || hasToolsRun;
}

/**
 * Extracts key metric & title to formulate a WidgetRecommendation.
 */
export function extractWidgetRecommendation(
  userText: string,
  responseText: string,
  agentId: string,
  agentName: string
): WidgetRecommendation {
  let title = "Performance Metric Tracker";
  let primaryMetric = "$28,900";
  let delta = "+14.2%";

  // Extract currency or metric
  const currencyMatch = responseText.match(/([$€£¥]\s?[\d,]+(?:\.\d+)?)/);
  if (currencyMatch) {
    primaryMetric = currencyMatch[1];
  } else {
    const percentMatch = responseText.match(/(\d+(?:\.\d+)?%)/);
    if (percentMatch) {
      primaryMetric = percentMatch[1];
    } else {
      const numberMatch = responseText.match(/\b(\d{2,}(?:,\d{3})*)\b/);
      if (numberMatch) {
        primaryMetric = numberMatch[1] + " Units";
      }
    }
  }

  // Contextual Title derivation
  const lower = userText.toLowerCase();
  if (lower.includes("youtube") || lower.includes("video") || lower.includes("view")) {
    title = "YouTube Video & Channel Analytics";
    delta = "+4.2K views today";
  } else if (lower.includes("revenue") || lower.includes("arr") || lower.includes("mrr")) {
    title = "Monthly Recurring Revenue (ARR)";
    delta = "+131.5% YoY";
  } else if (lower.includes("growth") || lower.includes("rate")) {
    title = "Platform Growth Rate";
    delta = "+28.4% this quarter";
  } else if (lower.includes("email") || lower.includes("inbox") || lower.includes("gmail")) {
    title = "Inbox Priority & Triage";
    delta = "12 urgent items";
  } else if (lower.includes("github") || lower.includes("repo") || lower.includes("trending")) {
    title = "GitHub Trending Repositories";
    delta = "+840 stars this week";
  } else if (lower.includes("task") || lower.includes("sprint") || lower.includes("project")) {
    title = "Sprint Goal & Deliverables";
    delta = "78% on track";
  }

  return {
    id: `rec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    agentId,
    title,
    topic: title,
    promptQuestion:
      "Do you want to add a widget for this? I can create a widget and add it to your dashboard.",
    suggestedType: "metric",
    previewData: {
      primaryMetric,
      delta,
      agentName,
    },
    status: "suggested",
  };
}

/**
 * Generates 2 distinct, professional widget design options for the user.
 */
export function generateWidgetDesignOptions(
  title: string,
  agentId: string,
  agentColor: string = "#2563EB",
  contextMetric?: string
): WidgetDesignSelection {
  const primaryVal = contextMetric || "$28,900";

  // Option A: Metric Trend Card (Clean Large KPI with Area Sparkline)
  const optionA: WidgetDesignOption = {
    id: "option_a",
    title: `${title} (Metric Trend)`,
    subtitle: "High-contrast KPI with growth sparkline",
    style: "metric_trend",
    color: agentColor || "#2563EB",
    primaryMetric: primaryVal,
    delta: "+131.5%",
    deltaType: "positive",
    chartData: [
      { name: "Mon", value: 32 },
      { name: "Tue", value: 45 },
      { name: "Wed", value: 40 },
      { name: "Thu", value: 65 },
      { name: "Fri", value: 58 },
      { name: "Sat", value: 85 },
      { name: "Sun", value: 100 },
    ],
    breakdownItems: [
      { label: "Target Quota", value: "$35,000", badge: "82%" },
      { label: "Run Velocity", value: "+14.2/day", badge: "High" },
      { label: "Sync Status", value: "Active", badge: "Live" },
    ],
    description:
      "Modern metric card featuring large KPI typography, directional growth badge, and dynamic gradient sparkline.",
  };

  // Option B: Visual Progress / Donut Gauge Breakdown
  const optionB: WidgetDesignOption = {
    id: "option_b",
    title: `${title} (Progress Breakdown)`,
    subtitle: "Segmented goal gauge with telemetry breakdown",
    style: "donut_gauge",
    color: "#6366F1", // Indigo
    primaryMetric: "78% Complete",
    delta: "+18% vs last week",
    deltaType: "positive",
    chartData: [
      { name: "Completed", value: 52 },
      { name: "In Progress", value: 26 },
      { name: "Pending", value: 22 },
    ],
    breakdownItems: [
      { label: "Completed Items", value: "24 tasks", badge: "Done" },
      { label: "In Review", value: "8 items", badge: "Pending" },
      { label: "Health Score", value: "99.4%", badge: "Optimal" },
    ],
    description:
      "Visual progress gauge with segmented progress tracking, milestone percentages, and categorized item pills.",
  };

  return {
    id: `sel_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title,
    agentId,
    options: [optionA, optionB],
    status: "pending_choice",
  };
}

/**
 * Compiles 3 responsive sizes (Small, Medium, Large) for the chosen design.
 */
export function compileWidgetSizes(
  chosenOption: WidgetDesignOption,
  agentId: string,
  agentName: string
): WidgetDataPayload {
  return {
    size: "medium", // Default addition in Medium size
    activeOption: chosenOption,
    sizes: {
      small: {
        compactMetric: chosenOption.primaryMetric || "$28,900",
        badge: chosenOption.delta || "+14.2%",
      },
      medium: {
        primaryMetric: chosenOption.primaryMetric || "$28,900",
        delta: chosenOption.delta || "+14.2%",
        chartType: chosenOption.style,
      },
      large: {
        primaryMetric: chosenOption.primaryMetric || "$28,900",
        delta: chosenOption.delta || "+14.2%",
        expandedChart: true,
        detailedLogs: true,
      },
    },
    sourceAgentId: agentId,
    sourceAgentName: agentName,
    lastSyncedAt: new Date().toISOString(),
  };
}

/**
 * Detects if user prompt is requesting to edit an existing widget using Agent Chat.
 */
export function detectWidgetEditIntent(text: string): {
  isEdit: boolean;
  widgetTitle?: string;
  newColor?: string;
  newTitle?: string;
  newMetric?: string;
} {
  const lower = text.toLowerCase();

  const isEdit =
    lower.startsWith("edit widget") ||
    lower.includes("edit widget") ||
    lower.includes("modify widget") ||
    lower.includes("change widget") ||
    lower.includes("rename widget") ||
    lower.includes("update widget");

  if (!isEdit) {
    return { isEdit: false };
  }

  // Detect color requests
  let newColor: string | undefined = undefined;
  if (lower.includes("blue")) newColor = "#2563EB";
  else if (lower.includes("purple") || lower.includes("indigo")) newColor = "#6366F1";
  else if (lower.includes("green") || lower.includes("emerald") || lower.includes("mint")) newColor = "#10B981";
  else if (lower.includes("red") || lower.includes("rose")) newColor = "#EF4444";
  else if (lower.includes("amber") || lower.includes("orange")) newColor = "#F59E0B";
  else if (lower.includes("pink")) newColor = "#EC4899";

  // Detect title change
  const renameMatch = text.match(/(?:rename|change\s+name\s+to|title\s+to)\s+["']?([^"'\n,]+)["']?/i);
  const newTitle = renameMatch ? renameMatch[1].trim() : undefined;

  // Detect metric update
  const metricMatch = text.match(/(?:metric|target|value)\s+(?:to|=)\s+["']?([^"'\n,]+)["']?/i);
  const newMetric = metricMatch ? metricMatch[1].trim() : undefined;

  return {
    isEdit: true,
    newColor,
    newTitle,
    newMetric,
  };
}
