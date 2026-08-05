/**
 * Investment Simulator Engine
 * Calculates projected returns for SIP, FD, PPF, and Stocks.
 */

/**
 * SIP (Systematic Investment Plan) — monthly compound
 * FV = P × [((1 + r)^n − 1) / r] × (1 + r)
 */
export function calcSIP({ monthly, ratePercent, years }) {
  const r = ratePercent / 100 / 12;
  const n = years * 12;
  if (r === 0) return { invested: monthly * n, returns: 0, total: monthly * n };
  const fv = monthly * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
  const invested = monthly * n;
  return {
    invested: Math.round(invested),
    returns: Math.round(fv - invested),
    total: Math.round(fv),
  };
}

/**
 * FD (Fixed Deposit) — quarterly compounding (standard Indian bank FD)
 */
export function calcFD({ principal, ratePercent, years }) {
  const r = ratePercent / 100;
  const n = 4; // quarterly
  const amount = principal * Math.pow(1 + r / n, n * years);
  return {
    invested: Math.round(principal),
    returns: Math.round(amount - principal),
    total: Math.round(amount),
  };
}

/**
 * PPF (Public Provident Fund) — annual compounding, fixed 7.1%
 */
export function calcPPF({ annual, years }) {
  const RATE = 0.071;
  let balance = 0;
  for (let y = 0; y < years; y++) {
    balance = (balance + annual) * (1 + RATE);
  }
  const invested = annual * years;
  return {
    invested: Math.round(invested),
    returns: Math.round(balance - invested),
    total: Math.round(balance),
  };
}

/**
 * Stocks — lump-sum, annual compounding with user-supplied rate
 */
export function calcStocks({ principal, ratePercent, years }) {
  const r = ratePercent / 100;
  const total = principal * Math.pow(1 + r, years);
  return {
    invested: Math.round(principal),
    returns: Math.round(total - principal),
    total: Math.round(total),
  };
}

/**
 * Dispatch — routes to the right calculator by type
 */
export function calculate({ type, ...params }) {
  switch (type) {
    case "sip":    return calcSIP(params);
    case "fd":     return calcFD(params);
    case "ppf":    return calcPPF(params);
    case "stocks": return calcStocks(params);
    default:       throw new Error(`Unknown investment type: ${type}`);
  }
}
