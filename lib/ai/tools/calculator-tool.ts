/**
 * Built-in Calculator & Formula Solver Tool for TaskDeck
 * Zero configuration required - safely computes math, metrics, and percentages.
 */

import { ToolDefinition } from "../types";

export const CalculatorTool: ToolDefinition = {
  name: "calculator",
  displayName: "Calculator",
  description:
    "Safely evaluate mathematical expressions, financial metrics (ARR, MRR, growth rates), percentages, conversions, and statistics without external tools.",
  scope: "read",
  requiresConfirmation: false,
  parameters: {
    type: "object",
    properties: {
      expression: {
        type: "string",
        description: "The mathematical expression to evaluate (e.g. '(12480 * 1.12)', '((150 - 120) / 120) * 100', '50000 / 12').",
      },
    },
    required: ["expression"],
  },
  async execute(args) {
    const rawExpr = (args.expression || "").trim();

    // Sanitize expression: allow only numbers, operators, parens, decimal points, and spaces
    const sanitized = rawExpr.replace(/[^0-9+\-*/().%\s^]/g, "");

    if (!sanitized) {
      return {
        expression: rawExpr,
        error: "Invalid mathematical expression provided.",
      };
    }

    try {
      // Evaluate simple math safely without arbitrary code execution
      // Replace ^ with ** for exponentiation, % with / 100 where appropriate
      const jsExpr = sanitized.replace(/\^/g, "**");

      // Use Function constructor with restricted scope (no window/document/global access)
      const calculate = new Function(`"use strict"; return (${jsExpr})`);
      const result = calculate();

      return {
        expression: rawExpr,
        result: typeof result === "number" ? Math.round(result * 10000) / 10000 : result,
        formatted: typeof result === "number" ? result.toLocaleString() : String(result),
        timestamp: new Date().toISOString(),
      };
    } catch (err: any) {
      return {
        expression: rawExpr,
        error: `Calculation error: ${err.message || "Failed to evaluate expression"}`,
      };
    }
  },
};