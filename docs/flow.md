# 🔄 Application Flow Specification — Task-Deck (Personal Agent Dashboard)

> This document defines the end-to-end execution, data, and user interaction flow for the **Personal Agent Dashboard** as illustrated in the system architecture.

---

## 🧭 High-Level 7-Step Lifecycle

```mermaid
flowchart LR
    S1["1. Create Agent\n(Identity & Goal)"] --> S2["2. Connect Model\n(BYOK vs Platform)"]
    S2 --> S3["3. Chat / Automate\n(Instructions & Tasks)"]
    S3 --> S4["4. Use Tools & Browser\n(Actions & Automation)"]
    S4 --> S5["5. Recommend Widgets\n(Pattern-based Suggestions)"]
    S5 --> S6["6. Generate & Add\n(Dashboard Layout)"]
    S6 --> S7["7. Reuse in Agent Page\n(Synced Agent Workspace)"]
```

---

## 🔍 Detailed Phase-by-Phase Flow

### 1️⃣ Phase 1: User Onboarding & Agent Creation
- **Trigger:** User clicks `Create AI Agent` in the UI.
- **Inputs:**
  - Agent Name (e.g., *Personal Assistant*, *Finance Tracker*, *DevOps Sentry*)
  - System Instructions / Persona Prompt
  - Primary Capabilities & Permissions (Email access, browser automation, read-only vs execute)
  - Trigger Schedule (On-demand chat, recurring cron, or webhook event)
- **Output:** New agent record created in `agents` table with status `INITIALIZED`.

---

### 2️⃣ Phase 2: Model Connection (Model Layer)
The user selects how the agent's LLM inference is powered:
```mermaid
graph TD
    User([User]) --> ModelChoice{Select Model Provider}
    ModelChoice -->|Option A: BYOK| BYOK[Connect Own Subscription]
    ModelChoice -->|Option B: Managed| Platform[Use Platform Agent - Default]

    BYOK --> Claude[Anthropic Claude 3.5 / 3.7]
    BYOK --> OpenAI[OpenAI ChatGPT / GPT-4o]
    BYOK --> Cursor[Cursor / Custom Endpoint]
    BYOK --> Other[Other Models via API Key]

    Platform --> DefaultLLM[Hosted Model Pool / Token Quota]
```
- **Option A: Connect Own Subscription (BYOK)**
  - Stores encrypted API credentials or OAuth tokens in user vault.
  - Allows user to leverage existing subscriptions (Claude Pro, OpenAI API, Cursor, Ollama/OpenRouter).
- **Option B: Use Platform Agent (Default)**
  - Utilizes platform-provided API credits with pre-configured models and rate-limiting.

---

### 3️⃣ Phase 3: AI Agent Core (Chat, Context & Orchestration)
The agent core acts as both a conversational assistant and an autonomous automation engine:
```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant Core as AI Agent / Bot Core
    participant Memory as Agent Memory / Context
    participant Orch as Task Orchestrator
    participant Sched as Scheduler (Cron Jobs)

    User->>Core: Sends Chat Prompt or Automation Task
    Core->>Memory: Retrieve Session History, Long-Term Memory & User Preferences
    Memory-->>Core: Context Vector + Relevant Memories

    alt Scheduled or Repetitive Job
        Sched->>Orch: Trigger Scheduled Run (e.g., Every morning at 8:00 AM)
        Orch->>Core: Execute Predefined Task Plan
    else On-Demand Chat
        Core->>Orch: Deconstruct Prompt into Action Steps
    end
```
- **Agent Memory / Context:** Vector storage and relational conversation logs capturing user habits, past runs, and output parameters.
- **Task Orchestration:** Breaks high-level requests into tool invocations, web visits, or sub-queries.
- **Scheduler / Repetitive Jobs:** Background cron daemon handling recurring executions (e.g., daily email summaries, weekly metric scraping).

---

### 4️⃣ Phase 4: Execution Layer (Tools & Cloud Browser)
The Agent executes actions using two primary integration pathways:

