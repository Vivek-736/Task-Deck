/**
 * Decoupled Cloud Browser Session Interface
 * Architecture ready for integration with Playwright, Puppeteer, or Browserless.
 */

import { CloudBrowserTelemetry, BrowserActionResult, BrowserAction } from "../types";

export interface ICloudBrowserSession {
  readonly sessionId: string;

  /**
   * Navigates the headless browser to a target URL.
   */
  navigate(url: string): Promise<BrowserActionResult>;

  /**
   * Simulates clicking an interactive DOM element.
   */
  click(selector: string): Promise<BrowserActionResult>;

  /**
   * Types text into a form input or search field.
   */
  fill(selector: string, text: string): Promise<BrowserActionResult>;

  /**
   * Captures a visual viewport snapshot.
   */
  screenshot(): Promise<string>;

  /**
   * Extracts page text or structured DOM elements.
   */
  extractText(selector?: string): Promise<string>;

  /**
   * Executes a batch of automated browser actions in sequence.
   */
  executeActions(actions: BrowserAction[]): Promise<BrowserActionResult[]>;

  /**
   * Returns live session telemetry, address URL, and console logs.
   */
  getTelemetry(): CloudBrowserTelemetry;

  /**
   * Terminates the cloud browser worker session.
   */
  close(): Promise<void>;
}