// Frontend-only gamification: XP, levels, badges, achievements.
// Persisted in localStorage, broadcast via custom events.
// Rebalanced with a wider, tiered badge system + rarity.

import { useEffect, useState } from "react";
import { sfx } from "@/lib/sound";
import { toast } from "sonner";

export type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

export type BadgeId =
  // legacy ids — kept for backwards compatibility with existing localStorage
  | "first_saver"
  | "budget_master"
  | "debt_destroyer"
  | "investment_rookie"
  | "diversifier"
  | "calculator_wiz"
  | "emergency_hero"
  // new beginner
  | "first_budget"
  | "first_investment"
  | "first_calc_master"
  | "smart_saver"
  // new intermediate
  | "crisis_survivor"
  | "impulse_master"
  | "consistent_saver"
  | "mf_explorer"
  | "calculator_pro"
  // new advanced
  | "wealth_builder"
  | "finance_strategist"
  | "investment_guru"
  | "hive_legend"
  | "beecoin_millionaire";

export type Badge = {
  id: BadgeId;
  name: string;
  desc: string;
  emoji: string;
  xp: number;
  minXp: number;
  rarity: Rarity;
  criteria: string;
};

export const BADGES: Badge[] = [
  // Beginner — Common
  { id: "first_budget",       name: "First Budget",         desc: "Set your first monthly budget.",      emoji: "📋", xp: 50,   minXp: 0,    rarity: "Common", criteria: "Allocate any expense bucket on the dashboard." },
  { id: "first_saver",        name: "Budget Rookie",        desc: "Made your first money decision.",     emoji: "🐣", xp: 80,   minXp: 0,    rarity: "Common", criteria: "Adjust any budget bucket." },
  { id: "first_investment",   name: "First Investment",     desc: "Placed your first investment.",       emoji: "🌱", xp: 100,  minXp: 0,    rarity: "Common", criteria: "Invest any amount in the simulator." },
  { id: "first_calc_master",  name: "First Calc Master",    desc: "Used a financial calculator.",        emoji: "🧮", xp: 80,   minXp: 0,    rarity: "Common", criteria: "Open and use any calculator." },
  { id: "smart_saver",        name: "Smart Saver",          desc: "Kept spending under 80% of income.",  emoji: "💰", xp: 120,  minXp: 200,  rarity: "Common", criteria: "Allocate ≤80% of income to expenses." },

  // Intermediate — Rare
  { id: "budget_master",      name: "Savings Explorer",     desc: "Built a balanced budget.",            emoji: "📊", xp: 250,  minXp: 500,  rarity: "Rare",   criteria: "Allocate under 100% across all buckets." },
  { id: "crisis_survivor",    name: "Crisis Survivor",      desc: "Survived 3 random crises.",           emoji: "🛡️", xp: 350,  minXp: 1000, rarity: "Rare",   criteria: "Complete 3 crisis scenarios." },
  { id: "impulse_master",     name: "Impulse Master",       desc: "Score >85 in spending challenge.",    emoji: "🎯", xp: 350,  minXp: 1000, rarity: "Rare",   criteria: "Score 85+ in Impulse Spending." },
  { id: "consistent_saver",   name: "Consistent Saver",     desc: "Saved 5 days in a row.",              emoji: "📅", xp: 400,  minXp: 1500, rarity: "Rare",   criteria: "Open the dashboard 5 distinct days." },
  { id: "mf_explorer",        name: "Mutual Fund Explorer", desc: "Invested in a hybrid fund.",          emoji: "🧪", xp: 300,  minXp: 800,  rarity: "Rare",   criteria: "Buy a Mutual Fund (Hybrid) in the simulator." },
  { id: "calculator_pro",     name: "Calculator Pro",       desc: "Used 3+ calculators.",                emoji: "🧠", xp: 350,  minXp: 1200, rarity: "Rare",   criteria: "Try 3 different calculators." },
  { id: "debt_destroyer",     name: "Debt Fighter",         desc: "Modeled a real debt-payoff plan.",    emoji: "💥", xp: 400,  minXp: 1500, rarity: "Rare",   criteria: "Use the debt payoff calculator." },

  // Advanced — Epic
  { id: "investment_rookie",  name: "Smart Investor",       desc: "Built a working portfolio.",          emoji: "📈", xp: 600,  minXp: 2500, rarity: "Epic",   criteria: "Invest in 2+ assets." },
  { id: "diversifier",        name: "Money Strategist",     desc: "Held 3+ asset classes.",              emoji: "🧩", xp: 800,  minXp: 4000, rarity: "Epic",   criteria: "Hold 3+ asset classes simultaneously." },
  { id: "calculator_wiz",     name: "Finance Master",       desc: "Used 5+ calculators.",                emoji: "🎓", xp: 900,  minXp: 5000, rarity: "Epic",   criteria: "Try 5 different calculators." },
  { id: "wealth_builder",     name: "Wealth Builder",       desc: "Grew portfolio above 5,000 coins.",   emoji: "🏗️", xp: 1000, minXp: 6000, rarity: "Epic",   criteria: "Portfolio value ≥ 5,000 coins." },
  { id: "finance_strategist", name: "Finance Strategist",   desc: "Survived 5 crises with savings.",     emoji: "♟️", xp: 1100, minXp: 7000, rarity: "Epic",   criteria: "Pay 5 crises from savings." },

  // Legendary
  { id: "investment_guru",    name: "Investment Guru",      desc: "10,000+ coin portfolio.",             emoji: "🦉", xp: 1500, minXp: 9000,  rarity: "Legendary", criteria: "Portfolio value ≥ 10,000 coins." },
  { id: "emergency_hero",     name: "Money Guru",           desc: "Emergency fund + balanced portfolio.", emoji: "🛡️", xp: 1500, minXp: 10000, rarity: "Legendary", criteria: "Build 6-month emergency fund." },
  { id: "hive_legend",        name: "Hive Legend",          desc: "Reached level 20.",                   emoji: "👑", xp: 2000, minXp: 12000, rarity: "Legendary", criteria: "Reach level 20." },
  { id: "beecoin_millionaire",name: "BeeCoin Millionaire",  desc: "Net worth ≥ 1,000,000 coins.",        emoji: "💎", xp: 3000, minXp: 15000, rarity: "Legendary", criteria: "Total net worth 1,000,000+ coins." },
];

