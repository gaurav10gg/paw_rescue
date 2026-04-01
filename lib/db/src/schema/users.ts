import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  externalId: text("external_id").unique(), // for Google OAuth user id
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  city: text("city"),
  reportsFiled: integer("reports_filed").notNull().default(0),
  rescuesMarked: integer("rescues_marked").notNull().default(0),
  volunteerPoints: integer("volunteer_points").notNull().default(0),
  badges: text("badges").array().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
