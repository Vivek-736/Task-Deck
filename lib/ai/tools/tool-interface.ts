/**
 * Standard Interface for TaskDeck Agent Tools
 */

import { ToolDefinition, ToolConfirmationRequest, AgentExecutionContext } from "../types";

export interface ToolExecutionResponse {
  success: boolean;
  toolName: string;
  data?: any;
  error?: string;
  confirmationRequired?: ToolConfirmationRequest;
}

export type { ToolDefinition };
