# 🤖 AGENTS.md — Personal Agent Dashboard (Task-Deck)

## 📖 Application Description & Vision

> **Task-Deck (Personal Agent Dashboard)** is an autonomous full-stack AI agent operations and monitoring platform built with Next.js 16, React 19, Better-Auth, Drizzle ORM, and Tailwind CSS v4.
> It allows users to create personalized AI agents, bring their own LLM subscriptions (BYOK for Claude, ChatGPT, Cursor, Ollama) or use platform agents, automate complex workflows using external integrations (Gmail, Calendar, Analytics, APIs) and sandboxed cloud browser automation, and automatically turn repetitive tasks into smart, customizable dashboard widgets (charts, metrics, logs) that can be freely organized on a drag-and-drop canvas and reused within dedicated agent workspaces.

---

## ⚡ MANDATORY FIRST STEP FOR ALL AI AGENTS

> 🚨 **CRITICAL INSTRUCTION — DO NOT SCAN THE PROJECT DIRECTORY!**
> Do **NOT** run `Get-ChildItem -Recurse`, `dir /s`, `find .`, `tree`, or similar commands. Doing so wastes thousands of tokens, causes timeouts on `node_modules` / `.next`, and slows down execution.
> 
> **BEFORE PERFORMING ANY TASK, READ THE FOLLOWING ARCHITECTURE & FLOW DOCS:**
> 1. 📘 **Application Architecture & Technical Specs:** [docs/docs.md](file:///D:/FY_Projects/personal-agent-dashboard/docs/docs.md)
> 2. 🔄 **End-to-End Application Flow & Sequence Charts:** [docs/flow.md](file:///D:/FY_Projects/personal-agent-dashboard/docs/flow.md)
> 3. 🖼️ **Visual Architecture Diagram:** [docs/architecture-diagram.png](file:///D:/FY_Projects/personal-agent-dashboard/docs/architecture-diagram.png)
> 
> All required context, folder maps, schema designs, and instructions are already documented below and in the `docs/` folder.

---

## 🔄 The 7-Step Core Application Flow Summary

1. **Create Agent:** User defines agent persona, name, avatar, system instructions, and tool permission scopes.
2. **Connect Model (Choose One):**
   - *Option A (BYOK):* Connect own subscription (Claude, ChatGPT, Cursor, Ollama, Custom API).
   - *Option B (Platform Managed):* Use default platform-provided agent quota.
3. **Chat / Automate:** User interacts via chat or sets scheduled recurring jobs (cron) via the AI Agent Core (Memory, Task Orchestrator, Scheduler).
4. **Use Tools & Browser (Execution Layer):** Dispatches actions to external integrations (Gmail, Calendar, Analytics, APIs, DB) and direct cloud browser automation (Playwright/Puppeteer web navigation and scraping).
5. **Recommend Widgets:** The Widget Recommendation Engine detects repetitive task data structures and suggests 2–3 visual widget layouts (Bar Chart, Donut/Pie Chart, Metric Card).
6. **Generate & Add to Dashboard:** Selected widget is compiled and placed onto the user's customizable, draggable main dashboard grid.
7. **Reuse Inside Agent Page:** Widgets created by that agent automatically appear inside the agent's dedicated workspace alongside an integrated chat view.

---

## 🛠️ Tech Stack & Key Libraries

| Layer | Technology | Details / Versions |
|---|---|---|
| **Framework** | Next.js 16 (App Router) | `16.2.6`, Turbopack enabled |
| **Language & Runtime** | TypeScript + Node.js | TypeScript `^5.6.3`, React `^19.2.6` |
| **Styling & CSS** | Tailwind CSS v4 | `@tailwindcss/postcss ^4.0.0`, `tw-animate-css` |
| **UI Component Library** | shadcn/ui | Style `base-nova`, `@base-ui/react`, `@shadcn/react`, Lucide icons |
| **Database & ORM** | PostgreSQL + Drizzle ORM | `drizzle-orm ^0.45.2`, `drizzle-kit ^0.31.10`, `postgres ^3.4.5` driver |
| **Authentication** | Better-Auth | `better-auth ^1.1.18` (Email/password + extensible providers) |
| **Syntax Highlighting** | Shiki | `shiki ^4.6.0` (with custom streaming highlighter hooks) |
| **Icons & Utilities** | Lucide React, clsx, tailwind-merge | `lucide-react ^0.475.0`, `clsx ^2.1.1`, `tailwind-merge ^3.6.0` |
| **Data Viz & Controls** | Recharts, cmdk, react-day-picker | Charts, command palettes, date pickers |

---

## 📂 File & Folder Structure Map

Save tokens by referencing this directory map instead of scanning:

```text
personal-agent-dashboard/
├── docs/                              # Project Architecture & Flow Documentation
│   ├── architecture-diagram.png       # High-resolution visual architecture diagram
│   ├── architecture-diagram.jpg       # Image diagram copy
│   ├── docs.md                        # Complete technical specs & architecture documentation
│   └── flow.md                        # Detailed 7-step lifecycle & Mermaid sequence diagrams
│
├── app/                               # Next.js 16 App Router
│   ├── api/
│   │   └── auth/
│   │       └── [...better-auth]/
│   │           └── route.ts           # Better-Auth catch-all API handler (GET, POST)
│   ├── globals.css                    # Tailwind CSS v4 setup & theme variables
│   ├── layout.tsx                     # Root layout with Roboto_Condensed font, ThemeProvider, metadata & favicon
│   └── page.tsx                       # TaskDeck landing page (Made by Vivek, interactive terminal, features, 7-step flow)
│
├── components/
│   ├── theme-provider.tsx             # Next-themes client provider (light theme default)
│   ├── theme-toggle.tsx               # Header Sun/Moon light/dark mode switch
│   └── ui/                            # Full Shadcn UI component suite (base-nova)
│       ├── accordion.tsx              # Accordion component
│       ├── alert.tsx / alert-dialog.tsx
│       ├── aspect-ratio.tsx
│       ├── attachment.tsx             # File attachment display
│       ├── avatar.tsx
│       ├── badge.tsx
│       ├── breadcrumb.tsx
│       ├── bubble.tsx                 # Chat / message bubble component
│       ├── button.tsx / button-group.tsx
│       ├── calendar.tsx
│       ├── card.tsx
│       ├── carousel.tsx
│       ├── chart.tsx                  # Recharts wrappers
│       ├── checkbox.tsx
│       ├── collapsible.tsx
│       ├── combobox.tsx / command.tsx
│       ├── context-menu.tsx
│       ├── dialog.tsx / drawer.tsx
│       ├── dropdown-menu.tsx
│       ├── empty.tsx                  # Empty state placeholder
│       ├── field.tsx                  # Form field wrapper
│       ├── hover-card.tsx
│       ├── input.tsx / input-group.tsx
│       ├── item.tsx
│       ├── kbd.tsx                    # Keyboard shortcut display
│       ├── label.tsx
│       ├── liquid-glass.tsx           # Glassmorphism aesthetic container
│       ├── loading-screen.tsx         # Fullscreen / inline loading state
│       ├── marker.tsx
│       ├── menubar.tsx
│       ├── message.tsx / message-scroller.tsx # Agent / Chat message stream components
│       ├── native-select.tsx
│       ├── navigation-menu.tsx
│       ├── pagination.tsx
│       ├── popover.tsx
│       ├── progress.tsx
│       ├── questionnaire.tsx
│       ├── radio-group.tsx
│       ├── resizable.tsx              # Resizable panel layouts
│       ├── scroll-area.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── sheet.tsx
│       ├── sidebar.tsx                # Collapsible application sidebar
│       ├── skeleton.tsx
│       ├── slider.tsx
│       ├── spinner.tsx
│       ├── switch.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── textarea.tsx
│       ├── toast.tsx
│       ├── toggle.tsx / toggle-group.tsx
│       └── tooltip.tsx
│
├── db/                                # Database configuration & ORM schemas
│   ├── index.ts                       # Drizzle client initialization with postgres-js
│   └── schema.ts                      # Drizzle schema definitions (users, posts, agents, etc.)
│
├── hooks/                             # Custom React hooks
│   ├── use-highlighted-code.ts        # Streaming code syntax highlighting hook (Shiki)
│   └── use-mobile.ts                  # Responsive breakpoint detection hook (768px)
│
├── lib/                               # Shared libraries & utilities
│   ├── auth.ts                        # Better-Auth server configuration & adapter setup
│   ├── auth-client.ts                 # Better-Auth client instance (`createAuthClient`)
│   ├── highlighter.tsx                # Shiki highlighter core with lazy language loaders
│   └── utils.ts                       # ClassName merger `cn()` (`clsx` + `tailwind-merge`)
│
├── public/                            # Static assets
│   ├── favicon.svg                    # TaskDeck brand favicon with blue color theme
│   └── favion.svg                     # Direct SVG alias
├── .env                               # Environment variables (DB credentials, App URL, Auth Secret)
├── .gitignore                         # Standard git ignore (.next, node_modules, etc.)
├── components.json                    # Shadcn configuration (base-nova, lucide, aliases)
├── docs.md                            # Quick root link to docs/docs.md
├── drizzle.config.ts                  # Drizzle Kit configuration (PostgreSQL dialect)
├── next.config.ts                     # Next.js 16 configuration
├── package.json                       # Dependencies, scripts, and package metadata
├── README.md                          # Repository documentation
└── tsconfig.json                      # TypeScript configuration with `@/*` path mapping
```

---

## 🗄️ Database & Schema (`/db`)

### Connection (`db/index.ts`)
- Uses `postgres` driver connected via `process.env.DATABASE_URL`.
- Exports `db` (Drizzle client) and re-exports all schemas from `@/db/schema`.

### Schemas (`db/schema.ts`)
1. **`users` Table:**
   - `id`: `serial` primary key
   - `name`: `text`
   - `email`: `text` (unique, not null)
   - `createdAt`: `timestamp` (default now)
2. **`posts` Table:**
   - `id`: `serial` primary key
   - `title`: `text` (not null)
   - `content`: `text`
   - `authorId`: `serial` references `users.id`
   - `createdAt`: `timestamp` (default now)

### Target Schemas for Agent Operations (See `docs/docs.md`):
- `agents` — Model provider, system prompt, avatar, credentials.
- `agent_tools` — Gmail, Calendar, Browser, API keys.
- `agent_schedules` — Cron expressions and automated execution triggers.
- `task_runs` — Logs, statuses, duration, inputs/outputs.
- `widgets` — Type, data source, config JSON, dashboard grid layout.

### Database Management Commands
- `npm run db:generate` — Generate Drizzle SQL migration files into `./drizzle`
- `npm run db:push` — Push schema directly to the PostgreSQL database without migrations
- `npm run db:studio` — Open Drizzle Studio visual web interface

---

## 🔐 Authentication (`/lib/auth.ts` & `/lib/auth-client.ts`)

- **Library:** `better-auth` v1.1.18
- **Server:** `lib/auth.ts` initializes `betterAuth` with `emailAndPassword` enabled.
- **Client:** `lib/auth-client.ts` exports `authClient = createAuthClient({ baseURL })`.
- **API Handler:** `app/api/auth/[...better-auth]/route.ts` routes `GET` and `POST` through `toNextJsHandler(auth)`.

---

## 🔑 Environment Variables (`.env`)

```ini
# App Setup
NEXT_PUBLIC_APP_URL=http://localhost:3000

# PostgreSQL Database (Drizzle ORM)
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/your_database

# Better Auth Credentials
BETTER_AUTH_SECRET=generate-a-32-character-random-key
BETTER_AUTH_URL=http://localhost:3000
```

---

## 🚀 Available NPM Commands

- `npm run dev` — Start Next.js development server (Turbopack, default `http://localhost:3000`)
- `npm run build` — Build production application
- `npm run start` — Start production server
- `npm run lint` — Run ESLint check
- `npm run db:generate` — Generate schema migrations
- `npm run db:push` — Push schema to PostgreSQL database
- `npm run db:studio` — Launch Drizzle Studio GUI

---

## 📈 Project Progress & Status

### ✅ Completed
- [x] Initialized Next.js 16 app with React 19, TypeScript, and Turbopack.
- [x] Configured Tailwind CSS v4 and `globals.css` with dark/light theme tokens and `Roboto_Condensed` typography.
- [x] Installed and configured complete suite of Shadcn UI (`base-nova` style) components in `components/ui/`.
- [x] Set up Drizzle ORM and `drizzle.config.ts` targeting PostgreSQL with `postgres.js`.
- [x] Set up Better-Auth server configuration (`lib/auth.ts`), client (`lib/auth-client.ts`), and route handler (`app/api/auth/[...better-auth]/route.ts`).
- [x] Implemented Shiki-based code highlighting with streaming support in `lib/highlighter.tsx` and `hooks/use-highlighted-code.ts`.
- [x] Created `docs/architecture-diagram.png` (and `.jpg`) capturing system architecture.
- [x] Created `docs/flow.md` with complete 7-step sequence diagrams and state flows.
- [x] Created `docs/docs.md` with technical architecture specifications.
- [x] Hooked docs and app description at the very top of `AGENTS.md`.
- [x] Created `public/favicon.svg` (and `favion.svg`) with blue color theme.
- [x] Created `components/theme-provider.tsx` and `components/theme-toggle.tsx` (Light theme by default with header toggle).
- [x] Updated `app/layout.tsx` with `Roboto_Condensed` font, blue theme, TaskDeck metadata, and favicon links.
- [x] Built TaskDeck Landing Page in `app/page.tsx` ("Made by Vivek", feature showcase, agent terminal simulation, 7-step lifecycle, architecture integration).
- [x] Redesigned Hero Section component matching exact Mac/Browser mockup with Agent Fleet Sidebar, Revenue Bar Chart, 73% Donut Goal gauge, Needs-a-reply email triage list, and Today's interactive checklist.
- [x] Added floating interactive cards for "Needs your approval" Slack dispatch and "Sales Owl" widget recommendation dialog.
- [x] Completely removed scrollbars across all browsers and elements in `app/globals.css`.
- [x] Configured CloudHike Authentication & PostgreSQL database connection with live schema synchronization (`users`, `agents`, `widgets`, `posts`).
- [x] Built responsive `/sign-in` and `/sign-up` pages supporting Google OAuth, GitHub OAuth, and Email/Password authentication.
- [x] Fixed x-direction overflow on sign-in and sign-up pages and configured remote image patterns for Google and GitHub avatars.
- [x] Implemented authenticated session guard: logged-in users are automatically redirected to `/dashboard` and cannot revisit `/sign-in`/`/sign-up`.
- [x] Updated landing page buttons and CTAs to dynamically route directly to `/dashboard`.
- [x] Implemented `/create-dashboard` 3-step setup flow (Step 1: Name, Color, Icon; Step 2: Template selection [Blank, Creator, Daily, Business, Devs]; Step 3: Automatic navigation to `/dashboard`) with live PostgreSQL synchronization (`dashboards` & starter `widgets` tables).
- [x] Implemented complete wireframe-accurate Dashboard layout in `/dashboard`:
  - Left collapsible sidebar with app branding, dashboard dropdown picker with "+ Create New Dashboard", "Dashboard" nav item, "+ Create AI Agent" bot button, AI agent listing with custom empty state, Settings, and user avatar.
  - Right header with sidebar collapse/expand toggle, search bar, ThemeToggle, notification bell, and user avatar.
  - Blueprint canvas with window wireframe illustration and "No widgets added yet" empty state.
- [x] Built wireframe-accurate **Create AI Agent Dialog** matching design mockup:
  - Agent Name input with user icon.
  - 5 cute vector SVG avatars (`robot`, `sparkles`, `headset`, `cloud`, `cat`) with dynamic color reactivity.
  - 6 color swatches (Blue, Lavender, Mint, Sky, Peach, Pink) dynamically tinting the avatar in real-time.
  - AI Model dropdown supporting BYOK subscriptions (Kimi, Claude 3.7, Claude 3.5, ChatGPT 4o, Codex, Cursor AI, Ollama) and Platform Default.
  - Custom instructions textarea.
  - Full PostgreSQL database persistence via `/api/agents` (`agents` table with `color` column).
  - Immediate real-time left sidebar update without requiring a page refresh.
- [x] Built wireframe-accurate **AI Agent Workspace (Chat UI)** matching blueprint mockup:
  - Clean two-column responsive workspace layout with seamless transitions between "Dashboard" view and selected Agent view.
  - Interactive **Chat UI** with user and agent message bubbles, timestamps, avatars, typing simulation, and prompt input with attachment support.
  - **Agent Configuration** sidebar with reactive color agent avatar, status indicator, model badge, and custom system instructions.
  - **Cloud Browser Preview** miniature mockup with interactive **"View Browser"** dialog opening a full sandboxed headless Chromium telemetry session with address bar, page viewer, and console logs.
  - **Schedule History** with past automated runs and detail inspection modal.
- [x] Implemented **Thin Pale Blue Scrollbar** across whole website (`app/globals.css` with 5px width, `#bfdbfe` pale blue thumb, and dark theme adaptation).
- [x] Removed unnecessary mock agents from the sidebar; now strictly rendering real agents saved in PostgreSQL database via `/api/agents`.
- [x] Built dynamic Agent ID page route (`app/dashboard/[id]/page.tsx` and alias `app/agent/[id]/page.tsx`) with single-agent REST API handler (`app/api/agents/[id]/route.ts`) to fetch and load agents by ID directly from the database.
- [x] Integrated agent creation redirection so creating a new agent in the dialog immediately navigates to its dedicated `/dashboard/[id]` page.
- [x] Built bulletproof **UserAvatar** component (`components/user-avatar.tsx`) with URL sanitization, `onError` fallback handling, and uppercase initial badge, fixing broken image icons across Chat UI, header, and sidebar.
- [x] Fixed sidebar navigation double-loading / flickering: restructured `/dashboard` to use persistent layout (`app/dashboard/layout.tsx` + `components/dashboard-context.tsx`) so the sidebar, header, and agent memory persist across routes with instant client transitions.
- [x] Removed scrollability on dashboard empty state: fitted blueprint dashed canvas edge-to-edge with `h-full w-full overflow-hidden`.
- [x] Streamlined header: removed Search input and Notification bell, retaining clean ThemeToggle and UserAvatar.
- [x] Integrated TaskDeck brand `/favicon.svg` in sidebar branding, eliminating random Lucide icons.
- [x] Fixed collapsed sidebar layout: every icon (app logo, dashboard selector, navigation, create agent, agent avatars, settings, user profile) is now uniformly sized (40x40px), centered horizontally, and never clipped or cut off.
- [x] Configured AI Agent inference & orchestration layer using **Puter.js AI services** (`puter.ai.chat`), defaulting to **`google/gemini-2.5-flash`** (`lib/ai/providers/puter-provider.ts`).
- [x] Architected model-agnostic BYOK provider interface (`lib/ai/providers/byok-provider.ts`, `lib/ai/providers/provider-registry.ts`) seamlessly supporting Anthropic Claude 3.7/3.5, OpenAI GPT-4o, Codex, Cursor AI, Ollama, and custom endpoints.
- [x] Defined authoritative Agent System Prompt (`lib/ai/prompts.ts`) enforcing 4-stage analytical reasoning (Plan → Reason → Verify → Synthesize), tool safety boundaries, and widget recommendation criteria.
- [x] Built external tool adapters for **Gmail**, **Notion**, and **Slack** (`lib/ai/tools/`), with automated read queries and mandatory explicit user confirmation cards for all external write actions (sending emails, posting Slack messages, writing Notion pages).
- [x] Built headless **Cloud Browser** telemetry session (`lib/ai/browser/cloud-browser-session.ts`) with navigation, DOM inspection, and console log telemetry.
- [x] Wired live **Agent Workspace Chat UI** (`components/agent-workspace.tsx`) to `AgentOrchestrator` with streaming/async responses, interactive tool approval cards, and dynamic Cloud Browser telemetry.
- [x] Cleaned up **Agent Workspace Chat UI**: removed hardcoded mock chat messages (now starts fresh with a clean agent welcome / empty state), removed static `google/gemini-2.5-flash (Puter.js)` badge and UI labels from the chat header, input placeholder (`Type a message to {agent.name}...`), typing indicator, and instructions card, while keeping the background Puter.js inference intact.
- [x] Added **Default Built-in Tools (Zero Configuration)**:
  - **Web Search (`web_search`):** Live internet search and research without requiring any API keys or OAuth setup.
  - **AI Agent Network (`delegate_to_agent`):** Multi-agent peer collaboration and task delegation across specialized agent roles (Research Specialist, Code Architect, Data & Metrics Analyst, Content Writer, Task Auditor).
  - **Calculator (`calculator`):** Safe formula and math evaluation for financial metrics (ARR/MRR, percentages, growth rates).
  - **Date & Time (`system_datetime`):** Accurate local & global calendar, timezone, and ISO timestamps.
  - **UI Integration:** Rendered Default Basic Tools badge list in Agent Configuration and interactive quick-start suggestion pills in the chat empty state.
- [x] Implemented **Browserbase Cloud Browser & Stagehand AI Integration**:
  - **SDK & Package Setup:** Integrated `@browserbasehq/sdk` and `@browserbasehq/stagehand` with `BROWSERBASE_API_KEY` and `BROWSERBASE_PROJECT_ID`.
  - **Persistent Contexts (`browser_contexts`):** Preserves user login state, auth cookies, and local storage across sessions using Browserbase Persistent Contexts (`browserSettings: { context: { id, persist: true } }`).
  - **On-Demand Lifecycle:** Starts cloud Chromium sessions only when needed, enforcing `max_turns` (default 10), and automatically releases/pauses the session (`REQUEST_RELEASE`) after data retrieval.
  - **Browserbase Agent Tools:** Attached `browserbase_navigate`, `browserbase_act`, `browserbase_extract`, `browserbase_observe`, and `browserbase_crawl` to the agent tool registry and orchestrator.
  - **CloudHike Jobs Integration:** Built asynchronous background task runner (`lib/ai/jobs/cloudhike-jobs.ts` & `task_runs` table) for heavy crawling and multi-step browser automations.
  - **Interactive Live View UI:** Upgraded "Cloud Browser Preview" and "View Browser" modal in `components/agent-workspace.tsx` with live Chromium debugger stream embedding (`debuggerFullscreenUrl`), status indicators, and console logs.
- [x] Fixed **Cloud Browser Triggering & Workspace Preview Card**:
  - **Intent Hierarchy:** Created `isBrowserControlIntent()` and `resolveTargetUrlFromQuery()` in `lib/ai/orchestrator.ts` ensuring website navigation, platform searches (YouTube, GitHub, Google, Books to Scrape, Reddit), and browser actions are prioritized as Priority #1 ahead of generic web search.
  - **URL Resolution:** Automatically parses platform commands (e.g. `Open youtube and search for gopi sanatan sena` -> `https://www.youtube.com/results?search_query=gopi+sanatan+sena`).
  - **Session Linger & Live Watch:** Maintained active cloud Chromium sessions on navigation without immediate termination so live debugger stream remains viewable while streaming.
  - **Wireframe Accuracy (Image 1):** Matched exact Cloud Browser card layout with clean "Cloud Browser" title, green dot URL pill, address bar with navigation buttons and mouse/pointer icons, interactive viewport with floating expand button (`Maximize2`), and bottom caption `"{agent.name} is using the browser. You're watching live."`.
  - **Rich Grounded Telemetry:** Extracted structured channel and page data (e.g., Gopi Sanatan Sena mission, Sanatana Dharma promotion, theological debates against conversions in Telugu regions, Bhagavad Gita lectures) so the AI agent directly answers user questions with verified facts.
- [x] Fixed **Empty State Scrollability in Agent Chat**: Switched message container to `overflow-hidden` when `messages.length === 0` and centered the welcome prompt and default tool pills cleanly with Flexbox, completely removing the pale blue scrollbar track on the empty state.
- [x] Fixed **Empty Response on YouTube Search & Follow-Up Browser Actions**:
  - **Puter.js Message Formatting & Multi-Format Parsing:** In [lib/ai/providers/puter-provider.ts](file:///d:/FY_Projects/personal-agent-dashboard/lib/ai/providers/puter-provider.ts), eliminated `role: "system"` payload corruption that caused Gemini on Puter.js to return empty responses. Enhanced `extractResponseText()` to parse OpenAI (`res.choices[0].message.content`), Gemini (`res.candidates[0].content.parts[0].text`), and standard Puter shapes. Removed the hardcoded `"received an empty response"` fallback in favor of contextual intelligence.
  - **Context-Aware Browser Intent:** Upgraded `isBrowserControlIntent()` and `resolveTargetUrlFromQuery()` in [lib/ai/orchestrator.ts](file:///d:/FY_Projects/personal-agent-dashboard/lib/ai/orchestrator.ts) to detect follow-up search/typing commands (e.g. `"search for shape of you song"`, `"type something on youtube"`, `"play shape of you"`) when the Cloud Browser is already active on YouTube.
  - **Dynamic Video Results Viewport:** In [components/agent-workspace.tsx](file:///d:/FY_Projects/personal-agent-dashboard/components/agent-workspace.tsx) and [lib/ai/browser/browserbase-service.ts](file:///d:/FY_Projects/personal-agent-dashboard/lib/ai/browser/browserbase-service.ts), automatically extracts and displays real video results (e.g. Ed Sheeran - Shape of You with 6.3B views, duration, and channel metadata) in both the chat response and live Cloud Browser preview.

- [x] Implemented **Composio External Tools Integration & Apps Page**:
  - **Top 20 External Tools Registry (`lib/composio/tools-data.ts`):** Complete metadata, brand colors, categories, permission scopes, and popular actions for top 20 services (Gmail, Google Calendar, Slack, Notion, GitHub, Google Drive, Google Sheets, Discord, Twitter / X, Linear, Jira Software, Trello, Asana, HubSpot CRM, Salesforce, Airtable, Zoom, Spotify, Stripe, Supabase).
  - **Composio Service & Database Persistence (`lib/composio/composio-service.ts` & `db/schema.ts`):** Added `connected_accounts` table to PostgreSQL with real-time status tracking (`id`, `user_id`, `app_slug`, `status`, `account_identifier`, `metadata`). Built unified service with connection initiation, TLS verification, disconnection, and high-fidelity structured action execution.
  - **REST API Routes (`/api/composio/*`):** Created `/api/composio/tools` (tools listing & user connection status), `/api/composio/connect` (auth initiation & verification), `/api/composio/disconnect` (revocation), and `/api/composio/execute` (tool execution).
  - **Chat Generative UI Connection Card (`components/generative-ui/tool-connection-card.tsx`):** When the AI agent determines an external tool is required to fulfill a user request and it is not connected, renders a rich interactive card with app branding, requested scopes, optional identifier input, and a 1-click "Connect with Composio" button. Automatically resumes and executes the pending task once connected!
  - **Chat Generative UI Action Result Card (`components/generative-ui/tool-action-result-card.tsx`):** Renders organized, modern result cards for executed actions (e.g., Gmail threads and sent email previews, Google Calendar appointments with 1-click Google Meet join button, Slack broadcast preview, Notion wiki page link, GitHub issues and PR status, Google Sheets rows, Stripe MRR metrics).
  - **Dedicated Apps Page (`app/dashboard/apps/page.tsx` & `/app/apps/page.tsx`):** Built clean, modern, responsive Apps dashboard showcasing all 20 tools with category filters (Communication, Productivity, Developer, CRM, Storage, Finance, Social, Media), status filter (All, Connected, Available), real-time search, stats counter, interactive Connect/Scopes modal, and 1-click Disconnect.
  - **Sidebar Navigation Update (`components/dashboard-layout-shell.tsx`):** Added "Apps" navigation item with `Boxes` icon and 20 tools badge linking directly to `/dashboard/apps`.
  - **Live Composio Link Generation & Auth Popup (`components/generative-ui/composio-auth-modal.tsx`):** Connected with user's live `ak_` Project API key to dynamically generate valid server-signed `https://connect.composio.dev/link/lk_...` session tokens via `/api/v3/auth_configs` and `/api/v3/connected_accounts/link`. Built the authentic dual-window popup flow (macOS window frame with live link address bar, Composio ➔ App logo gradient banner, real popup launching, and background status modal with "What your agents can do").
  - **Fixed AI Chat Compression:** Expanded message bubbles containing generative cards to `w-full max-w-full sm:max-w-2xl`, removed `line-clamp-1` truncation on card headers, and provided comfortable flex spacing so external tool cards render with full horizontal width and clarity.
- [x] Implemented **Persistent Agent Conversations & Chat History with 10-Message Pagination**:
  - **Database Persistence (`messages` table in `db/schema.ts`):** Complete schema capturing `id`, `user_id`, `agent_id`, `role`, `content`, `tool_calls`, `tool_results`, `confirmation_request`, `tool_connection_request`, `tool_action_result`, `meta`, and `created_at`.
  - **REST API (`/api/agents/[id]/messages`):** Built `GET` with 10-item limit and cursor-based (`before`) timestamp pagination delivered chronologically for seamless rendering; `POST` for saving user and assistant responses with foreign-key guarantee; `PATCH` for in-place updates to confirmation and connection states.
  - **Chat History & Seamless "Load More":** On opening an agent, loads the latest 10 messages. When scrolling up or clicking the "Load previous messages (10)" pill, fetches 10 older messages and prepends them while automatically preserving the user's scroll position without jumping.
  - **Removed Tools Section from Agent Configuration Sidebar:** Streamlined the right sidebar in [components/agent-workspace.tsx](file:///d:/FY_Projects/personal-agent-dashboard/components/agent-workspace.tsx) by removing the "Default Basic Tools" and "Composio Integrations" blocks, leaving a clean Agent Banner and Instructions card.
  - **Always-On Cloud Browser Preview with Sleep Mode:** Browser preview card is permanently visible. When in sleep mode, displays a modern power-saving screen with `"Computer sleeping..."`, Moon icon, standby indicator, and `"Wake Computer"` button. Wakes automatically whenever the user asks the agent to visit a website or execute browser actions.

- [x] Implemented **AI-Driven Widget Creation, Generative Recommendation, 3-Size Compilation & Dual Placement**:
  - **AI Agent Recommendation Engine (`lib/widgets/widget-agent-helper.ts` & `lib/ai/orchestrator.ts`):** Autonomous analytical detection identifies when creating a widget is ideal for metrics, KPIs, or scheduled tasks. Triggers Generative UI asking: *"Do you want to add a widget for this? I can create a widget and add it to your dashboard."*
  - **2 Design Options Generative UI (`components/generative-ui/widget-design-selector-card.tsx`):** When accepted, the AI agent generates two distinct, high-fidelity design styles (Option A: Trend Metric Sparkline Card; Option B: Progress / Donut Gauge Breakdown Card) with custom color themes, delta percentages, and live KPI previews.
  - **3 Responsive Sizes Compiled Behind the Scenes (`Small`, `Medium`, `Large`):** Upon selecting a design, all 3 viewport sizes are pre-compiled and saved. Users can switch between Small (1x1), Medium (2x2 default), and Large (3x2/4x2 expanded) at any time using the on-widget segmented pill (`S | M | L`).
  - **Dual-Surface Placement (Dashboard + Agent Workspace):**
    - Added to the active Dashboard in default **Medium** size with responsive grid layout ([components/widgets/dashboard-widgets-grid.tsx](file:///d:/FY_Projects/personal-agent-dashboard/components/widgets/dashboard-widgets-grid.tsx)).
    - Added at the **top of the AI agent chat session** with smooth **horizontal scrolling** ([components/widgets/agent-widgets-bar.tsx](file:///d:/FY_Projects/personal-agent-dashboard/components/widgets/agent-widgets-bar.tsx)), giving immediate context to conversations.
    - Full **delete** capability from either surface at any time.
  - **Automated Scheduled Task Sync (`/api/widgets/sync`):** Live synchronization ensures whenever a scheduled automation or telemetry job runs, new values update in PostgreSQL and reflect in the UI with a live pulsing indicator.
  - **Chat-Based Widget Editing (`detectWidgetEditIntent`):** Users can edit widgets directly via natural chat with the agent (e.g. *"Edit widget 'Revenue Growth': change color to purple and set target to 95%"*).
  - **Widget REST API (`/api/widgets` & `/api/widgets/[id]`):** Complete database persistence supporting CRUD operations, size toggling, and telemetry sync.

### 🟡 In Progress / Next Up
- [ ] **Drag-and-Drop Dashboard Grid:** Implement draggable canvas for interactive widgets.

---

## 📝 Rules for Future Agents Working on This Repo

1. **Read docs first:** Always read `docs/docs.md` and `docs/flow.md` before starting new tasks.
2. **Do not scan the project files recursively:** Check this file (`AGENTS.md`) first to locate existing components, utilities, and routes.
3. **Path Aliases:** Always use TypeScript aliases:
   - `@/components/*` for components
   - `@/components/ui/*` for base UI widgets
   - `@/lib/*` for helper functions and services
   - `@/hooks/*` for custom hooks
   - `@/db/*` for database client & schema
4. **Styling:** Use Tailwind CSS classes. Use the `cn(...)` utility from `@/lib/utils` for conditional class joining.
5. **Update `AGENTS.md` & `docs/`:** Whenever you create new tables, routes, pages, or add external integrations, append or update the relevant sections of these documents!
