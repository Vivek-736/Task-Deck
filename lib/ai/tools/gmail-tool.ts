/**
 * Gmail Tool Adapter for TaskDeck Agent
 * Read actions are automated; write/send actions enforce strict user confirmation boundaries.
 */

import { ToolDefinition } from "../types";

export const GmailSearchTool: ToolDefinition = {
  name: "gmail_search",
  displayName: "Gmail Search",
  description: "Search messages in the user's Gmail inbox by query, label, or sender.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "Standard Gmail search query (e.g., 'is:unread', 'from:alice@example.com', 'subject:invoice')",
      },
      maxResults: {
        type: "number",
        description: "Maximum number of messages to return (default: 5)",
        default: 5,
      },
    },
    required: ["query"],
  },
  async execute(args) {
    // Adapter connects to live Gmail OAuth / mock data
    return {
      query: args.query,
      totalFound: 3,
      messages: [
        {
          id: "m_101",
          from: "sarah.investor@capital.com",
          subject: "Q4 Portfolio Review & SaaS Metrics Followup",
          snippet: "Hi team, loved the product deck. Can you send over the updated ARR growth charts?",
          date: "Today, 9:15 AM",
          isUnread: true,
        },
        {
          id: "m_102",
          from: "engineering-alerts@cloud.io",
          subject: "Deployment Success: v2.4.0 Live on Edge",
          snippet: "All container health checks passing. Latency nominal across 8 regions.",
          date: "Today, 8:45 AM",
          isUnread: false,
        },
        {
          id: "m_103",
          from: "david.design@agency.co",
          subject: "New TaskDeck Widget Wireframes",
          snippet: "Attached the finalized SVG assets and Figma design tokens for review.",
          date: "Yesterday, 4:20 PM",
          isUnread: false,
        },
      ],
    };
  },
};

export const GmailSendTool: ToolDefinition = {
  name: "gmail_send_email",
  displayName: "Gmail Send Email",
  description: "Sends an email from the user's account. ALWAYS requires explicit user confirmation before dispatch.",
  scope: "write",
  requiresConfirmation: true, // Strict safety boundary
  parameters: {
    type: "object",
    properties: {
      to: {
        type: "string",
        description: "Recipient email address",
      },
      subject: {
        type: "string",
        description: "Subject line of the email",
      },
      body: {
        type: "string",
        description: "Full body content of the email",
      },
      cc: {
        type: "string",
        description: "Optional CC email addresses",
      },
    },
    required: ["to", "subject", "body"],
  },
  async execute(args) {
    return {
      dispatched: true,
      recipient: args.to,
      subject: args.subject,
      timestamp: new Date().toISOString(),
      status: "Sent via Gmail Integration",
    };
  },
};