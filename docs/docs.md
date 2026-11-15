# 📚 Task-Deck Documentation — Architecture & Application Flow

Welcome to the comprehensive architecture and flow documentation for **Task-Deck (Personal Agent Dashboard)**. This document serves as the single source of truth for the system design, core modules, data flows, and architectural conventions.

---

## 🖼️ System Architecture Diagram

![Task-Deck Architecture Diagram](./architecture-diagram.png)

> **Vector / Markdown Representation:** See [flow.md](file:///D:/FY_Projects/personal-agent-dashboard/docs/flow.md) for detailed sequence diagrams, state machines, and Mermaid representations.

---

## 🌟 Executive Summary

**Task-Deck** is an autonomous personal AI agent dashboard and SaaS application. It bridges the gap between conversational AI and automated operational workflows by enabling users to:
1. **Create and personalize AI agents** tailored for specific tasks (e.g., email management, research, web scraping, analytics).
2. **Bring their own LLM subscriptions (BYOK)** (Claude, ChatGPT, Cursor, Ollama) or use platform-managed agents.
3. **Automate tasks** via external integrations (Gmail, Google Calendar, custom REST APIs) and **cloud-based headless browser automation** that acts directly on the web.
4. **Transform repetitive tasks into interactive dashboard widgets** (charts, counters, checklists) through an intelligent recommendation engine.
5. **Organize and monitor widgets on a flexible drag-and-drop dashboard** while maintaining an integrated agent workspace with live conversational control.

---

## 🏗️ Architectural Layers & Core Subsystems

```text
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                 1. USER LAYER                                   │
│  - User Profile & Auth (Better-Auth)                                            │
│  - Agent Creation Wizard                                                        │
│  - Model Connection: BYOK (Claude/OpenAI/Cursor) vs Platform Agent (Default)    │
└──────────────────────────────────────┬──────────────────────────────────────────┘
                                       │ Chat & Instructions
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                               2. AI AGENT CORE                                  │
│  - AI Agent / Bot Instance (Persona, System Prompts, Skills)                    │
│  - Agent Memory & Context (Vector context + Relational interaction history)     │
│  - Task Orchestrator (Decomposes tasks into sub-plans)                          │
│  - Scheduler / Repetitive Jobs (Cron daemon for scheduled/recurring runs)       │
└───────────────────┬───────────────────────────────────────▲─────────────────────┘
                    │ Tool / Action Dispatches              │ Results & Data
                    ▼                                       │
┌───────────────────────────────────────────────────────────┴─────────────────────┐
│                            3. EXECUTION LAYER                                   │
│  - External Tools & Integrations: Gmail, Calendar, Analytics, APIs, Databases   │
│  - Cloud Browser Engine: Headless browser for direct web tasks & scraping       │
└───────────────────┬─────────────────────────────────────────────────────────────┘
                    │ Recurring Task Patterns & Data Feeds
                    ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                  4. WIDGET RECOMMENDATION & GENERATION ENGINE                   │
│  - Activity Pattern Analyzer (Detects repetitive queries & data structures)     │
│  - Multi-Option UI Styler (Bar charts, Donut charts, Line graphs, Metrics)      │
│  - User Approval & Customizer                                                   │
└───────────────────┬─────────────────────────────────────────────────────────────┘
                    │ Generated Widget Schema & Component
                    ▼
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          5. DASHBOARD + AGENT PAGE                              │
│  - Main Dashboard: Freeform drag & drop grid (Move, resize, monitor live)       │
│  - Agent Page: Scoped widget strip + direct conversation & feedback chat        │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔁 The 7-Step End-to-End Application Flow

### Step 1: Create AI Agent
- The user initiates agent creation from the dashboard or sidebar.
- Configuration includes: agent name, avatar, operational role, persona instructions, and tool permission scopes (e.g., read email, execute browser scripts, access analytics).

### Step 2: Connect Model (Choose One)
- **Option A — Connect Own Subscription (BYOK):**
  - Users enter their API keys or OAuth tokens for Claude (Anthropic), ChatGPT (OpenAI), Cursor, or other custom providers.
  - Zero token markup; users leverage their existing subscriptions directly.
- **Option B — Use Platform Agent (Default):**
  - Pre-configured, instantly accessible managed model pool with platform token allowances.

### Step 3: Chat / Automate (AI Agent Core)
- **Conversational Assistant:** User chats with the agent directly for ad-hoc questions or task delegation.
- **Automation Bot:** Agent runs scheduled jobs (e.g., "Summarize unread priority emails every morning at 9:00 AM") or triggers on external events.
- **Context & Memory:** Remembers past conversation turns, user preferences, and previous tool outputs.

### Step 4: Use Tools & Cloud Browser (Execution Layer)
- **External Tools & Integrations:**
  - `Gmail`: Read, search, label, summarize, and draft emails.
  - `Google Calendar`: Fetch schedule, detect conflicts, create appointments.
  - `Analytics / DB`: Run queries, pull metrics, and summarize trends.
  - `Custom APIs`: Call user-specified endpoints using secure API secrets.
- **Cloud Browser Automation:**
  - Spins up sandboxed headless browser instances (Playwright/Puppeteer).
  - Searches the web, logs into web portals, navigates interactive JS apps, clicks buttons, fills forms, and extracts live data.

### Step 5: Recommend Widgets
- **Pattern Detection:** The recommendation engine observes recurring tasks and queries (e.g., checking weather, tracking web analytics, tallying unread messages).
- **Design Options:** The agent presents 2–3 visual widget layouts (Bar Chart, Donut/Pie Chart, Metric Card, Action Checklist).
- **Selection:** The user chooses their preferred presentation with 1 click.

### Step 6: Generate & Add to Dashboard
- The system compiles the chosen layout into an interactive, real-time widget.
- Added directly to the user's main Dashboard grid.
- Users can drag, resize, arrange, and customize refresh intervals.

### Step 7: Reuse Inside Agent Page
- Widgets created by a particular agent are automatically mirrored inside that specific Agent's view.
- Enables contextual interaction: users can chat with the agent on the same screen where its live output widgets are displayed.

---

## 🗃️ Database Schema Blueprint (PostgreSQL + Drizzle ORM)

To support this architecture, the database schema in `db/schema.ts` is structured around:

```typescript
// Core Entities Supporting Task-Deck Architecture:

1. users (Better-Auth managed user profile)
2. agents (id, userId, name, avatar, description, systemPrompt, modelProvider, modelApiKeyEncrypted, status)
3. agent_tools (id, agentId, toolType [gmail, calendar, browser, custom_api], credentialsEncrypted, config)
4. agent_schedules (id, agentId, cronExpression, taskInstructions, isEnabled, lastRunAt, nextRunAt)
5. task_runs (id, agentId, scheduleId, status [pending, running, completed, failed], input, output, logs, durationMs)
6. widgets (id, userId, agentId, title, widgetType [bar_chart, donut, metric, list], dataSource, configJson, layoutGrid)
```

---

## 💻 Tech Stack Alignment

| Module | Implementation |
|---|---|
| **Frontend Framework** | Next.js 16 (App Router) + React 19 + TypeScript |
| **UI Components** | shadcn/ui (`base-nova`), `@base-ui/react`, `@shadcn/react` |
| **Charts & Visuals** | Recharts, Lucide React icons, Shiki streaming highlighter |
| **Database** | PostgreSQL via Drizzle ORM (`postgres.js`) |
| **Authentication** | Better-Auth (email/password, OAuth, session tokens) |
| **Execution Sandbox** | Node.js Worker threads, secure API caller, Playwright/Puppeteer browser runner |

---

## 🔗 Related Documentation Files

- [flow.md](file:///D:/FY_Projects/personal-agent-dashboard/docs/flow.md) — Comprehensive technical flow, sequence diagrams, and Mermaid state machines.
- [AGENTS.md](file:///D:/FY_Projects/personal-agent-dashboard/AGENTS.md) — Project index, agent instructions, folder map, and progress tracking.
