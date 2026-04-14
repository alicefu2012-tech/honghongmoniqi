import { pgTable, serial, varchar, text, timestamp, unique, integer } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const blogPosts = pgTable("blog_posts", {
  id: serial().primaryKey().notNull(),
  title: varchar({ length: 255 }).notNull(),
  summary: text().notNull(),
  content: text().notNull(),
  category: varchar({ length: 50 }).notNull(),
  readTime: varchar("read_time", { length: 20 }).notNull(),
  createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
});

export const healthCheck = pgTable("health_check", {
  id: serial().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const users = pgTable("users", {
  id: serial().primaryKey().notNull(),
  username: varchar({ length: 50 }).notNull(),
  password: varchar({ length: 255 }).notNull(),
  createdAt: timestamp("created_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  unique("users_username_key").on(table.username),
]);

export const gameRecords = pgTable("game_records", {
  id: serial().primaryKey().notNull(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  scenario: varchar({ length: 100 }).notNull(),
  finalScore: integer("final_score").notNull(),
  result: varchar({ length: 20 }).notNull(), // '通关' or '失败'
  playedAt: timestamp("played_at", { mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
});
