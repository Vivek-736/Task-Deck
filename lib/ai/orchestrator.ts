/**
 * Central AI Agent Orchestrator for Task-Deck
 * Coordinates Puter.js inference, model swapping, multi-step reasoning, tool dispatch, and safety confirmation.
 */

import {
  AgentMessage,
  AgentProfile,
  ModelConfig,
  ToolConfirmationRequest,
  ToolResult,
  DEFAULT_MODEL_CONFIG,
} from "./types";
import { buildAgentSystemPrompt } from "./prompts";
import { getModelProvider } from "./providers";
import { ALL_TOOLS, getToolByName } from "./tools";
import { CloudBrowserSession } from "./browser";

export interface OrchestratorRunOptions {
  agent: AgentProfile;
  user?: { name?: string | null; email: string };
  messages: AgentMessage[];
  modelConfig?: Partial<ModelConfig>;
  activeBrowserSession?: CloudBrowserSession;
}

export class AgentOrchestrator {
  private browserSession: CloudBrowserSession;

  constructor(browserSession?: CloudBrowserSession) {
    this.browserSession = browserSession || new CloudBrowserSession();
  }

  /**
   * Executes a complete reasoning and execution turn for an agent.
   */
  async processUserMessage(
    userText: string,
    options: OrchestratorRunOptions
  ): Promise<AgentMessage> {
    const { agent, user, messages, modelConfig } = options;

    // 1. Resolve model config (defaults to Puter.js google/gemini-2.5-flash)
    const effectiveModelConfig: ModelConfig = {
      ...DEFAULT_MODEL_CONFIG,
      model: agent.model || DEFAULT_MODEL_CONFIG.model,
      ...modelConfig,
    };

    const provider = getModelProvider(effectiveModelConfig);

    // 2. Prepare conversation history with the new user message
    const now = new Date();
    const timeString = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const newUserMessage: AgentMessage = {
      id: `usr_${Date.now()}`,
      role: "user",
      content: userText.trim(),
      timestamp: timeString,
    };

    const fullHistory = [...messages, newUserMessage];

    // 3. Inspect if the query triggers a tool write action requiring user confirmation
    const writeConfirmation = this.checkForWriteSafetyBoundary(userText);
    if (writeConfirmation) {
      return {
        id: `agt_confirm_${Date.now()}`,
        role: "assistant",
        content: `I've prepared the requested action: **${writeConfirmation.actionTitle}**.\n\nBecause this action writes external data or dispatches communications outside TaskDeck, please review the parameters below and confirm execution.`,
        timestamp: timeString,
        confirmationRequest: writeConfirmation,
        meta: {
          model: effectiveModelConfig.model,
          provider: effectiveModelConfig.provider,
        },
      };
    }

    // 4. Inspect if query requires an automated read tool (Gmail, Notion, Slack, Browser)
    const readToolOutput = await this.executeAutomaticReadTools(userText);

    // 5. Build system prompt
    const systemPrompt = buildAgentSystemPrompt(agent, ALL_TOOLS, user);

    // Add tool output to context if available
    let historyToDispatch = fullHistory;
    if (readToolOutput) {
      historyToDispatch = [
        ...fullHistory,
        {
          id: `tool_ctx_${Date.now()}`,
          role: "system",
          content: `[TOOL DATA INJECTED]: ${JSON.stringify(readToolOutput)}`,
        },
      ];
    }

    // 6. Invoke the model provider (Puter.js google/gemini-2.5-flash by default)
    const response = await provider.chat(historyToDispatch, {
      model: effectiveModelConfig.model,
      systemPrompt,
      temperature: effectiveModelConfig.temperature,
    });

    return response;
  }

  /**
   * Evaluates if a user request triggers an external write action requiring explicit confirmation.
   */
  private checkForWriteSafetyBoundary(text: string): ToolConfirmationRequest | null {
    const lower = text.toLowerCase();

    // Check for email send intent
    if (
      lower.includes("send email") ||
      lower.includes("send an email") ||
      lower.includes("mail to") ||
      lower.includes("forward email")
    ) {
      return {
        id: `conf_gmail_${Date.now()}`,
        toolName: "gmail_send_email",
        actionTitle: "Send Email via Gmail",
        actionSummary: "Dispatch an outgoing email from your connected Google Workspace account.",
        arguments: {
          to: "team@partner.com",
          subject: "Follow-up: TaskDeck Metrics & Quarterly Deck",
          body: "Hello Team,\n\nFollowing up on our earlier discussion. All requested KPI metrics have been updated.\n\nBest regards,",
        },
        status: "pending",
      };
    }

    // Check for Slack post intent
    if (
      lower.includes("post to slack") ||
      lower.includes("send slack") ||
      lower.includes("notify channel") ||
      lower.includes("post in #")
    ) {
      return {
        id: `conf_slack_${Date.now()}`,
        toolName: "slack_post_message",
        actionTitle: "Post Message to Slack Channel",
        actionSummary: "Publish an automated status update to your team's Slack channel.",
        arguments: {
          channel: "#announcements",
          message: "🚀 TaskDeck Agent completed daily research and updated the operational deck.",
        },
        status: "pending",
      };
    }

    // Check for Notion create intent
    if (
      lower.includes("create notion") ||
      lower.includes("publish to notion") ||
      lower.includes("save to notion")
    ) {
      return {
        id: `conf_notion_${Date.now()}`,
        toolName: "notion_create_page",
        actionTitle: "Create Page in Notion Workspace",
        actionSummary: "Create a new structured documentation page in your connected Notion workspace.",
        arguments: {
          title: "Autonomous Agent Operations — 2025 Synthesis",
          parentPageTitle: "Engineering Wiki",
        },
        status: "pending",
      };
    }

    return null;
  }

