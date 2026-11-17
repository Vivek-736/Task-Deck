import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(), // CloudHike Auth User ID
  name: text("name"),
  email: text("email").notNull().unique(),
  image: text("image"),
  provider: text("provider").default("email"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content"),
  authorId: text("author_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const agents = pgTable("agents", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  name: text("name").notNull(),
  model: text("model").notNull().default("claude-3-7-sonnet"),
  provider: text("provider").notNull().default("anthropic"),
  systemPrompt: text("system_prompt"),
  avatar: text("avatar").default("🤖"),
  status: text("status").notNull().default("idle"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const widgets = pgTable("widgets", {
  id: text("id").primaryKey(),
  userId: text("user_id").references(() => users.id).notNull(),
  agentId: text("agent_id").references(() => agents.id),
  title: text("title").notNull(),
  type: text("type").notNull(),
  data: text("data"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Agent = typeof agents.$inferSelect;
export type NewAgent = typeof agents.$inferInsert;
export type Widget = typeof widgets.$inferSelect;
export type NewWidget = typeof widgets.$inferInsert;
