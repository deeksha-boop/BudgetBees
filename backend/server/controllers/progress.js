import { validationResult } from "express-validator";
import { prisma } from "../config/db.js";
import { applyXp, levelFromXp } from "../utils/xpEngine.js";
import { evaluateAutoBadges } from "../utils/badgeEngine.js";
import { calcHealthScore } from "../utils/financialHealth.js";

// GET /api/progress
export async function getProgress(req, res, next) {
  try {
    let progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
    if (!progress) {
      progress = await prisma.progress.create({ data: { userId: req.user.id } });
    }
    const levelInfo = levelFromXp(progress.xp);
    res.json({ progress, levelInfo });
  } catch (err) {
    next(err);
  }
}

// PUT /api/progress
export async function updateProgress(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }

    const {
      xpDelta,
      coinsDelta,
      reason,
      salary,
      totalExpenses,
      calcName,
      badgeContext,
      snapshot,
    } = req.body;

    let progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
    if (!progress) {
      progress = await prisma.progress.create({ data: { userId: req.user.id } });
    }

    let leveledUp = false;

    if (xpDelta && Number.isFinite(xpDelta)) {
      const result = applyXp(progress, xpDelta, reason || "");
      leveledUp = result.leveledUp;
    }

    if (coinsDelta && Number.isFinite(coinsDelta)) {
      progress.coins = Math.max(0, progress.coins + coinsDelta);
    }

    if (calcName) {
      const calcsTried = JSON.parse(progress.calcsTried || "[]");
      if (!calcsTried.includes(calcName)) {
        calcsTried.push(calcName);
        progress.calcsTried = JSON.stringify(calcsTried);
      }
    }

    if (salary !== undefined && totalExpenses !== undefined) {
      const health = calcHealthScore({ salary, totalExpenses });
      progress.financialHealthScore = health.score;
      progress.savingsRate = health.savingsRate;
    }

    if (snapshot) {
      const monthlySnapshots = JSON.parse(progress.monthlySnapshots || "[]");
      monthlySnapshots.push(snapshot);
      if (monthlySnapshots.length > 12) {
        monthlySnapshots.splice(0, monthlySnapshots.length - 12);
      }
      progress.monthlySnapshots = JSON.stringify(monthlySnapshots);
    }

    const newlyUnlocked = evaluateAutoBadges(progress, badgeContext || {});

    // Save
    progress = await prisma.progress.update({
      where: { id: progress.id },
      data: {
        xp: progress.xp,
        coins: progress.coins,
        level: progress.level,
        financialHealthScore: progress.financialHealthScore,
        savingsRate: progress.savingsRate,
        unlockedBadges: progress.unlockedBadges,
        calcsTried: progress.calcsTried,
        xpHistory: progress.xpHistory,
        monthlySnapshots: progress.monthlySnapshots,
      }
    });

    const levelInfo = levelFromXp(progress.xp);
    res.json({ progress, levelInfo, leveledUp, newlyUnlocked });
  } catch (err) {
    next(err);
  }
}
