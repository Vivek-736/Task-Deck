# 🤖 AGENTS.md — Personal Agent Dashboard (Task-Deck)

> **CRITICAL INSTRUCTION FOR ALL AI AGENTS IN NEW SESSIONS:**
> ⚠️ **DO NOT SCAN OR RECURSIVELY SEARCH THE PROJECT DIRECTORY!**
> Do **NOT** run `Get-ChildItem -Recurse`, `dir /s`, `find .`, `tree`, or similar commands. Doing so wastes thousands of tokens, causes timeouts on `node_modules` / `.next`, and is unnecessary.
> **All project architecture, file maps, tech stack details, and current progress are maintained in this document.** Read this file first, inspect only specific target files as needed, and keep this file updated as you build.

---

## 📌 Project Overview
- **Project Name:** `personal-agent-dashboard` (Repo / Working Title: `Task-Deck`)
- **Type:** Full-stack SaaS & Personal AI Agent Dashboard
- **Goal:** A modern dashboard to monitor, orchestrate, and manage autonomous AI agents, tasks, and scheduled workflows with authenticated access and persistent storage.
- **Current Version:** `0.1.0` (Foundation & Initial Scaffold)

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
├── app/                               # Next.js 16 App Router
│   ├── api/
│   │   └── auth/
│   │       └── [...better-auth]/
│   │           └── route.ts           # Better-Auth catch-all API handler (GET, POST)
│   ├── globals.css                    # Tailwind CSS v4 setup & theme variables
│   ├── layout.tsx                     # Root layout with HTML/body tags and metadata
│   └── page.tsx                       # Current landing page / hero template
│
├── components/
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
│   └── schema.ts                      # Drizzle schema definitions (users, posts, etc.)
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
├── .env                               # Environment variables (DB credentials, App URL, Auth Secret)
├── .gitignore                         # Standard git ignore (.next, node_modules, etc.)
├── components.json                    # Shadcn configuration (base-nova, lucide, aliases)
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

### Current Schemas (`db/schema.ts`)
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
- **Next Step for Auth:** Connect Better-Auth's Drizzle adapter with `db` and generate Better-Auth schema tables (user, session, account, verification).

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
- [x] Configured Tailwind CSS v4 and `globals.css` with dark/light theme tokens.
- [x] Installed and configured complete suite of Shadcn UI (`base-nova` style) components in `components/ui/`.
- [x] Set up Drizzle ORM and `drizzle.config.ts` targeting PostgreSQL with `postgres.js`.
- [x] Set up Better-Auth server configuration (`lib/auth.ts`), client (`lib/auth-client.ts`), and route handler (`app/api/auth/[...better-auth]/route.ts`).
- [x] Implemented Shiki-based code highlighting with streaming support in `lib/highlighter.tsx` and `hooks/use-highlighted-code.ts`.
- [x] Created `AGENTS.md` to prevent token-wasting directory scans in future AI agent sessions.

### 🟡 In Progress / Next Up
- [ ] **Better-Auth Drizzle Integration:** Add Better-Auth schema tables to `db/schema.ts` and link `drizzleAdapter(db, { provider: "pg" })`.
- [ ] **Authentication Pages:** Implement `/sign-in` and `/sign-up` forms using the existing UI components (`components/ui/card.tsx`, `input.tsx`, `button.tsx`).
- [ ] **Agent Dashboard Layout:** Build the main dashboard view (`/dashboard`) using `components/ui/sidebar.tsx`, `components/ui/resizable.tsx`, and `components/ui/card.tsx`.
- [ ] **Agent Management & Task-Deck Schema:**
  - Create tables for `agents` (name, status, system prompt, avatar, model, tools).
  - Create tables for `tasks` / `runs` (agentId, status, logs, schedule, input, output).
  - Create tables for `message_history` / `conversations`.
- [ ] **Chat & Execution Stream UI:** Leverage `components/ui/message.tsx`, `message-scroller.tsx`, `bubble.tsx`, and `hooks/use-highlighted-code.ts` for live agent interaction.

---

## 📝 Rules for Future Agents Working on This Repo

1. **Do not scan the project files recursively:** Check this file (`AGENTS.md`) first to locate existing components, utilities, and routes.
2. **Path Aliases:** Always use TypeScript aliases:
   - `@/components/*` for components
   - `@/components/ui/*` for base UI widgets
   - `@/lib/*` for helper functions and services
   - `@/hooks/*` for custom hooks
   - `@/db/*` for database client & schema
3. **Styling:** Use Tailwind CSS classes. Use the `cn(...)` utility from `@/lib/utils` for conditional class joining.
4. **Update `AGENTS.md`:** Whenever you create new tables, routes, pages, or add external integrations, append or update the relevant sections of this document!
