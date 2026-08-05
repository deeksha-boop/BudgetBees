import { prisma } from "../config/db.js";
import { BADGE_DEFINITIONS, VALID_BADGE_IDS } from "../utils/Badge.js";
import { tryUnlockBadge } from "../utils/badgeEngine.js";

// GET /api/badges
export async function getBadges(req, res, next) {
  try {
    const progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
    const unlocked = progress ? JSON.parse(progress.unlockedBadges || "[]") : [];

    const badges = BADGE_DEFINITIONS.map((def) => ({
      ...def,
      unlocked: unlocked.includes(def.id),
    }));

    res.json({ badges, totalUnlocked: unlocked.length });
  } catch (err) {
    next(err);
  }
}

// POST /api/badges/unlock
export async function unlockBadge(req, res, next) {
  try {
    const { badgeId } = req.body;

    if (!badgeId || !VALID_BADGE_IDS.has(badgeId)) {
      return res.status(400).json({ error: "Invalid badge ID." });
    }

    let progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
    if (!progress) {
      progress = await prisma.progress.create({ data: { userId: req.user.id } });
    }

    const unlocked = tryUnlockBadge(progress, badgeId);
    const unlockedBadges = JSON.parse(progress.unlockedBadges || "[]");
    if (!unlocked) {
      return res.status(200).json({
        alreadyUnlocked: unlockedBadges.includes(badgeId),
        badgeId,
        message: unlockedBadges.includes(badgeId)
          ? "Badge already unlocked."
          : "XP requirement not met.",
      });
    }

    await prisma.progress.update({
      where: { id: progress.id },
      data: {
        xp: progress.xp,
        level: progress.level,
        unlockedBadges: progress.unlockedBadges,
        xpHistory: progress.xpHistory,
      }
    });

    res.json({ badge: unlocked, xpAwarded: unlocked.xp, progress });
  } catch (err) {
    next(err);
  }
}
