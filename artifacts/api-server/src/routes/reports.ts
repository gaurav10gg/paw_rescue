import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { rescueReportsTable, usersTable, reportInteractionsTable } from "@workspace/db/schema";
import { eq, and, desc, sql } from "drizzle-orm";

const router: IRouter = Router();

// Haversine distance in km
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Badge calculation helper
async function recalculateBadges(userId: number) {
  const user = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user[0]) return;

  const u = user[0];
  const badges: string[] = [];

  if (u.reportsFiled >= 1) badges.push("first_rescuer");
  if (u.reportsFiled >= 10) badges.push("street_guardian");
  if (u.reportsFiled >= 50) badges.push("hero");
  if (u.rescuesMarked >= 10) badges.push("community_champion");

  // Check if early supporter (joined in first month: before May 2026)
  const joinDate = new Date(u.createdAt);
  const cutoff = new Date("2026-05-01");
  if (joinDate < cutoff) badges.push("early_supporter");

  await db.update(usersTable).set({ badges }).where(eq(usersTable.id, userId));
}

// GET /api/reports?lat=&lng=&radius=10&animal_type=&page=1
router.get("/", async (req, res) => {
  const lat = parseFloat(req.query.lat as string);
  const lng = parseFloat(req.query.lng as string);
  const radius = parseFloat((req.query.radius as string) || "10");
  const animalType = req.query.animal_type as string | undefined;
  const page = parseInt((req.query.page as string) || "1");
  const limit = 20;

  let reports = await db
    .select()
    .from(rescueReportsTable)
    .orderBy(desc(rescueReportsTable.createdAt));

  // Filter by animal type
  if (animalType && animalType !== "All") {
    reports = reports.filter((r) => r.animalType === animalType);
  }

  // Filter by radius if lat/lng provided
  if (!isNaN(lat) && !isNaN(lng)) {
    reports = reports.filter((r) => haversineKm(lat, lng, r.lat, r.lng) <= radius);
  }

  // Pagination
  const total = reports.length;
  const paginated = reports.slice((page - 1) * limit, page * limit);

  // Enrich with user info and interaction counts
  const enriched = await Promise.all(
    paginated.map(async (report) => {
      let reporter = null;
      if (report.reporterId) {
        const users = await db
          .select()
          .from(usersTable)
          .where(eq(usersTable.id, report.reporterId))
          .limit(1);
        reporter = users[0] || null;
      }

      const likeCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(reportInteractionsTable)
        .where(
          and(
            eq(reportInteractionsTable.reportId, report.id),
            eq(reportInteractionsTable.type, "LIKE")
          )
        );

      const commentCount = await db
        .select({ count: sql<number>`count(*)` })
        .from(reportInteractionsTable)
        .where(
          and(
            eq(reportInteractionsTable.reportId, report.id),
            eq(reportInteractionsTable.type, "COMMENT")
          )
        );

      return {
        ...report,
        reporter: reporter
          ? { id: reporter.id, name: reporter.name, avatarUrl: reporter.avatarUrl }
          : null,
        likeCount: Number(likeCount[0]?.count ?? 0),
        commentCount: Number(commentCount[0]?.count ?? 0),
      };
    })
  );

  res.json({ reports: enriched, total, page, pages: Math.ceil(total / limit) });
});

// POST /api/reports
router.post("/", async (req, res) => {
  const { reporterId, lat, lng, addressText, animalType, description, urgency, photoUrls, isVolunteer } = req.body;

  if (!lat || !lng || !animalType || !description) {
    res.status(400).json({ error: "lat, lng, animalType, description are required" });
    return;
  }

  const [report] = await db
    .insert(rescueReportsTable)
    .values({
      reporterId: reporterId || null,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      addressText: addressText || null,
      animalType,
      description,
      urgency: urgency || "MODERATE",
      photoUrls: photoUrls || [],
      status: "OPEN",
      isVolunteer: isVolunteer ? 1 : 0,
    })
    .returning();

  // Update user stats and badges
  if (reporterId) {
    await db
      .update(usersTable)
      .set({
        reportsFiled: sql`${usersTable.reportsFiled} + 1`,
        volunteerPoints: sql`${usersTable.volunteerPoints} + 10`,
      })
      .where(eq(usersTable.id, reporterId));
    await recalculateBadges(reporterId);
  }

  res.status(201).json(report);
});

// PATCH /api/reports/:id/rescue
router.patch("/:id/rescue", async (req, res) => {
  const id = parseInt(req.params.id);
  const { userId } = req.body;

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid report id" });
    return;
  }

  const existing = await db
    .select()
    .from(rescueReportsTable)
    .where(eq(rescueReportsTable.id, id))
    .limit(1);

  if (!existing[0]) {
    res.status(404).json({ error: "Report not found" });
    return;
  }

  const [updated] = await db
    .update(rescueReportsTable)
    .set({
      status: "RESCUED",
      rescuedByUserId: userId || null,
      rescuedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(eq(rescueReportsTable.id, id))
    .returning();

  // Log interaction and update user stats
  if (userId) {
    await db.insert(reportInteractionsTable).values({
      reportId: id,
      userId,
      type: "RESCUE_MARK",
    });

    await db
      .update(usersTable)
      .set({
        rescuesMarked: sql`${usersTable.rescuesMarked} + 1`,
        volunteerPoints: sql`${usersTable.volunteerPoints} + 20`,
      })
      .where(eq(usersTable.id, userId));

    await recalculateBadges(userId);
  }

  res.json(updated);
});

// POST /api/reports/:id/like
router.post("/:id/like", async (req, res) => {
  const id = parseInt(req.params.id);
  const { userId } = req.body;

  if (isNaN(id) || !userId) {
    res.status(400).json({ error: "Invalid report id or userId" });
    return;
  }

  // Check if already liked
  const existing = await db
    .select()
    .from(reportInteractionsTable)
    .where(
      and(
        eq(reportInteractionsTable.reportId, id),
        eq(reportInteractionsTable.userId, userId),
        eq(reportInteractionsTable.type, "LIKE")
      )
    )
    .limit(1);

  if (existing[0]) {
    // Unlike
    await db
      .delete(reportInteractionsTable)
      .where(eq(reportInteractionsTable.id, existing[0].id));
    res.json({ liked: false });
  } else {
    // Like
    await db.insert(reportInteractionsTable).values({
      reportId: id,
      userId,
      type: "LIKE",
    });
    res.json({ liked: true });
  }
});

// GET /api/reports/:id/comments
router.get("/:id/comments", async (req, res) => {
  const id = parseInt(req.params.id);
  const comments = await db
    .select()
    .from(reportInteractionsTable)
    .where(
      and(
        eq(reportInteractionsTable.reportId, id),
        eq(reportInteractionsTable.type, "COMMENT")
      )
    )
    .orderBy(reportInteractionsTable.createdAt);
  res.json(comments);
});

// POST /api/reports/:id/comment
router.post("/:id/comment", async (req, res) => {
  const id = parseInt(req.params.id);
  const { userId, content } = req.body;

  if (!userId || !content) {
    res.status(400).json({ error: "userId and content required" });
    return;
  }

  const [comment] = await db
    .insert(reportInteractionsTable)
    .values({ reportId: id, userId, type: "COMMENT", content })
    .returning();

  res.status(201).json(comment);
});

export default router;
