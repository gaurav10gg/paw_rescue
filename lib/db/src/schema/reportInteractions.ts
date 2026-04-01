import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reportInteractionsTable = pgTable("report_interactions", {
  id: serial("id").primaryKey(),
  reportId: integer("report_id").notNull(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // LIKE | COMMENT | RESCUE_MARK
  content: text("content"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertReportInteractionSchema = createInsertSchema(reportInteractionsTable).omit({ id: true, createdAt: true });
export type InsertReportInteraction = z.infer<typeof insertReportInteractionSchema>;
export type ReportInteraction = typeof reportInteractionsTable.$inferSelect;
