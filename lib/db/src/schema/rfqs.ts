import { pgTable, serial, text, varchar, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rfqsTable = pgTable("rfqs", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  process: varchar("process", { length: 100 }).notNull(),
  material: varchar("material", { length: 100 }).notNull(),
  quantity: integer("quantity").notNull(),
  deadline: varchar("deadline", { length: 50 }).notNull(),
  tolerances: varchar("tolerances", { length: 100 }),
  surfaceFinish: varchar("surface_finish", { length: 100 }),
  fileUrl: text("file_url"),
  budget: numeric("budget", { precision: 12, scale: 2 }),
  status: varchar("status", { length: 50 }).notNull().default("open"),
  buyerId: integer("buyer_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertRfqSchema = createInsertSchema(rfqsTable).omit({ id: true, createdAt: true });
export type InsertRfq = z.infer<typeof insertRfqSchema>;
export type Rfq = typeof rfqsTable.$inferSelect;
