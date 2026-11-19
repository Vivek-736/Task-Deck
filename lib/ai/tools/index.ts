/**
 * Tool Registry & Export Index for TaskDeck Agents
 */

import { ToolDefinition } from "../types";
import { WebSearchTool } from "./web-search-tool";
import { AgentDelegationTool } from "./agent-delegation-tool";
import { CalculatorTool } from "./calculator-tool";
import { SystemDateTimeTool } from "./datetime-tool";
import {
  BrowserbaseNavigateTool,
  BrowserbaseActTool,
  BrowserbaseExtractTool,
  BrowserbaseObserveTool,
  BrowserbaseCrawlTool,
  BROWSERBASE_TOOLS,
} from "./browserbase-tools";
import { GmailSearchTool, GmailSendTool } from "./gmail-tool";
import { NotionSearchTool, NotionCreatePageTool } from "./notion-tool";
import { SlackReadTool, SlackPostTool } from "./slack-tool";

export * from "./tool-interface";
export * from "./web-search-tool";
export * from "./agent-delegation-tool";
export * from "./calculator-tool";
export * from "./datetime-tool";
export * from "./browserbase-tools";
export * from "./gmail-tool";
export * from "./notion-tool";
export * from "./slack-tool";

/**
 * Default basic built-in tools (require ZERO external setup or API keys)
 */
export const DEFAULT_BUILTIN_TOOLS: ToolDefinition[] = [
  WebSearchTool,
  AgentDelegationTool,
  CalculatorTool,
  SystemDateTimeTool,
];

/**
 * Browserbase Cloud Browser tools (Live Chromium & Stagehand)
 */
export { BROWSERBASE_TOOLS };

/**
 * External service integrations (OAuth / Webhook / Workspace connected)
 */
export const EXTERNAL_INTEGRATION_TOOLS: ToolDefinition[] = [
  GmailSearchTool,
  GmailSendTool,
  NotionSearchTool,
  NotionCreatePageTool,
  SlackReadTool,
  SlackPostTool,
];

/**
 * Complete fleet of all available agent tools
 */
export const ALL_TOOLS: ToolDefinition[] = [
  ...DEFAULT_BUILTIN_TOOLS,
  ...BROWSERBASE_TOOLS,
  ...EXTERNAL_INTEGRATION_TOOLS,
];

export function getToolByName(name: string): ToolDefinition | undefined {
  return ALL_TOOLS.find((t) => t.name.toLowerCase() === name.toLowerCase());
}

export function getToolsByScope(scope?: "read" | "write" | "all"): ToolDefinition[] {
  if (!scope || scope === "all") return ALL_TOOLS;
  return ALL_TOOLS.filter((t) => t.scope === scope);
}