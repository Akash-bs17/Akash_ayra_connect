import { pgTable, serial, text, varchar, integer, numeric, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const manufacturersTable = pgTable("manufacturers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().unique(),
  companyName: varchar("company_name", { length: 255 }).notNull(),
  description: text("description"),
  processes: text("processes").notNull().default("[]"),
  materials: text("materials").notNull().default("[]"),
  city: varchar("city", { length: 100 }).notNull().default(""),
  state: varchar("state", { length: 100 }).notNull().default(""),
  certifications: text("certifications").notNull().default("[]"),
  employees: integer("employees"),
  yearFounded: integer("year_founded"),
  verified: boolean("verified").notNull().default(false),
  rating: numeric("rating", { precision: 3, scale: 2 }),
  completedOrders: integer("completed_orders").notNull().default(0),
  logoUrl: text("logo_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertManufacturerSchema = createInsertSchema(manufacturersTable).omit({ id: true, createdAt: true });
export type InsertManufacturer = z.infer<typeof insertManufacturerSchema>;
export type Manufacturer = typeof manufacturersTable.$inferSelect;
