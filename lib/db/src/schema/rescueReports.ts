import { pgTable, text, serial, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rescueReportsTable = pgTable("rescue_reports", {
  id: serial("id").primaryKey(),
  reporterId: integer("reporter_id"),
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  addressText: text("address_text"),
  animalType: text("animal_type").notNull(), // Dog | Cat | Bird | Cattle | Wildlife | Other
  description: text("description").notNull(),
  urgency: text("urgency").notNull().default("MODERATE"), // CRITICAL | MODERATE | STABLE
  photoUrls: text("photo_urls").array().notNull().default([]),
  status: text("status").notNull().default("OPEN"), // OPEN | IN_PROGRESS | RESCUED
  rescuedByUserId: integer("rescued_by_user_id"),
  rescuedAt: timestamp("rescued_at"),
  isVolunteer: integer("is_volunteer").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertRescueReportSchema = createInsertSchema(rescueReportsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertRescueReport = z.infer<typeof insertRescueReportSchema>;
export type RescueReport = typeof rescueReportsTable.$inferSelect;
