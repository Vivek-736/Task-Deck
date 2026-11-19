/**
 * Model-Agnostic BYOK (Bring Your Own Key) Provider
 * Supports Anthropic (Claude), OpenAI (GPT-4o, Codex), Gemini, Cursor, and custom endpoints.
 */

import { AIModelProvider, ProviderChatOptions } from "./provider-interface";
import { AgentMessage, ModelProviderType } from "../types";

export interface BYOKConfig {
  provider: ModelProviderType;
  model: string;
  apiKey?: string;
  baseURL?: string;
}

export class BYOKModelProvider implements AIModelProvider {
  readonly id: string;
  readonly displayName: string;
  private config: BYOKConfig;

  constructor(config: BYOKConfig) {
    this.config = config;
    this.id = config.provider;
    this.displayName = `BYOK: ${config.provider.toUpperCase()} (${config.model})`;
  }

  async isAvailable(): Promise<boolean> {
    // Available if API key is provided, or custom endpoint is configured
    return !!(this.config.apiKey || this.config.baseURL);
  }

  async chat(
    messages: AgentMessage[],
    options?: ProviderChatOptions
  ): Promise<AgentMessage> {
    const startTime = Date.now();
    const targetModel = options?.model || this.config.model;

    // Build payload compatible with standard OpenAI/OpenRouter chat format
    const formattedMessages = [];
    if (options?.systemPrompt) {
      formattedMessages.push({ role: "system", content: options.systemPrompt });
    }
    for (const m of messages) {
      formattedMessages.push({
        role: m.role === "assistant" ? "assistant" : "user",
        content: m.content,
      });
    }

    try {
      // Determine endpoint based on provider
      let endpoint = this.config.baseURL;
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (this.config.provider === "openai" || this.config.provider === "cursor") {
        endpoint = endpoint || "https://api.openai.com/v1/chat/completions";
        if (this.config.apiKey) headers["Authorization"] = `Bearer ${this.config.apiKey}`;
      } else if (this.config.provider === "anthropic") {
        endpoint = endpoint || "https://api.anthropic.com/v1/messages";
        if (this.config.apiKey) {
          headers["x-api-key"] = this.config.apiKey;
          headers["anthropic-version"] = "2023-06-01";
        }
      } else if (this.config.provider === "gemini") {
        endpoint =
          endpoint ||
          `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${this.config.apiKey}`;
      } else {
        endpoint = endpoint || "https://api.openai.com/v1/chat/completions";
        if (this.config.apiKey) headers["Authorization"] = `Bearer ${this.config.apiKey}`;
      }

      // If no valid external key is available, generate structured simulation
      if (!this.config.apiKey && !this.config.baseURL) {
        return {
          id: `msg_byok_mock_${Date.now()}`,
          role: "assistant",
          content: `### 🔑 ${this.config.provider.toUpperCase()} BYOK Connection (${targetModel})

I am configured to route requests through your **${targetModel}** subscription.

*To activate live token dispatch through this custom provider, enter your ${this.config.provider} API key or subscription token in **Agent Settings**.*

In the meantime, your agent is functioning using the default **TaskDeck Puter.js (${targetModel})** engine.`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          meta: {
            model: targetModel,
            provider: this.config.provider,
            latencyMs: Date.now() - startTime,
          },
        };
      }

      // Live fetch if keys are provided
      const bodyPayload = JSON.stringify({
        model: targetModel,
        messages: formattedMessages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
      });

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: bodyPayload,
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`BYOK Provider HTTP ${res.status}: ${errorText}`);
      }

      const data = await res.json();
      const content =
        data.choices?.[0]?.message?.content ||
        data.content?.[0]?.text ||
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        JSON.stringify(data);

      return {
        id: `msg_byok_${Date.now()}`,
        role: "assistant",
        content,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        meta: {
          model: targetModel,
          provider: this.config.provider,
          latencyMs: Date.now() - startTime,
        },
      };
    } catch (err: any) {
      console.error(`BYOK chat failure with ${this.config.provider}:`, err);
      return {
        id: `msg_byok_err_${Date.now()}`,
        role: "assistant",
        content: `⚠️ Failed to execute query with ${this.config.provider} (${targetModel}): ${err.message}. Falling back to default Puter.js Gemini inference.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        meta: {
          model: targetModel,
          provider: this.config.provider,
          latencyMs: Date.now() - startTime,
        },
      };
    }
  }
}