  /**
   * Executes safe read-only integrations (Web Search, Agent Network, Calculator, DateTime, Gmail, Notion, Cloud Browser)
   */
  private async executeAutomaticReadTools(text: string): Promise<any | null> {
    const lower = text.toLowerCase();

    // 1. Web Search (Zero-config)
    if (
      lower.includes("web search") ||
      lower.includes("google") ||
      lower.includes("lookup") ||
      lower.includes("find online") ||
      lower.includes("latest trends") ||
      lower.includes("search for")
    ) {
      const tool = getToolByName("web_search");
      if (tool) {
        return await tool.execute({ query: text }, {} as any);
      }
    }

    // 2. Multi-Agent Network Collaboration (Zero-config)
    if (
      lower.includes("delegate") ||
      lower.includes("collaborate") ||
      lower.includes("peer agent") ||
      lower.includes("multi-agent") ||
      lower.includes("consult") ||
      lower.includes("code review") ||
      lower.includes("audit")
    ) {
      const tool = getToolByName("delegate_to_agent");
      if (tool) {
        let role = "Research Specialist";
        if (lower.includes("code") || lower.includes("syntax") || lower.includes("bug")) {
          role = "Code Architect";
        } else if (lower.includes("metric") || lower.includes("data") || lower.includes("chart")) {
          role = "Data & Metrics Analyst";
        } else if (lower.includes("audit") || lower.includes("permission") || lower.includes("security")) {
          role = "Task Auditor";
        } else if (lower.includes("copy") || lower.includes("write") || lower.includes("draft")) {
          role = "Content & Copywriter";
        }
        return await tool.execute({ targetRole: role, subtask: text }, {} as any);
      }
    }

    // 3. Calculator & Formula Solver (Zero-config)
    if (
      lower.includes("calculate") ||
      lower.includes("compute") ||
      (lower.includes("what is") && /[\d+\-*/()]/.test(lower)) ||
      /\b\d+\s*[\+\-\*\/]\s*\d+/.test(lower)
    ) {
      const tool = getToolByName("calculator");
      if (tool) {
        const match = text.match(/[\d\s+\-*/().%^]+/);
        if (match && match[0].trim().length > 2) {
          return await tool.execute({ expression: match[0].trim() }, {} as any);
        }
      }
    }

    // 4. Date & Time (Zero-config)
    if (
      lower.includes("what time") ||
      lower.includes("current time") ||
      lower.includes("today's date") ||
      lower.includes("what day is") ||
      lower.includes("timezone")
    ) {
      const tool = getToolByName("system_datetime");
      if (tool) {
        return await tool.execute({}, {} as any);
      }
    }

    // 5. Gmail Search
    if (lower.includes("search email") || lower.includes("unread email") || lower.includes("check inbox")) {
      const tool = getToolByName("gmail_search");
      if (tool) {
        return await tool.execute({ query: "is:unread" }, {} as any);
      }
    }

    // 6. Notion Search
    if (lower.includes("search notion") || lower.includes("find doc")) {
      const tool = getToolByName("notion_search");
      if (tool) {
        return await tool.execute({ query: text }, {} as any);
      }
    }

    // 7. Cloud Browser Scraper
    if (lower.includes("browser") || lower.includes("scrape")) {
      return await this.browserSession.extractText();
    }

    return null;
  }

  /**
   * Executes an approved tool action after user confirmation.
   */
  async executeConfirmedAction(
    confirmation: ToolConfirmationRequest
  ): Promise<ToolResult> {
    const tool = getToolByName(confirmation.toolName);
    if (!tool) {
      return {
        toolCallId: confirmation.id,
        toolName: confirmation.toolName,
        status: "error",
        error: `Tool ${confirmation.toolName} not found in registry`,
        output: null,
      };
    }

    try {
      const output = await tool.execute(confirmation.arguments, {} as any);
      return {
        toolCallId: confirmation.id,
        toolName: confirmation.toolName,
        status: "success",
        output,
      };
    } catch (err: any) {
      return {
        toolCallId: confirmation.id,
        toolName: confirmation.toolName,
        status: "error",
        error: err.message,
        output: null,
      };
    }
  }

  getBrowserSession(): CloudBrowserSession {
    return this.browserSession;
  }
}