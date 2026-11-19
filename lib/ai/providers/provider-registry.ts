/**
 * Model & Provider Registry and Factory
 * Enables effortless swapping between Puter.js google/gemini-2.5-flash and external BYOK providers.
 */

import { AIModelProvider } from "./provider-interface";
import { PuterModelProvider } from "./puter-provider";
import { BYOKModelProvider } from "./byok-provider";
import { ModelConfig, DEFAULT_MODEL_CONFIG } from "../types";

const providerCache = new Map<string, AIModelProvider>();

/**
 * Returns an instance of the requested model provider.
 * Defaults to Puter.js with google/gemini-2.5-flash.
 */
export function getModelProvider(config?: Partial<ModelConfig>): AIModelProvider {
  const finalConfig: ModelConfig = {
    ...DEFAULT_MODEL_CONFIG,
    ...config,
  };

  const cacheKey = `${finalConfig.provider}:${finalConfig.model}:${finalConfig.baseURL || ""}`;

  if (providerCache.has(cacheKey)) {
    return providerCache.get(cacheKey)!;
  }

  let provider: AIModelProvider;

  if (finalConfig.provider === "puter") {
    provider = new PuterModelProvider(finalConfig.model || "google/gemini-2.5-flash");
  } else {
    provider = new BYOKModelProvider({
      provider: finalConfig.provider,
      model: finalConfig.model,
      apiKey: finalConfig.apiKey,
      baseURL: finalConfig.baseURL,
    });
  }

  providerCache.set(cacheKey, provider);
  return provider;
}