```mermaid
flowchart TD
    Core[AI Agent Core] -->|Tool Dispatch| ExecLayer[Execution Layer]
    
    subgraph Tools [External Tools & Integrations]
        Gmail["📧 Gmail (Read/Send/Summarize)"]
        Calendar["📅 Google Calendar (Schedule/Sync)"]
        Analytics["📊 Analytics (Metrics/Queries)"]
        APIs["🔌 REST / GraphQL APIs"]
        DB["🗄️ Database Connectors"]
    end

    subgraph Browser [Cloud Browser Automation]
        Headless["🌐 Headless Chrome Instance"]
        Navigation["🔍 Web Search & Page Traversal"]
        DirectAction["⚡ Form Fill, Scrape & Interactive Actions"]
    end

    ExecLayer --> Tools
    ExecLayer --> Browser
    Tools -->|Structured Data| Results[Results & Data Feed]
    Browser -->|Scraped Content & Screenshots| Results
    Results -->|Action Results & Updates| Core
```
- **Direct Cloud Browser:** Employs headless browser drivers (Puppeteer / Playwright) in sandboxed containers to interact with websites lacking public APIs.
- **Tool APIs:** Standardized OpenAPI/MCP tool callers handling authentication tokens securely.

---

### 5️⃣ Phase 5: Smart Widget Recommendation & Generation
When an agent frequently extracts or tracks specific data, the system triggers proactive UI generation:

```mermaid
flowchart TD
    Agent[Agent Repetitive Tasks] --> Engine[Widget Recommendation Engine]
    Engine -->|Analyzes Data Shape & Frequency| Suggestions[Recommend Widgets]
    
    Suggestions --> Opt1["Option 1: Bar Chart\n(Categorical / Comparison)"]
    Suggestions --> Opt2["Option 2: Donut / Pie Chart\n(Distribution / Proportion)"]
    Suggestions --> Opt3["Option 3: Sparkline / Metric Card\n(Trends / KPIs)"]
    
    Opt1 --> UserChoice{User Selection}
    Opt2 --> UserChoice
    Opt3 --> UserChoice
    
    UserChoice -->|User Selects Design| Generate[Generate Widget Component]
```
- **Pattern Detection:** Identifies recurring queries (e.g., "Check unread emails from client X every morning").
- **Design Options:** Offers pre-composed, theme-aware shadcn UI widgets (Recharts, metric counters, status tables).
- **Customization:** User can tweak title, refresh interval, and visual styling before final compilation.

---

### 6️⃣ Phase 6: Interactive Dashboard Integration
- **Grid Layout:** Drag-and-drop customizable canvas (`react-grid-layout` or flexible CSS grid).
- **Widget State:** Each widget binds to the agent's scheduled data feed:
  - **Gmail Summary Widget:** Displays unread count and latest important message briefs.
  - **Weather Widget:** Live forecast and temperature metrics.
  - **Web Analytics Widget:** Real-time visitor and conversion charts.
  - **Daily Updates Widget:** Action item checklist synced with agent memory.
- **Live Refreshes:** Automated background polling or WebSocket pushes when the agent completes a run.

---

### 7️⃣ Phase 7: Synced Agent Page Workspace
- **Dual Presentation:** Any widget generated on the main dashboard is automatically cross-linked and accessible inside the specific Agent’s personal workspace.
- **Integrated Agent Chat:** Right alongside the agent's widgets, users can engage in live conversation, provide feedback on widget accuracy, or dispatch ad-hoc commands.
- **Continuous Feedback Loop:**
  ```text
  Chat Request ➔ Tool Run ➔ Data Updated ➔ Widget Re-renders in Real Time
  ```

---

## 📊 Complete End-to-End Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User as User
    participant UI as Dashboard & Agent Page
    participant Core as AI Agent Core
    participant Exec as Execution Layer (Tools / Browser)
    participant Rec as Widget Engine
    participant DB as Postgres (Drizzle ORM)

    User->>UI: 1. Create Agent & Set Config
    UI->>DB: Save Agent Definition
    User->>UI: 2. Connect Model (BYOK or Platform)
    UI->>DB: Store Encrypted Model Key / Preference
    
    User->>Core: 3. Dispatch Instructions / Set Schedule
    Core->>Exec: 4. Invoke Tools (Gmail, Calendar, Cloud Browser)
    Exec-->>Core: Return Scraped Data & Execution Results
    
    Core->>Rec: Feed Activity History
    Rec->>UI: 5. Display Widget Recommendations (Chart / Metric)
    User->>UI: Select Widget Design & Approve
    
    UI->>DB: 6. Save Widget Layout & Data Mapping
    UI->>UI: Mount Widget on Main Dashboard
    UI->>UI: 7. Sync Widget into Agent Page with Live Chat
```
