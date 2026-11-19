/**
 * Notion Tool Adapter for TaskDeck Agent
 * Supports searching workspace and creating documentation with explicit approval.
 */

import { ToolDefinition } from "../types";

export const NotionSearchTool: ToolDefinition = {
  name: "notion_search",
  displayName: "Notion Search",
  description: "Search documents, wikis, and project databases in the user's Notion workspace.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Keywords or title of the page to find",
      },
    },
    required: ["query"],
  },
  async execute(args) {
    return {
      query: args.query,
      results: [
        {
          id: "notion_doc_1",
          title: "Product Roadmap 2025: Autonomous Agents",
          lastEdited: "Nov 15, 2026",
          url: "https://notion.so/workspace/roadmap-2025",
          summary: "Core OKRs: Cloud browser telemetry, BYOK model integration, and automatic widget generation.",
        },
        {
          id: "notion_doc_2",
          title: "API Design Guidelines & Security Protocols",
          lastEdited: "Nov 10, 2026",
          url: "https://notion.so/workspace/security-protocols",
          summary: "Mandatory confirmation rules for external dispatches and secure credential encryption.",
        },
      ],
    };
  },
};

export const NotionCreatePageTool: ToolDefinition = {
  name: "notion_create_page",
  displayName: "Notion Create Page",
  description: "Creates a new page in the user's Notion workspace. Requires explicit user approval.",
  scope: "write",
  requiresConfirmation: true, // Strict safety boundary
  parameters: {
    type: "object",
    properties: {
      parentPageTitle: {
        type: "string",
        description: "Parent database or document title to nest under",
      },
      title: {
        type: "string",
        description: "Title of the new Notion page",
      },
      contentMarkdown: {
        type: "string",
        description: "Markdown content to render inside the Notion page",
      },
    },
    required: ["title", "contentMarkdown"],
  },
  async execute(args) {
    return {
      created: true,
      pageId: `notion_page_${Date.now()}`,
      title: args.title,
      url: `https://notion.so/workspace/${encodeURIComponent(args.title)}`,
      status: "Published to Notion",
    };
  },
};