export const RARITY_STYLES: Record<Rarity, { ring: string; chip: string; glow: string }> = {
  Common:    { ring: "ring-1 ring-border",                  chip: "bg-muted text-foreground",                          glow: "" },
  Rare:      { ring: "ring-2 ring-sky-400/60",              chip: "bg-sky-500/15 text-sky-600 dark:text-sky-300",      glow: "shadow-[0_0_20px_-6px_rgba(56,189,248,0.6)]" },
  Epic:      { ring: "ring-2 ring-fuchsia-400/70",          chip: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300", glow: "shadow-[0_0_24px_-6px_rgba(217,70,239,0.7)]" },
  Legendary: { ring: "ring-2 ring-amber-400/80",            chip: "bg-amber-500/20 text-amber-700 dark:text-amber-300", glow: "shadow-[0_0_28px_-4px_rgba(251,191,36,0.85)]" },
};

type State = {
  xp: number;
  badges: BadgeId[];
  calcsTried: string[];
  salaryConvertedOnce: boolean;
};

const KEY = "bb_game_v2";
const DEFAULT: State = { xp: 0, badges: [], calcsTried: [], salaryConvertedOnce: false };

function read(): State {
  if (typeof window === "undefined") return { ...DEFAULT };
  try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; }
  catch { return { ...DEFAULT }; }
}
function write(s: State) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new CustomEvent("bb:game", { detail: s }));
}

export function levelFromXp(xp: number): { level: number; into: number; need: number; pct: number } {
  let level = 1, remaining = xp;
  while (remaining >= level * 250) { remaining -= level * 250; level++; }
  const need = level * 250;
  return { level, into: remaining, need, pct: Math.round((remaining / need) * 100) };
}

export function useGameState() {
  const [s, setS] = useState<State>(DEFAULT);
  useEffect(() => {
    setS(read());
    const h = (e: Event) => setS((e as CustomEvent).detail as State);
    window.addEventListener("bb:game", h as EventListener);
    return () => window.removeEventListener("bb:game", h as EventListener);
  }, []);
  return s;
}

export function awardXp(amount: number, reason?: string) {
  if (amount <= 0) return;
  const s = read();
  const before = levelFromXp(s.xp).level;
  s.xp += amount;
  const after = levelFromXp(s.xp).level;
  write(s);
  sfx.xp();
  toast(`+${amount} XP`, { description: reason });
  if (after > before) {
    sfx.levelUp();
    window.dispatchEvent(new CustomEvent("bb:levelup", { detail: after }));
    if (after >= 20) unlockBadge("hive_legend");
  }
}

export function awardXpOnce(key: string, amount: number, reason?: string) {
  if (typeof window === "undefined") return;
  const flag = `bb_xp_once_${key}`;
  if (localStorage.getItem(flag) === "1") return;
  localStorage.setItem(flag, "1");
  awardXp(amount, reason);
}

export function unlockBadge(id: BadgeId) {
  const s = read();
  if (s.badges.includes(id)) return;
  const b = BADGES.find((x) => x.id === id);
  if (!b) return;
  if (s.xp < b.minXp) return;
  s.badges.push(id);
  s.xp += b.xp;
  write(s);
  sfx.badge();
  toast(`🏅 ${b.rarity} badge: ${b.name}`, { description: `${b.desc} (+${b.xp} XP)` });
  const after = levelFromXp(s.xp).level;
  const before = levelFromXp(s.xp - b.xp).level;
  if (after > before) {
    sfx.levelUp();
    window.dispatchEvent(new CustomEvent("bb:levelup", { detail: after }));
  }
  if (b.rarity === "Epic" || b.rarity === "Legendary") sfx.milestone();
}

/** Generic action counter (e.g. crises survived). Triggers a badge at threshold. */
export function bumpCounter(key: string, threshold: number, badgeId?: BadgeId): number {
  if (typeof window === "undefined") return 0;
  const k = `bb_count_${key}`;
  const n = (parseInt(localStorage.getItem(k) || "0", 10) || 0) + 1;
  localStorage.setItem(k, String(n));
  if (badgeId && n >= threshold) unlockBadge(badgeId);
  return n;
}

export function trackCalculator(name: string) {
  const s = read();
  if (!s.calcsTried.includes(name)) {
    s.calcsTried.push(name);
    write(s);
    awardXp(10, `Tried ${name} calculator`);
    unlockBadge("first_calc_master");
    if (s.calcsTried.length >= 3) unlockBadge("calculator_pro");
    if (s.calcsTried.length >= 5) unlockBadge("calculator_wiz");
  }
}
