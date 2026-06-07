import { Router } from "express";
import { db, rfqsTable, usersTable, quotesTable } from "@workspace/db";
import { eq, desc, and, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function formatRfq(rfq: any, buyerName?: string | null, buyerCompany?: string | null, quoteCount?: number) {
  return {
    id: rfq.id,
    title: rfq.title,
    description: rfq.description ?? null,
    process: rfq.process,
    material: rfq.material,
    quantity: rfq.quantity,
    deadline: rfq.deadline,
    tolerances: rfq.tolerances ?? null,
    surfaceFinish: rfq.surfaceFinish ?? rfq.surface_finish ?? null,
    fileUrl: rfq.fileUrl ?? rfq.file_url ?? null,
    budget: rfq.budget ? Number(rfq.budget) : null,
    status: rfq.status,
    buyerId: rfq.buyerId ?? rfq.buyer_id,
    buyerName: buyerName ?? null,
    buyerCompany: buyerCompany ?? null,
    quoteCount: quoteCount ?? 0,
    createdAt: rfq.createdAt?.toISOString() ?? rfq.created_at,
  };
}

// List all open RFQs
router.get("/", async (req, res) => {
  const { process, material, status } = req.query;
  const rows = await db
    .select({
      rfq: rfqsTable,
      buyerName: usersTable.name,
      buyerCompany: usersTable.company,
    })
    .from(rfqsTable)
    .leftJoin(usersTable, eq(rfqsTable.buyerId, usersTable.id))
    .orderBy(desc(rfqsTable.createdAt));

  let result = rows;
  if (process) result = result.filter(r => r.rfq.process === process);
  if (material) result = result.filter(r => r.rfq.material === material);
  if (status) result = result.filter(r => r.rfq.status === status);

  const rfqIds = result.map(r => r.rfq.id);
  const quoteCounts: Record<number, number> = {};
  if (rfqIds.length > 0) {
    const counts = await db
      .select({ rfqId: quotesTable.rfqId, count: sql<number>`cast(count(*) as int)` })
      .from(quotesTable)
      .groupBy(quotesTable.rfqId);
    for (const c of counts) quoteCounts[c.rfqId] = c.count;
  }

  return res.json(result.map(r => formatRfq(r.rfq, r.buyerName, r.buyerCompany, quoteCounts[r.rfq.id] ?? 0)));
});

// Get my RFQs (buyer)
router.get("/my", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const rows = await db
    .select({
      rfq: rfqsTable,
      buyerName: usersTable.name,
      buyerCompany: usersTable.company,
    })
    .from(rfqsTable)
    .leftJoin(usersTable, eq(rfqsTable.buyerId, usersTable.id))
    .where(eq(rfqsTable.buyerId, userId))
    .orderBy(desc(rfqsTable.createdAt));

  const rfqIds = rows.map(r => r.rfq.id);
  const quoteCounts: Record<number, number> = {};
  if (rfqIds.length > 0) {
    const counts = await db
      .select({ rfqId: quotesTable.rfqId, count: sql<number>`cast(count(*) as int)` })
      .from(quotesTable)
      .groupBy(quotesTable.rfqId);
    for (const c of counts) quoteCounts[c.rfqId] = c.count;
  }

  return res.json(rows.map(r => formatRfq(r.rfq, r.buyerName, r.buyerCompany, quoteCounts[r.rfq.id] ?? 0)));
});

// Get single RFQ
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const rows = await db
    .select({
      rfq: rfqsTable,
      buyerName: usersTable.name,
      buyerCompany: usersTable.company,
    })
    .from(rfqsTable)
    .leftJoin(usersTable, eq(rfqsTable.buyerId, usersTable.id))
    .where(eq(rfqsTable.id, id))
    .limit(1);

  if (!rows.length) return res.status(404).json({ error: "RFQ not found" });

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(quotesTable)
    .where(eq(quotesTable.rfqId, id));

  return res.json(formatRfq(rows[0].rfq, rows[0].buyerName, rows[0].buyerCompany, countRow?.count ?? 0));
});

// Create RFQ
router.post("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const { title, description, process, material, quantity, deadline, tolerances, surfaceFinish, fileUrl, budget } = req.body;
  if (!title || !process || !material || !quantity || !deadline) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const [rfq] = await db.insert(rfqsTable).values({
    title,
    description: description ?? null,
    process,
    material,
    quantity: Number(quantity),
    deadline,
    tolerances: tolerances ?? null,
    surfaceFinish: surfaceFinish ?? null,
    fileUrl: fileUrl ?? null,
    budget: budget ? String(budget) : null,
    status: "open",
    buyerId: userId,
  }).returning();

  return res.status(201).json(formatRfq(rfq));
});

// Update RFQ
router.patch("/:id", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const id = parseInt(req.params.id);
  const existing = await db.select().from(rfqsTable).where(eq(rfqsTable.id, id)).limit(1);
  if (!existing.length) return res.status(404).json({ error: "RFQ not found" });
  if (existing[0].buyerId !== userId) return res.status(403).json({ error: "Forbidden" });

  const { title, description, quantity, deadline, status } = req.body;
  const updates: Partial<typeof rfqsTable.$inferInsert> = {};
  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (quantity !== undefined) updates.quantity = Number(quantity);
  if (deadline !== undefined) updates.deadline = deadline;
  if (status !== undefined) updates.status = status;

  const [updated] = await db.update(rfqsTable).set(updates).where(eq(rfqsTable.id, id)).returning();
  return res.json(formatRfq(updated));
});

// Delete RFQ
router.delete("/:id", requireAuth, async (req, res) => {
  const userId = (req as any).userId;
  const id = parseInt(req.params.id);
  const existing = await db.select().from(rfqsTable).where(eq(rfqsTable.id, id)).limit(1);
  if (!existing.length) return res.status(404).json({ error: "RFQ not found" });
  if (existing[0].buyerId !== userId) return res.status(403).json({ error: "Forbidden" });
  await db.delete(rfqsTable).where(eq(rfqsTable.id, id));
  return res.status(204).send();
});

export default router;
