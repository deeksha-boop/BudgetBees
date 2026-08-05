import { BADGE_DEFINITIONS, getBadgeDef } from "./Badge.js";
import { applyXp } from "./xpEngine.js";

export function tryUnlockBadge(progress, badgeId) {
  const unlockedBadges = JSON.parse(progress.unlockedBadges || "[]");
  if (unlockedBadges.includes(badgeId)) return null;

  const def = getBadgeDef(badgeId);
  if (!def) return null;

  if (progress.xp < def.minXp) return null;

  unlockedBadges.push(badgeId);
  progress.unlockedBadges = JSON.stringify(unlockedBadges);
  
  applyXp(progress, def.xp, `Badge unlocked: ${def.name}`);

  return def;
}

export function evaluateAutoBadges(progress, context = {}) {
  const unlocked = [];

  const check = (id) => {
    const result = tryUnlockBadge(progress, id);
    if (result) unlocked.push(result);
  };

  if (context.firstBudget) check("first_budget");
  if (context.firstSaver) check("first_saver");
  if (context.firstInvestment) check("first_investment");
  if (context.smartSaver && progress.xp >= 200) check("smart_saver");
  if (context.budgetMaster && progress.xp >= 500) check("budget_master");
  if (context.mfExplorer && progress.xp >= 800) check("mf_explorer");

  if (progress.level >= 20) check("hive_legend");
  if (progress.xp >= 1000) check("crisis_survivor");

  return unlocked;
}
