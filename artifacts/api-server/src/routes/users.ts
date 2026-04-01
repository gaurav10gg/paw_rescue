import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, rescueReportsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

// GET /api/users/:id/profile
router.get("/:id/profile", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.id, id)).limit(1);
  if (!users[0]) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const user = users[0];

  // Get user's reports
  const reports = await db
    .select()
    .from(rescueReportsTable)
    .where(eq(rescueReportsTable.reporterId, id))
    .orderBy(desc(rescueReportsTable.createdAt));

  res.json({ ...user, reports });
});

// POST /api/users — create or get user by externalId
router.post("/", async (req, res) => {
  const { externalId, name, avatarUrl, city } = req.body;

  if (!name) {
    res.status(400).json({ error: "name is required" });
    return;
  }

  if (externalId) {
    // Check if user exists
    const existing = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.externalId, externalId))
      .limit(1);

    if (existing[0]) {
      res.json(existing[0]);
      return;
    }
  }

  // Create new user
  const [user] = await db
    .insert(usersTable)
    .values({ externalId: externalId || null, name, avatarUrl: avatarUrl || null, city: city || null })
    .returning();

  res.status(201).json(user);
});

// PATCH /api/users/:id
router.patch("/:id", async (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid user id" });
    return;
  }

  const { name, avatarUrl, city } = req.body;
  const [updated] = await db
    .update(usersTable)
    .set({ name, avatarUrl, city })
    .where(eq(usersTable.id, id))
    .returning();

  res.json(updated);
});

export default router;
