/**
 * Built-in System Date & Time Tool for TaskDeck Agents
 * Returns current accurate time, timezone, date, and calendar information.
 */

import { ToolDefinition } from "../types";

export const SystemDateTimeTool: ToolDefinition = {
  name: "system_datetime",
  displayName: "Date & Time",
  description:
    "Retrieve the current accurate date, time, day of the week, timezone, and ISO timestamp.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      timezone: {
        type: "string",
        description: "Optional IANA timezone name (e.g. 'America/New_York', 'Europe/London', 'Asia/Kolkata'). Defaults to user system timezone.",
      },
    },
  },
  async execute(args) {
    const now = new Date();
    const timeZone = args.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    try {
      const dateFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone,
        dateStyle: "full",
        timeStyle: "long",
      });

      return {
        currentTime: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
        currentDate: now.toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
        formatted: dateFormatter.format(now),
        iso: now.toISOString(),
        timeZone,
        epochMs: now.getTime(),
      };
    } catch {
      return {
        currentTime: now.toLocaleTimeString(),
        currentDate: now.toLocaleDateString(),
        formatted: now.toString(),
        iso: now.toISOString(),
        timeZone: "UTC",
        epochMs: now.getTime(),
      };
    }
  },
};