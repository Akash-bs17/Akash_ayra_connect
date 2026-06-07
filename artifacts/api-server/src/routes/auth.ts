import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";

const router = Router();

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = createHash("sha256").update(password + salt).digest("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  const attempt = createHash("sha256").update(password + salt).digest("hex");
  return attempt === hash;
}

function makeToken(userId: number): string {
  const payload = Buffer.from(JSON.stringify({ userId, ts: Date.now() })).toString("base64");
  const secret = process.env.SESSION_SECRET ?? "avyra-dev-secret";
  const sig = createHash("sha256").update(payload + secret).digest("hex");
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): number | null {
  try {
    const [payload, sig] = token.split(".");
    const secret = process.env.SESSION_SECRET ?? "avyra-dev-secret";
    const expected = createHash("sha256").update(payload + secret).digest("hex");
    if (sig !== expected) return null;
    const { userId } = JSON.parse(Buffer.from(payload, "base64").toString());
    return userId;
  } catch {
    return null;
  }
}

router.post("/register", async (req, res) => {
  const { email, password, name, role, company, phone } = req.body;
  if (!email || !password || !name || !role) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length > 0) {
    return res.status(400).json({ error: "Email already registered" });
  }

  const passwordHash = hashPassword(password);
  const [user] = await db.insert(usersTable).values({
    email,
    passwordHash,
    name,
    role,
    company: company ?? null,
    phone: phone ?? null,
  }).returning();

  const token = makeToken(user.id);
  return res.status(201).json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      company: user.company,
      phone: user.phone,
      createdAt: user.createdAt?.toISOString(),
    },
  });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Missing email or password" });
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = makeToken(user.id);
  return res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      company: user.company,
      phone: user.phone,
      createdAt: user.createdAt?.toISOString(),
    },
  });
});

router.get("/me", async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const userId = verifyToken(authHeader.slice(7));
  if (!userId) return res.status(401).json({ error: "Invalid token" });

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) return res.status(404).json({ error: "User not found" });

  return res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    company: user.company,
    phone: user.phone,
    createdAt: user.createdAt?.toISOString(),
  });
});

export default router;
