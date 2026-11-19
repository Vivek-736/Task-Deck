/**
 * Model-Agnostic LLM Provider Interface
 */

import { AgentMessage, ModelConfig } from "../types";

export interface ProviderChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
  stream?: boolean;
  onChunk?: (chunk: string) => void;
}

export interface AIModelProvider {
  readonly id: string;
  readonly displayName: string;

  /**
   * Dispatches a multi-turn conversation to the underlying LLM.
   */
  chat(
    messages: AgentMessage[],
    options?: ProviderChatOptions
  ): Promise<AgentMessage>;

  /**
   * Healthcheck to verify provider availability and credential state.
   */
  isAvailable(): Promise<boolean>;
}