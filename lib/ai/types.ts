/**
 * Core AI Agent Engine Types for Task-Deck
 * Model-agnostic design supporting Puter.js, BYOK providers, Tools, and Cloud Browser.
 */

import {
  WidgetSize,
  WidgetDesignOption,
  WidgetRecommendation,
  WidgetDesignSelection,
  WidgetDataPayload,
  WidgetRecord,
} from "../widgets/types";

export type {
  WidgetSize,
  WidgetDesignOption,
  WidgetRecommendation,
  WidgetDesignSelection,
  WidgetDataPayload,
  WidgetRecord,
};

export type MessageRole = "system" | "user" | "assistant" | "tool";

export interface AgentMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp?: string;
  createdAt?: string;
  toolCalls?: ToolCall[];
  toolResults?: ToolResult[];
  confirmationRequest?: ToolConfirmationRequest;
  toolConnectionRequest?: ToolConnectionRequest;
  toolActionResult?: ToolActionResult;
  widgetRecommendation?: WidgetRecommendation;
  widgetDesignSelection?: WidgetDesignSelection;
  widgetCreatedNotice?: { widgetId: string; title: string; size: WidgetSize };
  meta?: {
    model?: string;
    provider?: string;
    latencyMs?: number;
    tokensUsed?: number;
    widgetRecommendation?: WidgetRecommendation;
    widgetDesignSelection?: WidgetDesignSelection;
    widgetCreatedNotice?: { widgetId: string; title: string; size: WidgetSize };
    widgetEditApplied?: any;
    [key: string]: any;
  };
}

export type ModelProviderType =
  | "puter"
  | "openai"
  | "anthropic"
  | "gemini"
  | "cursor"
  | "custom_byok";

export interface ModelConfig {
  provider: ModelProviderType;
  model: string;
  apiKey?: string;
  baseURL?: string;
  temperature?: number;
  maxTokens?: number;
}

/**
 * Default model specification: google/gemini-2.5-flash via Puter.js
 */
export const DEFAULT_MODEL_CONFIG: ModelConfig = {
  provider: "puter",
  model: "google/gemini-2.5-flash",
  temperature: 0.7,
  maxTokens: 2048,
};

export const SUPPORTED_MODELS: {
  id: string;
  name: string;
  provider: ModelProviderType;
  description: string;
  isDefault?: boolean;
}[] = [
  {
    id: "google/gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "puter",
    description: "Default fast, intelligent multi-step reasoning via Puter.js",
    isDefault: true,
  },
  {
    id: "claude-3-7-sonnet",
    name: "Claude 3.7 Sonnet",
    provider: "anthropic",
    description: "Hybrid reasoning & deep analytical problem solving (BYOK)",
  },
  {
    id: "claude-3-5-sonnet",
    name: "Claude 3.5 Sonnet",
    provider: "anthropic",
    description: "High-precision reasoning & structured generation (BYOK)",
  },
  {
    id: "gpt-4o",
    name: "ChatGPT (GPT-4o)",
    provider: "openai",
    description: "Omni-model for complex tasks and fast execution (BYOK)",
  },
  {
    id: "codex",
    name: "OpenAI Codex",
    provider: "openai",
    description: "Specialized code inspection and refactoring",
  },
  {
    id: "cursor-ai",
    name: "Cursor AI",
    provider: "cursor",
    description: "Cursor subscription / endpoint integration",
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek R1",
    provider: "puter",
    description: "Open reasoning model via Puter.js",
  },
  {
    id: "custom",
    name: "Custom LLM Endpoint",
    provider: "custom_byok",
    description: "Any OpenAI-compatible or local Ollama endpoint",
  },
];

// ============================================================================
// Tool & Integration Types
// ============================================================================

export type ToolPermissionScope = "read" | "write" | "admin";

export interface ToolParameterProperty {
  type: "string" | "number" | "boolean" | "object" | "array";
  description: string;
  required?: boolean;
  enum?: string[];
  default?: any;
}

export interface ToolDefinition {
  name: string;
  displayName: string;
  description: string;
  scope: ToolPermissionScope;
  requiresConfirmation: boolean;
  parameters: {
    type: "object";
    properties: Record<string, ToolParameterProperty>;
    required?: string[];
  };
  execute: (args: Record<string, any>, context: AgentExecutionContext) => Promise<any>;
}

export interface ToolCall {
  id: string;
  toolName: string;
  arguments: Record<string, any>;
}

export interface ToolResult {
  toolCallId: string;
  toolName: string;
  output: any;
  status: "success" | "error" | "rejected";
  error?: string;
}

export interface ToolConfirmationRequest {
  id: string;
  toolName: string;
  actionTitle: string;
  actionSummary: string;
  arguments: Record<string, any>;
  status: "pending" | "approved" | "rejected";
}

export interface ToolConnectionRequest {
  id: string;
  appSlug: string;
  appName: string;
  appLogo?: string;
  brandColor?: string;
  appDescription?: string;
  category?: string;
  requiredScopes?: string[];
  pendingUserQuery: string;
  targetAction?: string;
  status: "pending" | "connected" | "failed";
}

export interface ToolActionResult {
  id: string;
  appSlug: string;
  appName: string;
  actionName: string;
  status: "success" | "error";
  summary: string;
  details?: Record<string, any>;
  data?: any;
  timestamp: string;
}

// ============================================================================
// Cloud Browser Session Types
// ============================================================================

export type BrowserActionType =
  | "navigate"
  | "click"
  | "fill"
  | "screenshot"
  | "extract_dom"
  | "extract_text"
  | "wait"
  | "act"
  | "observe"
  | "extract"
  | "crawl"
  | "scroll";

export interface BrowserAction {
  type: BrowserActionType;
  url?: string;
  selector?: string;
  text?: string;
  instruction?: string;
  timeoutMs?: number;
}

export interface BrowserActionResult {
  success: boolean;
  action: BrowserActionType;
  output?: any;
  error?: string;
  durationMs: number;
}

export interface CloudBrowserTelemetry {
  sessionId: string;
  currentUrl: string;
  pageTitle: string;
  status: "idle" | "navigating" | "scraping" | "ready" | "error" | "running" | "completed";
  screenshotUrl?: string;
  debuggerUrl?: string;
  debuggerFullscreenUrl?: string;
  contextId?: string;
  consoleLogs: string[];
  lastUpdated: string;
}

export interface BrowserbaseSessionConfig {
  apiKey?: string;
  projectId?: string;
  contextId?: string;
  persist?: boolean;
  maxTurns?: number;
}

// ============================================================================
// Agent Context & Execution State
// ============================================================================

export interface AgentProfile {
  id: string;
  name: string;
  avatar?: string | null;
  color?: string | null;
  model: string;
  provider?: ModelProviderType;
  systemPrompt?: string | null;
  status?: string;
}

export interface AgentExecutionContext {
  agent?: AgentProfile;
  user?: {
    id?: string;
    name?: string | null;
    email: string;
  };
  userId?: string;
  agentId?: string;
  browserSession?: CloudBrowserTelemetry;
  availableTools?: ToolDefinition[];
  modelConfig?: ModelConfig;
}