/**
 * Browserbase Cloud Browser Tools for TaskDeck AI Agents
 * Client-safe tool definitions that communicate with the server-side Browserbase service
 * via Next.js API route (/api/browser).
 */

import { ToolDefinition } from "../types";

/**
 * Dispatches an automated browser request to the server-side Browserbase API route.
 */
async function dispatchBrowserAction(payload: {
  action: "navigate" | "act" | "extract" | "observe" | "crawl";
  url?: string;
  instruction?: string;
  userId?: string;
  agentId?: string;
}) {
  try {
    const endpoint =
      typeof window !== "undefined"
        ? "/api/browser"
        : `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/browser`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      return data.output || data;
    }

    const err = await res.json().catch(() => ({}));
    return {
      success: false,
      error: err.error || "Browserbase action failed",
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || "Failed to contact Browserbase service",
    };
  }
}

export const BrowserbaseNavigateTool: ToolDefinition = {
  name: "browserbase_navigate",
  displayName: "Browserbase Navigate",
  description:
    "Open and navigate to any web URL in the Browserbase Cloud Browser. Starts an on-demand cloud session, preserves login cookies via persistent context, and returns live debugger telemetry.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      url: {
        type: "string",
        description: "The complete web URL to visit (e.g. 'https://github.com/trending', 'https://news.ycombinator.com').",
      },
    },
    required: ["url"],
  },
  async execute(args, context) {
    const url = args.url || "https://example.com";
    const userId = context?.userId || context?.user?.id || context?.user?.email || "user_default";
    const agentId = context?.agentId || context?.agent?.id;

    return await dispatchBrowserAction({
      action: "navigate",
      url,
      userId,
      agentId,
    });
  },
};

export const BrowserbaseActTool: ToolDefinition = {
  name: "browserbase_act",
  displayName: "Browserbase Act",
  description:
    "Perform human-like browser actions on the current page such as clicking buttons, filling out form fields, entering text, selecting dropdowns, and scrolling using Stagehand AI.",
  scope: "write",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      instruction: {
        type: "string",
        description:
          "Natural language instruction for the action (e.g. 'click the pricing tab', 'type john@example.com into email input', 'scroll down to reviews').",
      },
      url: {
        type: "string",
        description: "Optional URL to navigate to before performing the action.",
      },
    },
    required: ["instruction"],
  },
  async execute(args, context) {
    const instruction = args.instruction || "Interact with page";
    const userId = context?.userId || context?.user?.id || context?.user?.email || "user_default";
    const agentId = context?.agentId || context?.agent?.id;

    return await dispatchBrowserAction({
      action: "act",
      url: args.url,
      instruction,
      userId,
      agentId,
    });
  },
};

export const BrowserbaseExtractTool: ToolDefinition = {
  name: "browserbase_extract",
  displayName: "Browserbase Extract",
  description:
    "Extract structured data, text, metrics, tables, pricing tiers, or articles from a web page using Stagehand AI inside Browserbase Cloud Browser.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      instruction: {
        type: "string",
        description: "Natural language description of what data to extract (e.g. 'extract all pricing plans, monthly cost, and features').",
      },
      url: {
        type: "string",
        description: "Optional URL to load and extract from.",
      },
    },
    required: ["instruction"],
  },
  async execute(args, context) {
    const instruction = args.instruction || "Extract key page content";
    const userId = context?.userId || context?.user?.id || context?.user?.email || "user_default";
    const agentId = context?.agentId || context?.agent?.id;

    return await dispatchBrowserAction({
      action: "extract",
      url: args.url,
      instruction,
      userId,
      agentId,
    });
  },
};

export const BrowserbaseObserveTool: ToolDefinition = {
  name: "browserbase_observe",
  displayName: "Browserbase Observe",
  description:
    "Inspect the current web page to find all interactive elements, clickable buttons, input forms, and navigation links using Stagehand AI.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      instruction: {
        type: "string",
        description: "What elements to observe (e.g. 'find all checkout or signup buttons').",
      },
      url: {
        type: "string",
        description: "Optional URL to observe.",
      },
    },
  },
  async execute(args, context) {
    const instruction = args.instruction || "Observe all interactive elements";
    const userId = context?.userId || context?.user?.id || context?.user?.email || "user_default";
    const agentId = context?.agentId || context?.agent?.id;

    return await dispatchBrowserAction({
      action: "observe",
      url: args.url,
      instruction,
      userId,
      agentId,
    });
  },
};

export const BrowserbaseCrawlTool: ToolDefinition = {
  name: "browserbase_crawl",
  displayName: "Browserbase Web Crawler",
  description:
    "Crawl, explore multiple pages, search deep websites, and synthesize findings across web routes using Browserbase Cloud Browser.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      url: {
        type: "string",
        description: "The starting URL to crawl.",
      },
      objective: {
        type: "string",
        description: "Goal of the crawl (e.g. 'research product documentation and find API rate limits').",
      },
    },
    required: ["url"],
  },
  async execute(args, context) {
    const url = args.url || "https://example.com";
    const userId = context?.userId || context?.user?.id || context?.user?.email || "user_default";
    const agentId = context?.agentId || context?.agent?.id;

    return await dispatchBrowserAction({
      action: "crawl",
      url,
      instruction: args.objective,
      userId,
      agentId,
    });
  },
};

export const BROWSERBASE_TOOLS: ToolDefinition[] = [
  BrowserbaseNavigateTool,
  BrowserbaseActTool,
  BrowserbaseExtractTool,
  BrowserbaseObserveTool,
  BrowserbaseCrawlTool,
];