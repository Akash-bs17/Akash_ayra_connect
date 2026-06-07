import { Router } from "express";
import { db, quotesTable, usersTable, rfqsTable, manufacturersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

async function formatQuote(quote: any) {
  const [mfgUser] = await db.select().from(usersTable).where(eq(usersTable.id, quote.manufacturerId)).limit(1);
  const [rfq] = await db.select().from(rfqsTable).where(eq(rfqsTable.id, quote.rfqId)).limit(1);
  return {
    id: quote.id,
    rfqId: quote.rfqId,
    manufacturerId: quote.manufacturerId,
    amount: Number(quote.amount),
    leadTimeDays: quote.leadTimeDays,
    message: quote.message ?? null,
    validUntil: quote.validUntil ?? null,
    status: quote.status,
    manufacturerName: mfgUser?.name ?? null,
    manufacturerCompany: mfgUser?.company ?? null,
    rfqTitle: rfq?.title ?? null,
    createdAt: quote.createdAt?.toISOString(),
  };
}

// List quotes for an RFQ
router.get("/", async (req, res) => {
  const { rfqId } = req.query;
  let query = db.select().from(quotesTable).orderBy(desc(quotesTable.createdAt));
  const rows = rfqId
    ? await db.select().from(quotesTable).where(eq(quotesTable.rfqId, Number(rfqId))).orderBy(desc(quotesTable.createdAt))
    : await db.select().from(quotesTable).orderBy(desc(quotesTable.createdAt));

  const formatted = await Promise.all(rows.map(formatQuote));
  return res.json(formatted);
});

// Get my submitted quotes (manufacturer)
router.get("/my", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const rows = await db.select().from(quotesTable).where(eq(quotesTable.manufacturerId, userId)).orderBy(desc(quotesTable.createdAt));
  const formatted = await Promise.all(rows.map(formatQuote));
  return res.json(formatted);
});

// Submit a quote
router.post("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const { rfqId, amount, leadTimeDays, message, validUntil } = req.body;
  if (!rfqId || !amount || !leadTimeDays) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const [quote] = await db.insert(quotesTable).values({
    rfqId: Number(rfqId),
    manufacturerId: userId,
    amount: String(amount),
    leadTimeDays: Number(leadTimeDays),
    message: message ?? null,
    validUntil: validUntil ?? null,
    status: "pending",
  }).returning();

  const formatted = await formatQuote(quote);
  return res.status(201).json(formatted);
});

// Accept a quote
router.patch("/:id/accept", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const [quote] = await db.select().from(quotesTable).where(eq(quotesTable.id, id)).limit(1);
  if (!quote) return res.status(404).json({ error: "Quote not found" });

  // Mark this quote accepted, reject others for the same RFQ
  await db.update(quotesTable).set({ status: "rejected" }).where(eq(quotesTable.rfqId, quote.rfqId));
  const [updated] = await db.update(quotesTable).set({ status: "accepted" }).where(eq(quotesTable.id, id)).returning();

  // Mark the RFQ as awarded
  await db.update(rfqsTable).set({ status: "awarded" }).where(eq(rfqsTable.id, quote.rfqId));

  // Increment completed orders for the manufacturer
  await db
    .update(manufacturersTable)
    .set({ completedOrders: db.$count(manufacturersTable) })
    .where(eq(manufacturersTable.userId, updated.manufacturerId));

  const formatted = await formatQuote(updated);
  return res.json(formatted);
});

export default router;
