import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // CloudHike Auth User ID
  name: text("name"),
  email: text("email").notNull().unique(),
  image: text("image"),
  provider: text("provider").default("email"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const agents = pgTable("agents", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  model: text("model").notNull().default("claude-3-7-sonnet"),
  provider: text("provider").notNull().default("anthropic"),
  systemPrompt: text("system_prompt"),
  avatar: text("avatar").default("robot"),
  color: text("color").default("#2563EB"),
  status: text("status").notNull().default("idle"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dashboards = pgTable("dashboards", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  color: text("color").notNull().default("#2563EB"),
  icon: text("icon").notNull().default("layout-grid"),
  template: text("template").notNull().default("blank"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const widgets = pgTable("widgets", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  dashboardId: text("dashboard_id").references(() => dashboards.id),
  agentId: text("agent_id").references(() => agents.id),
  title: text("title").notNull(),
  type: text("type").notNull(),
  data: text("data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const browserContexts = pgTable("browser_contexts", {
  id: text("id").primaryKey(), // Persistent Browserbase context UUID
  userId: text("user_id").references(() => users.id).notNull(),
  agentId: text("agent_id").references(() => agents.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const taskRuns = pgTable("task_runs", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  agentId: text("agent_id").references(() => agents.id),
  taskName: text("task_name").notNull(),
  status: text("status").notNull().default("pending"), // pending, running, completed, failed
  targetUrl: text("target_url"),
  sessionId: text("session_id"),
  result: text("result"),
  error: text("error"),
  durationSeconds: text("duration_seconds"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Agent = typeof agents.$inferSelect;
export type NewAgent = typeof agents.$inferInsert;
export type Dashboard = typeof dashboards.$inferSelect;
export type NewDashboard = typeof dashboards.$inferInsert;
export type Widget = typeof widgets.$inferSelect;
export type NewWidget = typeof widgets.$inferInsert;
export type BrowserContext = typeof browserContexts.$inferSelect;
export type NewBrowserContext = typeof browserContexts.$inferInsert;
export type TaskRun = typeof taskRuns.$inferSelect;
export type NewTaskRun = typeof taskRuns.$inferInsert;
