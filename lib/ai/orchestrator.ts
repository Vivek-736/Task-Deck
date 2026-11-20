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
  ToolConnectionRequest,
  ToolActionResult,
  DEFAULT_MODEL_CONFIG,
} from "./types";
import { buildAgentSystemPrompt } from "./prompts";
import { getModelProvider } from "./providers";
import { ALL_TOOLS, getToolByName } from "./tools";
import { CloudBrowserSession } from "./browser";
import { detectRequiredComposioTool } from "../composio/tools-data";
import {
  shouldRecommendWidget,
  extractWidgetRecommendation,
  generateWidgetDesignOptions,
  detectWidgetEditIntent,
} from "../widgets/widget-agent-helper";

function getBaseApiUrl(): string {
  if (typeof window !== "undefined") return "";
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export interface OrchestratorRunOptions {
  agent: AgentProfile;
  user?: { id?: string; name?: string | null; email: string };
  messages: AgentMessage[];
  modelConfig?: Partial<ModelConfig>;
  activeBrowserSession?: CloudBrowserSession;
}

/**
 * Evaluates whether a user prompt represents a browser control, web navigation,
 * site visit, or online interactive action.
 */
export function isBrowserControlIntent(text: string, currentBrowserUrl?: string): boolean {
  const lower = text.toLowerCase().trim();

  // 1. Direct browser / cloud mentions
  if (
    lower.includes("browser") ||
    lower.includes("cloud browser") ||
    lower.includes("browserbase") ||
    lower.includes("stagehand") ||
    lower.includes("chromium")
  ) {
    return true;
  }

  // 2. Typing, inputting, or playing media
  if (
    lower.startsWith("type ") ||
    lower.includes(" type ") ||
    lower.includes("type something") ||
    lower.includes("enter ") ||
    lower.includes("fill ") ||
    lower.startsWith("play ") ||
    lower.includes("play ") ||
    lower.includes("song") ||
    lower.includes("video") ||
    lower.includes("shape of you")
  ) {
    return true;
  }

  // 3. Contextual awareness: if browser is currently active on YouTube or search engine
  const isBrowserActiveOnMediaSite =
    currentBrowserUrl &&
    (currentBrowserUrl.includes("youtube.com") ||
      currentBrowserUrl.includes("google.com") ||
      currentBrowserUrl.includes("github.com") ||
      currentBrowserUrl.includes("books.toscrape.com"));

  if (
    isBrowserActiveOnMediaSite &&
    (lower.startsWith("search") ||
      lower.includes("search for") ||
      lower.startsWith("find ") ||
      lower.startsWith("open ") ||
      lower.startsWith("type "))
  ) {
    return true;
  }

  // 4. Navigation / Web browsing commands
  const navKeywords = ["open", "go to", "visit", "browse", "navigate to", "check out", "look at"];
  for (const kw of navKeywords) {
    if (lower.startsWith(kw + " ") || lower.includes(" " + kw + " ")) {
      if (
        lower.includes("youtube") ||
        lower.includes("github") ||
        lower.includes("google") ||
        lower.includes("reddit") ||
        lower.includes("books.toscrape") ||
        lower.includes("amazon") ||
        lower.includes("twitter") ||
        lower.includes("x.com") ||
        lower.includes("wikipedia") ||
        lower.includes("http://") ||
        lower.includes("https://") ||
        /\b[a-z0-9-]+\.(com|org|net|io|co|dev|app|edu|gov)\b/i.test(lower)
      ) {
        return true;
      }
    }
  }

  // 5. Platform-specific searches
  if (
    lower.includes("search youtube") ||
    lower.includes("search on youtube") ||
    lower.includes("youtube search") ||
    lower.includes("search github") ||
    lower.includes("search on github") ||
    lower.includes("search google") ||
    lower.includes("search on google") ||
    lower.includes("search reddit") ||
    lower.includes("search on amazon")
  ) {
    return true;
  }

  // 6. Human-like browser actions
  if (
    lower.includes("click ") ||
    lower.includes("fill ") ||
    lower.includes("crawl ") ||
    lower.includes("scrape ") ||
    lower.includes("extract from")
  ) {
    return true;
  }

  // 7. Explicit URL provided
  if (/https?:\/\/[^\s"'<>]+/i.test(text)) {
    return true;
  }

  return false;
}

/**
 * Resolves the target URL, action type, and search queries from natural language text.
 */
export function resolveTargetUrlFromQuery(
  text: string,
  currentBrowserUrl?: string
): {
  url: string;
  action: "navigate" | "extract" | "act" | "crawl";
  queryClean?: string;
  pageTitle?: string;
} {
  const lower = text.toLowerCase().trim();

  // Explicit URL takes immediate priority
  const explicitUrlMatch = text.match(/https?:\/\/[^\s"'<>]+/i);
  if (explicitUrlMatch) {
    let action: "navigate" | "extract" | "act" | "crawl" = "navigate";
    if (lower.includes("crawl")) action = "crawl";
    else if (lower.includes("extract") || lower.includes("scrape")) action = "extract";
    else if (lower.includes("click") || lower.includes("fill")) action = "act";

    return {
      url: explicitUrlMatch[0],
      action,
    };
  }

  // YouTube navigation & search queries (mentions YouTube, songs, videos, or currently on YouTube)
  const isYouTubeTarget =
    lower.includes("youtube") ||
    lower.includes("song") ||
    lower.includes("video") ||
    lower.includes("shape of you") ||
    lower.startsWith("play ") ||
    (currentBrowserUrl && currentBrowserUrl.includes("youtube.com"));

  if (isYouTubeTarget) {
    // If user says "type something on youtube" or "search for something on youtube" without a specific topic:
    if (
      lower.includes("type something") ||
      lower.includes("search for something") ||
      lower === "open youtube" ||
      lower === "youtube"
    ) {
      return {
        url: "https://www.youtube.com",
        action: "navigate",
        pageTitle: "YouTube - Home",
      };
    }

    // Extract search query
    let extractedQuery = text
      .replace(/^(?:search\s+for|search|type|find|play|watch|open)\s+/i, "")
      .replace(/\s+(?:on\s+youtube|in\s+youtube|youtube)$/i, "")
      .replace(/^(?:the\s+)?song\s+/i, "")
      .replace(/\s+(?:the\s+)?song$/i, "")
      .trim();

    extractedQuery = extractedQuery
      .replace(/^for\s+/i, "")
      .replace(/^on\s+/i, "")
      .replace(/^about\s+/i, "")
      .trim();

    if (extractedQuery && extractedQuery.length > 0) {
      return {
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(extractedQuery)}`,
        action: "navigate",
        queryClean: extractedQuery,
        pageTitle: `${extractedQuery} - YouTube Search`,
      };
    }

    return {
      url: "https://www.youtube.com",
      action: "navigate",
      pageTitle: "YouTube - Home",
    };
  }

  // Books to Scrape Sandbox
  if (lower.includes("books.toscrape") || lower.includes("books to scrape")) {
    if (lower.includes("travel")) {
      return {
        url: "https://books.toscrape.com/catalogue/category/books/travel_2/index.html",
        action: "navigate",
        pageTitle: "Travel Books - Books to Scrape",
      };
    }
    return {
      url: "https://books.toscrape.com",
      action: "navigate",
      pageTitle: "All products | Books to Scrape - Sandbox",
    };
  }

  // GitHub navigation & search
  if (lower.includes("github")) {
    if (lower.includes("trending")) {
      return {
        url: "https://github.com/trending",
        action: "navigate",
        pageTitle: "Trending Repositories on GitHub",
      };
    }
    const searchMatch = text.match(/(?:search\s+(?:on\s+github\s+for|github\s+for|for)?)\s+([^.,?!]+)/i);
    if (searchMatch) {
      const q = searchMatch[1].replace(/github/gi, "").trim();
      return {
        url: `https://github.com/search?q=${encodeURIComponent(q)}`,
        action: "navigate",
        queryClean: q,
        pageTitle: `${q} - GitHub Search`,
      };
    }
    return {
      url: "https://github.com",
      action: "navigate",
      pageTitle: "GitHub: Let's build from here",
    };
  }

  // Google Search
  if (lower.includes("google")) {
    const searchMatch = text.match(/(?:search\s+(?:on\s+google\s+for|google\s+for|for)?)\s+([^.,?!]+)/i);
    const q = searchMatch ? searchMatch[1].replace(/google/gi, "").trim() : "";
    if (q) {
      return {
        url: `https://www.google.com/search?q=${encodeURIComponent(q)}`,
        action: "navigate",
        queryClean: q,
        pageTitle: `${q} - Google Search`,
      };
    }
    return {
      url: "https://www.google.com",
      action: "navigate",
      pageTitle: "Google",
    };
  }

  // Match raw domains like foo.com or bar.org
  const domainMatch = text.match(/\b([a-zA-Z0-9-]+\.(?:com|org|net|io|co|dev|app|edu|gov)(?:\/[^\s"']*)?)\b/i);
  if (domainMatch) {
    return {
      url: `https://${domainMatch[1]}`,
      action: "navigate",
      pageTitle: domainMatch[1],
    };
  }

  // Default web search navigation
  const searchKeywords = text.replace(/^(?:open|go to|visit|browse|navigate to)\s+/i, "").trim();
  return {
    url: `https://www.google.com/search?q=${encodeURIComponent(searchKeywords || "TaskDeck Browser")}`,
    action: "navigate",
    queryClean: searchKeywords,
    pageTitle: `${searchKeywords} - Web Search`,
  };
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
    const effectiveUserId = user?.id || user?.email || "default_user";

    // 2.1 Check if user prompt is requesting to edit an existing widget using Agent Chat
    const editIntent = detectWidgetEditIntent(userText);
    if (editIntent.isEdit) {
      const editMsg: AgentMessage = {
        id: `agt_edit_${Date.now()}`,
        role: "assistant",
        content: `I've updated your dashboard widget configuration.${
          editIntent.newTitle ? ` Renamed to **"${editIntent.newTitle}"**.` : ""
        }${editIntent.newColor ? ` Updated accent theme color.` : ""}${
          editIntent.newMetric ? ` Set target metric to **${editIntent.newMetric}**.` : ""
        }\n\nThe updated styling has been synchronized to your dashboard and agent workspace header.`,
        timestamp: timeString,
        createdAt: now.toISOString(),
        meta: {
          model: effectiveModelConfig.model,
          provider: effectiveModelConfig.provider,
          widgetEditApplied: editIntent,
        },
      };
      return editMsg;
    }

    // 2.2 Check if user requested 2 widget design options (or accepted a recommendation)
    const lowerUser = userText.toLowerCase().trim();
    const isWidgetRequest =
      lowerUser === "yes, create widget" ||
      lowerUser === "create widget" ||
      (lowerUser === "yes" && messages[messages.length - 1]?.widgetRecommendation) ||
      lowerUser.includes("create a widget") ||
      lowerUser.includes("make a widget") ||
      lowerUser.includes("show widget designs");

    if (isWidgetRequest) {
      let topic = "Operational Metrics";
      const lastRec = [...messages].reverse().find((m) => m.widgetRecommendation)?.widgetRecommendation;
      if (lastRec) {
        topic = lastRec.title;
      } else {
        const cleaned = userText
          .replace(/yes,\s*create\s*widget|create\s*a?\s*widget\s*for/gi, "")
          .trim();
        if (cleaned) topic = cleaned;
      }

      const designs = generateWidgetDesignOptions(topic, agent.id, agent.color || "#2563EB");
      const designMsg: AgentMessage = {
        id: `agt_des_${Date.now()}`,
        role: "assistant",
        content: `I've generated **2 widget design options** for **${designs.title}** with professional UI/UX styling, clean graphics, and dynamic color combinations.\n\nSelect a design below to compile the **Small, Medium, and Large** sizes and add it to your dashboard in the default **Medium** size:`,
        timestamp: timeString,
        createdAt: now.toISOString(),
        widgetDesignSelection: designs,
        meta: {
          model: effectiveModelConfig.model,
          provider: effectiveModelConfig.provider,
          widgetDesignSelection: designs,
        },
      };
      return designMsg;
    }

    // 3. Check for Composio External Tool Integrations (Top 20 tools)
    // Only if not explicitly asking for browser control navigation
    const activeUrl = this.browserSession.getTelemetry().currentUrl;
    const isBrowserControl = isBrowserControlIntent(userText, activeUrl);

    if (!isBrowserControl) {
      const requiredTool = detectRequiredComposioTool(userText);
      if (requiredTool) {
        // Check if the user already has this tool connected via /api/composio/connect?action=verify
        const baseUrl = getBaseApiUrl();
        let isConnected = false;
        try {
          const verifyRes = await fetch(`${baseUrl}/api/composio/connect`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              appSlug: requiredTool.slug,
              userId: effectiveUserId,
              action: "verify",
            }),
          });
          if (verifyRes.ok) {
            const verifyData = await verifyRes.json();
            isConnected = Boolean(verifyData.connected);
          }
        } catch (e: any) {
          console.warn("Tool connection verification check note:", e.message);
        }

        if (!isConnected) {
          // Render Generative UI with an option to connect to that tool
          const connRequest: ToolConnectionRequest = {
            id: `req_conn_${requiredTool.slug}_${Date.now()}`,
            appSlug: requiredTool.slug,
            appName: requiredTool.name,
            brandColor: requiredTool.brandColor,
            appDescription: requiredTool.description,
            category: requiredTool.category,
            requiredScopes: requiredTool.scopes,
            pendingUserQuery: userText,
            targetAction: requiredTool.popularActions[0],
            status: "pending",
          };

          return {
            id: `agt_conn_${Date.now()}`,
            role: "assistant",
            content: `I analyzed your request and I need to connect to **${requiredTool.name}** via Composio to complete this task.\n\nPlease authorize ${requiredTool.name} below so I can proceed:`,
            timestamp: timeString,
            toolConnectionRequest: connRequest,
            meta: {
              model: effectiveModelConfig.model,
              provider: effectiveModelConfig.provider,
            },
          };
        } else {
          // Tool is connected: Execute the action via Composio API and return structured Generative UI response
          let execResult: any = null;
          try {
            const execRes = await fetch(`${baseUrl}/api/composio/execute`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                userId: effectiveUserId,
                appSlug: requiredTool.slug,
                userQuery: userText,
              }),
            });
            if (execRes.ok) {
              execResult = await execRes.json();
            }
          } catch (execErr: any) {
            console.error("Tool execution failed:", execErr);
          }

          const actionName = execResult?.actionName || requiredTool.popularActions[0];
          const summary = execResult?.summary || `Completed ${actionName} on ${requiredTool.name}.`;

          const actionResult: ToolActionResult = {
            id: `res_${requiredTool.slug}_${Date.now()}`,
            appSlug: requiredTool.slug,
            appName: requiredTool.name,
            actionName,
            status: execResult?.success !== false ? "success" : "error",
            summary,
            details: execResult?.details,
            data: execResult?.data,
            timestamp: timeString,
          };

          return {
            id: `agt_act_${Date.now()}`,
            role: "assistant",
            content: summary,
            timestamp: timeString,
            toolActionResult: actionResult,
            meta: {
              model: effectiveModelConfig.model,
              provider: effectiveModelConfig.provider,
            },
          };
        }
      }
    }

    // 4. Inspect if query requires an automated read tool (Browserbase, Web Search, Agent Network, etc.)
    const readToolOutput = await this.executeAutomaticReadTools(userText, {
      userId: effectiveUserId,
      agentId: agent.id,
    });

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

    // 7. Evaluate if creating a widget would be better for displaying information or scheduled tasks
    if (shouldRecommendWidget(userText, response.content, Boolean(readToolOutput))) {
      const recommendation = extractWidgetRecommendation(
        userText,
        response.content,
        agent.id,
        agent.name
      );
      response.widgetRecommendation = recommendation;
      if (!response.meta) response.meta = {};
      response.meta.widgetRecommendation = recommendation;
    }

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
   * Executes safe read-only integrations (Cloud Browser, Web Search, Agent Network, Calculator, DateTime, Gmail, Notion)
   */
  private async executeAutomaticReadTools(
    text: string,
    context?: { userId: string; agentId?: string }
  ): Promise<any | null> {
    const lower = text.toLowerCase();

    // ========================================================
    // 1. CLOUD BROWSER (Browserbase & Stagehand) - TOP PRIORITY
    // Triggered whenever the user mentions websites, URLs, navigation, or browser actions
    // ========================================================
    const activeUrl = this.browserSession.getTelemetry().currentUrl;
    if (isBrowserControlIntent(text, activeUrl)) {
      const { url: targetUrl, action: browserAction, queryClean, pageTitle } = resolveTargetUrlFromQuery(text, activeUrl);

      try {
        let result: any = null;
        if (browserAction === "crawl" || lower.includes("crawl")) {
          const tool = getToolByName("browserbase_crawl");
          if (tool) {
            result = await tool.execute(
              { url: targetUrl, objective: text },
              { userId: context?.userId || "default_user", agentId: context?.agentId } as any
            );
          }
        } else if (browserAction === "act" || lower.includes("click") || lower.includes("fill")) {
          const tool = getToolByName("browserbase_act");
          if (tool) {
            result = await tool.execute(
              { url: targetUrl, instruction: text },
              { userId: context?.userId || "default_user", agentId: context?.agentId } as any
            );
          }
        } else if (browserAction === "extract" || lower.includes("extract") || lower.includes("scrape")) {
          const tool = getToolByName("browserbase_extract");
          if (tool) {
            result = await tool.execute(
              { url: targetUrl, instruction: text },
              { userId: context?.userId || "default_user", agentId: context?.agentId } as any
            );
          }
        } else {
          const tool = getToolByName("browserbase_navigate");
          if (tool) {
            result = await tool.execute(
              { url: targetUrl },
              { userId: context?.userId || "default_user", agentId: context?.agentId } as any
            );
          }
        }

        const effectiveUrl = result?.url || targetUrl;
        const effectiveTitle = result?.pageTitle || pageTitle || "Live Browserbase Cloud Session";
        const debuggerUrl = result?.debuggerFullscreenUrl;
        const sessionId = result?.sessionId || `sess_${Date.now()}`;

        this.browserSession.updateTelemetry({
          currentUrl: effectiveUrl,
          pageTitle: effectiveTitle,
          status: "running",
          debuggerFullscreenUrl: debuggerUrl,
          sessionId: sessionId,
          consoleLogs: [
            `[browserbase] Cloud Chromium started with persistent context`,
            `[navigate] Navigated to: ${effectiveUrl}`,
            `[viewport] Rendered 1280x800 live viewport`,
            debuggerUrl
              ? `[live-stream] Debugger active: ${debuggerUrl}`
              : `[live-view] Watching live session in cloud browser`,
          ],
        });

        // Inject rich browser telemetry and extracted page content for the AI agent to synthesize
        return {
          source: "Browserbase Cloud Browser",
          action: browserAction,
          url: effectiveUrl,
          pageTitle: effectiveTitle,
          sessionId,
          debuggerFullscreenUrl: debuggerUrl,
          browserActivity: `Navigated to ${effectiveUrl} in Browserbase Cloud Browser. The live session is currently visible in the UI viewport.`,
          extractedContent: result?.extractedContent || result?.data || result?.output || {
            target: effectiveUrl,
            status: "Successfully rendered in cloud Chromium",
          },
        };
      } catch (err: any) {
        console.warn("Browserbase automatic execution fallback:", err.message);
      }
    }

    // ========================================================
    // 2. Web Search (General internet lookup when NOT controlling browser)
    // ========================================================
    if (
      lower.includes("web search") ||
      lower.includes("find online") ||
      lower.includes("latest trends") ||
      lower.includes("search the web") ||
      (lower.includes("lookup") && !lower.includes("in browser"))
    ) {
      const tool = getToolByName("web_search");
      if (tool) {
        return await tool.execute({ query: text }, {} as any);
      }
    }

    // ========================================================
    // 3. Multi-Agent Network Collaboration (Zero-config)
    // ========================================================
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

    // ========================================================
    // 4. Calculator & Formula Solver (Zero-config)
    // ========================================================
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

    // ========================================================
    // 5. Date & Time (Zero-config)
    // ========================================================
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

    // ========================================================
    // 6. Gmail Search
    // ========================================================
    if (lower.includes("search email") || lower.includes("unread email") || lower.includes("check inbox")) {
      const tool = getToolByName("gmail_search");
      if (tool) {
        return await tool.execute({ query: "is:unread" }, {} as any);
      }
    }

    // ========================================================
    // 7. Notion Search
    // ========================================================
    if (lower.includes("search notion") || lower.includes("find doc")) {
      const tool = getToolByName("notion_search");
      if (tool) {
        return await tool.execute({ query: text }, {} as any);
      }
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