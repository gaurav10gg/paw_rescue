import { pgTable, text, serial, real, boolean, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const organizationsTable = pgTable("organizations", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // NGO | VET | GOVT
  lat: real("lat").notNull(),
  lng: real("lng").notNull(),
  serviceRadiusKm: real("service_radius_km").notNull().default(10),
  contactPhone: text("contact_phone"),
  contactWhatsapp: text("contact_whatsapp"),
  website: text("website"),
  operatingHours: text("operating_hours"),
  animalTypes: text("animal_types").array(),
  isVerified: boolean("is_verified").notNull().default(false),
  isActive: boolean("is_active").notNull().default(true),
  avgResponseMinutes: integer("avg_response_minutes"),
  rating: real("rating"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertOrganizationSchema = createInsertSchema(organizationsTable).omit({ id: true, createdAt: true });
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;
export type Organization = typeof organizationsTable.$inferSelect;
