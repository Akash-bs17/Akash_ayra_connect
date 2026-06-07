import { pgTable, serial, text, varchar, integer, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quotesTable = pgTable("quotes", {
  id: serial("id").primaryKey(),
  rfqId: integer("rfq_id").notNull(),
  manufacturerId: integer("manufacturer_id").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  leadTimeDays: integer("lead_time_days").notNull(),
  message: text("message"),
  validUntil: varchar("valid_until", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({ id: true, createdAt: true });
export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
