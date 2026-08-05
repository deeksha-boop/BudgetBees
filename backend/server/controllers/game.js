import { prisma } from "../config/db.js";
import { applyXp } from "../utils/xpEngine.js";
import { tryUnlockBadge } from "../utils/badgeEngine.js";
import { calculate } from "../utils/simulatorEngine.js";

// ── Survival Simulator ────────────────────────────────────────────────────────

const SURVIVAL_SCENARIOS = [
  {
    id: "medical",
    round: 1,
    event: "You fall ill. Doctor visit costs 3,000 coins.",
    choices: [
      { id: "emergency_fund",  text: "Use emergency fund",     coinsDelta: -3000, xpDelta: 50,  outcome: "Smart move — your emergency fund saved you!" },
      { id: "credit_card",     text: "Put it on credit card",  coinsDelta: -4000, xpDelta: -20, outcome: "Debt incurred — high interest will follow." },
      { id: "skip_treatment",  text: "Skip treatment",         coinsDelta: 0,     xpDelta: -50, outcome: "Risky! Health neglect costs more later." },
    ],
  },
  {
    id: "job_loss",
    round: 2,
    event: "You lose your job. Rent is due in 2 weeks.",
    choices: [
      { id: "savings",         text: "Use 2-month savings",    coinsDelta: -10000, xpDelta: 60,  outcome: "Emergency fund to the rescue — well prepared!" },
      { id: "family_loan",     text: "Borrow from family",     coinsDelta: -10000, xpDelta: 20,  outcome: "Family helped — remember to repay promptly." },
      { id: "sell_assets",     text: "Sell investments early", coinsDelta: -12000, xpDelta: -30, outcome: "Early withdrawal penalties hurt your portfolio." },
    ],
  },
  {
    id: "car_breakdown",
    round: 3,
    event: "Car breaks down. Repair costs 8,000 coins.",
    choices: [
      { id: "fund",            text: "Use sinking fund",       coinsDelta: -8000,  xpDelta: 70,  outcome: "A sinking fund exists for exactly this — great!" },
      { id: "emi",             text: "Take a short-term loan", coinsDelta: -9500,  xpDelta: 0,   outcome: "Loan works, but interest adds up." },
      { id: "public_transit",  text: "Use public transit",     coinsDelta: -500,   xpDelta: 80,  outcome: "Frugal win — saves money and reduces emissions!" },
    ],
  },
];

// POST /api/game/survival/start
export async function survivalStart(req, res, next) {
  try {
    const initialState = { round: 0, coins: 50000, xp: 0 };
    const session = await prisma.gameSession.create({
      data: {
        userId: req.user.id,
        gameType: "survival",
        state: JSON.stringify(initialState),
      }
    });
    res.status(201).json({ sessionId: session.id, scenario: SURVIVAL_SCENARIOS[0], state: initialState });
  } catch (err) {
    next(err);
  }
}

// POST /api/game/survival/choice
export async function survivalChoice(req, res, next) {
  try {
    const { sessionId, choiceId } = req.body;
    if (!sessionId || !choiceId) {
      return res.status(400).json({ error: "sessionId and choiceId are required." });
    }

    const session = await prisma.gameSession.findUnique({ where: { id: sessionId } });
    if (!session || session.userId !== req.user.id || session.status !== "active") {
      return res.status(404).json({ error: "Active session not found." });
    }

    const state = JSON.parse(session.state);
    const choices = JSON.parse(session.choices);

    const scenario = SURVIVAL_SCENARIOS[state.round];
    if (!scenario) return res.status(400).json({ error: "No more rounds." });

    const choice = scenario.choices.find((c) => c.id === choiceId);
    if (!choice) return res.status(400).json({ error: "Invalid choice." });

    // Apply choice
    state.coins += choice.coinsDelta;
    state.xp    += choice.xpDelta;
    choices.push({
      round: state.round,
      choiceId,
      outcome: choice.outcome,
      xpDelta: choice.xpDelta,
      coinsDelta: choice.coinsDelta,
    });
    state.round += 1;

    const nextScenario = SURVIVAL_SCENARIOS[state.round] || null;
    let completed = false;
    let newlyUnlocked = [];
    let result = null;

    if (!nextScenario) {
      // Game over — finalise
      session.status = "completed";
      result = {
        score:       state.xp,
        xpEarned:   state.xp,
        coinsEarned: 0,
        summary:    state.coins >= 40000 ? "Excellent resilience!" : "Keep building that safety net.",
      };
      completed = true;

      // Award XP and check badges
      let progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
      if (!progress) progress = await prisma.progress.create({ data: { userId: req.user.id } });
      
      applyXp(progress, Math.max(0, state.xp), "Survival Simulator completed");
      const crisisUnlock = tryUnlockBadge(progress, "crisis_survivor");
      if (crisisUnlock) newlyUnlocked.push(crisisUnlock);
      
      await prisma.progress.update({
        where: { id: progress.id },
        data: {
          xp: progress.xp,
          level: progress.level,
          xpHistory: progress.xpHistory,
          unlockedBadges: progress.unlockedBadges
        }
      });
    }

    await prisma.gameSession.update({
      where: { id: session.id },
      data: {
        status: session.status,
        state: JSON.stringify(state),
        choices: JSON.stringify(choices),
        result: result ? JSON.stringify(result) : session.result,
      }
    });

    res.json({
      outcome: choice.outcome,
      state: state,
      nextScenario,
      completed,
      result: completed ? result : null,
      newlyUnlocked,
    });
  } catch (err) {
    next(err);
  }
}

