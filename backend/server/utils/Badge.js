
// Canonical badge definitions — single source of truth on the server
export const BADGE_DEFINITIONS = [
  { id: "first_budget",        name: "First Budget",         xp: 50,   minXp: 0,     rarity: "Common" },
  { id: "first_saver",         name: "Budget Rookie",        xp: 80,   minXp: 0,     rarity: "Common" },
  { id: "first_investment",    name: "First Investment",     xp: 100,  minXp: 0,     rarity: "Common" },
  { id: "first_calc_master",   name: "First Calc Master",   xp: 80,   minXp: 0,     rarity: "Common" },
  { id: "smart_saver",         name: "Smart Saver",          xp: 120,  minXp: 200,   rarity: "Common" },
  { id: "budget_master",       name: "Savings Explorer",     xp: 250,  minXp: 500,   rarity: "Rare"   },
  { id: "crisis_survivor",     name: "Crisis Survivor",      xp: 350,  minXp: 1000,  rarity: "Rare"   },
  { id: "impulse_master",      name: "Impulse Master",       xp: 350,  minXp: 1000,  rarity: "Rare"   },
  { id: "consistent_saver",    name: "Consistent Saver",     xp: 400,  minXp: 1500,  rarity: "Rare"   },
  { id: "mf_explorer",         name: "Mutual Fund Explorer", xp: 300,  minXp: 800,   rarity: "Rare"   },
  { id: "calculator_pro",      name: "Calculator Pro",       xp: 350,  minXp: 1200,  rarity: "Rare"   },
  { id: "debt_destroyer",      name: "Debt Fighter",         xp: 400,  minXp: 1500,  rarity: "Rare"   },
  { id: "investment_rookie",   name: "Smart Investor",       xp: 600,  minXp: 2500,  rarity: "Epic"   },
  { id: "diversifier",         name: "Money Strategist",     xp: 800,  minXp: 4000,  rarity: "Epic"   },
  { id: "calculator_wiz",      name: "Finance Master",       xp: 900,  minXp: 5000,  rarity: "Epic"   },
  { id: "wealth_builder",      name: "Wealth Builder",       xp: 1000, minXp: 6000,  rarity: "Epic"   },
  { id: "finance_strategist",  name: "Finance Strategist",   xp: 1100, minXp: 7000,  rarity: "Epic"   },
  { id: "investment_guru",     name: "Investment Guru",      xp: 1500, minXp: 9000,  rarity: "Legendary" },
  { id: "emergency_hero",      name: "Money Guru",           xp: 1500, minXp: 10000, rarity: "Legendary" },
  { id: "hive_legend",         name: "Hive Legend",          xp: 2000, minXp: 12000, rarity: "Legendary" },
  { id: "beecoin_millionaire", name: "BeeCoin Millionaire",  xp: 3000, minXp: 15000, rarity: "Legendary" },
];

export const VALID_BADGE_IDS = new Set(BADGE_DEFINITIONS.map((b) => b.id));

export function getBadgeDef(id) {
  return BADGE_DEFINITIONS.find((b) => b.id === id) || null;
}
