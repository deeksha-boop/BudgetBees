/**
 * XP Engine — mirrors the frontend levelFromXp logic so both sides agree.
 */

export function levelFromXp(xp) {
  let level = 1;
  let remaining = xp;
  while (remaining >= level * 250) {
    remaining -= level * 250;
    level++;
  }
  const need = level * 250;
  return {
    level,
    into: remaining,
    need,
    pct: Math.round((remaining / need) * 100),
  };
}

export function applyXp(progress, amount, reason = "") {
  const before = levelFromXp(progress.xp).level;
  progress.xp = Math.max(0, progress.xp + amount);
  
  const xpHistory = JSON.parse(progress.xpHistory || "[]");
  xpHistory.push({ amount, reason, earnedAt: new Date().toISOString() });
  progress.xpHistory = JSON.stringify(xpHistory);

  const after = levelFromXp(progress.xp).level;
  progress.level = after;

  const leveledUp = after > before;
  return { newXp: progress.xp, newLevel: after, leveledUp };
}
