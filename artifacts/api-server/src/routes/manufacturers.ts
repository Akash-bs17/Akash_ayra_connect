import { Router } from "express";
import { db, manufacturersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

function parseJson(val: string, fallback: any[] = []) {
  try { return JSON.parse(val); } catch { return fallback; }
}

function formatManufacturer(m: any) {
  return {
    id: m.id,
    userId: m.userId,
    companyName: m.companyName,
    description: m.description ?? null,
    processes: parseJson(m.processes ?? "[]"),
    materials: parseJson(m.materials ?? "[]"),
    city: m.city,
    state: m.state,
    certifications: parseJson(m.certifications ?? "[]"),
    employees: m.employees ?? null,
    yearFounded: m.yearFounded ?? null,
    verified: m.verified,
    rating: m.rating ? Number(m.rating) : null,
    completedOrders: m.completedOrders,
    logoUrl: m.logoUrl ?? null,
    createdAt: m.createdAt?.toISOString(),
  };
}

// List manufacturers
router.get("/", async (req, res) => {
  const { process, city } = req.query;
  let rows = await db.select().from(manufacturersTable);

  if (process) {
    rows = rows.filter(m => {
      const procs = parseJson(m.processes);
      return procs.some((p: string) => p.toLowerCase().includes(String(process).toLowerCase()));
    });
  }
  if (city) {
    rows = rows.filter(m => m.city.toLowerCase().includes(String(city).toLowerCase()));
  }

  return res.json(rows.map(formatManufacturer));
});

// Get manufacturer profile
router.get("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  const [m] = await db.select().from(manufacturersTable).where(eq(manufacturersTable.id, id)).limit(1);
  if (!m) return res.status(404).json({ error: "Manufacturer not found" });
  return res.json(formatManufacturer(m));
});

// Update manufacturer profile
router.patch("/:id", requireAuth, async (req, res) => {
  const id = parseInt(req.params.id);
  const userId = (req as any).userId;
  const [m] = await db.select().from(manufacturersTable).where(eq(manufacturersTable.id, id)).limit(1);
  if (!m) return res.status(404).json({ error: "Manufacturer not found" });
  if (m.userId !== userId) return res.status(403).json({ error: "Forbidden" });

  const { description, processes, materials, city, state, certifications, employees, yearFounded } = req.body;
  const updates: Partial<typeof manufacturersTable.$inferInsert> = {};
  if (description !== undefined) updates.description = description;
  if (processes !== undefined) updates.processes = JSON.stringify(processes);
  if (materials !== undefined) updates.materials = JSON.stringify(materials);
  if (city !== undefined) updates.city = city;
  if (state !== undefined) updates.state = state;
  if (certifications !== undefined) updates.certifications = JSON.stringify(certifications);
  if (employees !== undefined) updates.employees = Number(employees);
  if (yearFounded !== undefined) updates.yearFounded = Number(yearFounded);

  const [updated] = await db.update(manufacturersTable).set(updates).where(eq(manufacturersTable.id, id)).returning();
  return res.json(formatManufacturer(updated));
});

export default router;
