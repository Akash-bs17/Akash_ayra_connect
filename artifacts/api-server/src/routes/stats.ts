import { Router } from "express";
import { db, rfqsTable, quotesTable, usersTable } from "@workspace/db";
import { eq, sql, and } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

// Buyer stats
router.get("/buyer", requireAuth, async (req, res) => {
  const userId = (req as any).userId;

  const myRfqs = await db.select().from(rfqsTable).where(eq(rfqsTable.buyerId, userId));
  const rfqIds = myRfqs.map(r => r.id);

  const totalRfqs = myRfqs.length;
  const openRfqs = myRfqs.filter(r => r.status === "open").length;
  const activeOrders = myRfqs.filter(r => r.status === "awarded").length;

  let totalQuotesReceived = 0;
  let avgQuoteAmount: number | null = null;

  if (rfqIds.length > 0) {
    const quotes = await db.select().from(quotesTable);
    const myQuotes = quotes.filter(q => rfqIds.includes(q.rfqId));
    totalQuotesReceived = myQuotes.length;
    if (myQuotes.length > 0) {
      const total = myQuotes.reduce((sum, q) => sum + Number(q.amount), 0);
      avgQuoteAmount = total / myQuotes.length;
    }
  }

  const recentActivity = myRfqs
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
    .slice(0, 5)
    .map((r, i) => ({
      id: i + 1,
      type: "rfq",
      description: `RFQ "${r.title}" is ${r.status}`,
      createdAt: r.createdAt?.toISOString() ?? new Date().toISOString(),
    }));

  return res.json({
    totalRfqs,
    openRfqs,
    activeOrders,
    totalQuotesReceived,
    avgQuoteAmount,
    recentActivity,
  });
});

// Manufacturer stats
router.get("/manufacturer", requireAuth, async (req, res) => {
  const userId = (req as any).userId;

  const myQuotes = await db.select().from(quotesTable).where(eq(quotesTable.manufacturerId, userId));

  const totalQuotes = myQuotes.length;
  const acceptedQuotes = myQuotes.filter(q => q.status === "accepted").length;
  const pendingQuotes = myQuotes.filter(q => q.status === "pending").length;
  const totalRevenue = myQuotes
    .filter(q => q.status === "accepted")
    .reduce((sum, q) => sum + Number(q.amount), 0);
  const winRate = totalQuotes > 0 ? (acceptedQuotes / totalQuotes) * 100 : 0;

  const recentActivity = myQuotes
    .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
    .slice(0, 5)
    .map((q, i) => ({
      id: i + 1,
      type: "quote",
      description: `Quote of ₹${Number(q.amount).toLocaleString("en-IN")} is ${q.status}`,
      createdAt: q.createdAt?.toISOString() ?? new Date().toISOString(),
    }));

  return res.json({
    totalQuotes,
    acceptedQuotes,
    pendingQuotes,
    totalRevenue,
    winRate,
    recentActivity,
  });
});

export default router;
