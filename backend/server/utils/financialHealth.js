/**
 * Financial Health Score calculator — mirrors the frontend dashboard formula.
 * Score: 0–100. Rewards savings rate and penalises over-spending.
 */
export function calcHealthScore({ salary, totalExpenses }) {
  if (!salary || salary <= 0) return 50;
  const remaining = salary - totalExpenses;
  const savingsRate = Math.max(0, Math.round((remaining / salary) * 100));
  const stress = Math.min(100, Math.max(0, Math.round((totalExpenses / salary) * 100)));
  const score = Math.max(
    0,
    Math.min(100, Math.round(40 + savingsRate * 2 - Math.max(0, stress - 80) * 1.5))
  );
  return { score, savingsRate, stress };
}
