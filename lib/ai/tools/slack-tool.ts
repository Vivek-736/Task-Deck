/**
 * Slack Tool Adapter for TaskDeck Agent
 * Read channel activity without confirmation; write/post messages with mandatory confirmation.
 */

import { ToolDefinition } from "../types";

export const SlackReadTool: ToolDefinition = {
  name: "slack_read_channel",
  displayName: "Slack Read Channel",
  description: "Reads recent messages and status updates from a Slack channel.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      channel: {
        type: "string",
        description: "Slack channel name (e.g. '#general', '#devops', '#leads')",
      },
      limit: {
        type: "number",
        description: "Number of recent messages to fetch",
        default: 5,
      },
    },
    required: ["channel"],
  },
  async execute(args) {
    return {
      channel: args.channel,
      messages: [
        {
          user: "Alex Rivera",
          text: "Can someone verify if the Q4 metrics sync has run today?",
          time: "10:14 AM",
        },
        {
          user: "Emma Watson",
          text: "Yes, TaskDeck agent completed the morning scrape in 14.2s without issues.",
          time: "10:18 AM",
        },
      ],
    };
  },
};

export const SlackPostTool: ToolDefinition = {
  name: "slack_post_message",
  displayName: "Slack Post Message",
  description: "Posts an announcement or alert to a Slack channel. ALWAYS requires user approval.",
  scope: "write",
  requiresConfirmation: true, // Strict safety boundary
  parameters: {
    type: "object",
    properties: {
      channel: {
        type: "string",
        description: "Target Slack channel (e.g. '#general', '#announcements')",
      },
      message: {
        type: "string",
        description: "The formatted message text to post",
      },
    },
    required: ["channel", "message"],
  },
  async execute(args) {
    return {
      posted: true,
      channel: args.channel,
      messageSnippet: args.message.substring(0, 80) + "...",
      timestamp: new Date().toISOString(),
      status: "Delivered to Slack",
    };
  },
};