// ── Life Decision Game ────────────────────────────────────────────────────────

const LIFE_SCENARIOS = [
  {
    id: "bonus",
    round: 1,
    event: "You receive a 20,000 coin bonus. What do you do?",
    choices: [
      { id: "invest",  text: "Invest in SIP",           coinsDelta: 0,      xpDelta: 100, outcome: "Investing first — the wealth builder mindset!" },
      { id: "spend",   text: "Splurge on lifestyle",    coinsDelta: 0,      xpDelta: -30, outcome: "Lifestyle inflation is the silent wealth killer." },
      { id: "debt",    text: "Pay off pending debt",    coinsDelta: 0,      xpDelta: 80,  outcome: "Clearing debt reduces financial stress significantly." },
    ],
  },
  {
    id: "rent_hike",
    round: 2,
    event: "Your landlord raises rent by 20%. Your budget is tight.",
    choices: [
      { id: "negotiate",  text: "Negotiate with landlord", coinsDelta: 0, xpDelta: 60,  outcome: "Negotiation saved you — a life skill worth practising." },
      { id: "relocate",   text: "Move to a cheaper area",  coinsDelta: 0, xpDelta: 50,  outcome: "Smart trade-off between cost and convenience." },
      { id: "absorb",     text: "Absorb the increase",     coinsDelta: 0, xpDelta: -40, outcome: "Eating into savings without a plan is risky." },
    ],
  },
];

// POST /api/game/life/start
export async function lifeStart(req, res, next) {
  try {
    const initialState = { round: 0, totalXp: 0 };
    const session = await prisma.gameSession.create({
      data: {
        userId: req.user.id,
        gameType: "life",
        state: JSON.stringify(initialState)
      }
    });
    res.status(201).json({ sessionId: session.id, scenario: LIFE_SCENARIOS[0], state: initialState });
  } catch (err) {
    next(err);
  }
}

// POST /api/game/life/choice
export async function lifeChoice(req, res, next) {
  try {
    const { sessionId, choiceId } = req.body;
    if (!sessionId || !choiceId) {
      return res.status(400).json({ error: "sessionId and choiceId are required." });
    }

    const session = await prisma.gameSession.findUnique({ where: { id: sessionId } });
    if (!session || session.userId !== req.user.id || session.status !== "active") {
      return res.status(404).json({ error: "Active session not found." });
    }

    const state = JSON.parse(session.state);
    const choices = JSON.parse(session.choices);

    const scenario = LIFE_SCENARIOS[state.round];
    if (!scenario) return res.status(400).json({ error: "No more rounds." });

    const choice = scenario.choices.find((c) => c.id === choiceId);
    if (!choice) return res.status(400).json({ error: "Invalid choice." });

    state.totalXp += choice.xpDelta;
    choices.push({
      round: state.round,
      choiceId,
      outcome: choice.outcome,
      xpDelta: choice.xpDelta,
      coinsDelta: 0,
    });
    state.round += 1;

    const nextScenario = LIFE_SCENARIOS[state.round] || null;
    let completed = false;
    let result = null;

    if (!nextScenario) {
      session.status = "completed";
      result = {
        score: state.totalXp,
        xpEarned: Math.max(0, state.totalXp),
        coinsEarned: 0,
        summary: state.totalXp >= 100 ? "Outstanding life decisions!" : "Keep learning — every choice teaches something.",
      };
      completed = true;

      let progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
      if (!progress) progress = await prisma.progress.create({ data: { userId: req.user.id } });
      applyXp(progress, Math.max(0, state.totalXp), "Life Decision Game completed");
      
      await prisma.progress.update({
        where: { id: progress.id },
        data: {
          xp: progress.xp,
          level: progress.level,
          xpHistory: progress.xpHistory,
        }
      });
    }

    await prisma.gameSession.update({
      where: { id: session.id },
      data: {
        status: session.status,
        state: JSON.stringify(state),
        choices: JSON.stringify(choices),
        result: result ? JSON.stringify(result) : session.result,
      }
    });

    res.json({ outcome: choice.outcome, state: state, nextScenario, completed, result: completed ? result : null });
  } catch (err) {
    next(err);
  }
}

// ── Investment Simulator ──────────────────────────────────────────────────────

// POST /api/game/invest/calculate
export async function investCalculate(req, res, next) {
  try {
    const { type, ...params } = req.body;
    if (!type) return res.status(400).json({ error: "Investment type is required." });

    const result = calculate({ type, ...params });

    // Award XP for using the simulator
    let progress = await prisma.progress.findUnique({ where: { userId: req.user.id } });
    if (!progress) progress = await prisma.progress.create({ data: { userId: req.user.id } });
    applyXp(progress, 20, `Investment simulator: ${type.toUpperCase()}`);
    const badge = tryUnlockBadge(progress, "first_investment");
    if (type === "sip" || type === "fd") tryUnlockBadge(progress, "mf_explorer");
    
    await prisma.progress.update({
      where: { id: progress.id },
      data: {
        xp: progress.xp,
        level: progress.level,
        xpHistory: progress.xpHistory,
        unlockedBadges: progress.unlockedBadges
      }
    });

    res.json({ result, newlyUnlocked: badge ? [badge] : [] });
  } catch (err) {
    if (err.message.startsWith("Unknown investment type")) {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
}
