import { buildPropertySlug } from "@/lib/propertySeo";

export function formatBudgetCompact(amountInr) {
  const num = Math.round(Number(amountInr) || 0);
  if (num <= 0) return "₹85 Lakh";
  if (num >= 10000000) {
    const cr = num / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2).replace(/0$/, "")} Cr`;
  }
  if (num >= 100000) {
    const l = num / 100000;
    return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(1)} Lakh`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export function getTargetBudgetFromCalculator(calculator, inputs = {}, results = {}) {
  const id = calculator?.id;
  let budgetInr = 0;

  switch (id) {
    case "property-affordability":
      budgetInr = Number(results?.totalBudget) || 0;
      break;
    case "home-loan-emi": {
      const loan = Number(inputs?.loanAmount) || 0;
      budgetInr = loan > 0 ? Math.round(loan / 0.8) : 0;
      break;
    }
    case "rent-vs-buy":
    case "down-payment":
      budgetInr = Number(inputs?.propertyPrice) || 0;
      break;
    case "registration-cost":
      budgetInr = Number(inputs?.agreementValue) || 0;
      break;
    case "property-roi":
      budgetInr = Number(inputs?.purchasePrice) || 0;
      break;
    case "rental-yield":
      budgetInr = Number(inputs?.propertyValue) || 0;
      break;
    case "property-appreciation":
      budgetInr = Number(inputs?.currentValue) || 0;
      break;
    case "price-per-sqft":
      budgetInr = Number(inputs?.totalPrice) || 0;
      break;
    case "construction-cost":
      budgetInr = Number(results?.totalCost) || 0;
      break;
    case "area-conversion": {
      const rawSqft = Number(String(results?.sqft || "").replace(/,/g, "")) || 1500;
      const estimated = Math.round(rawSqft * 6500);
      budgetInr = Math.min(45000000, Math.max(5500000, estimated));
      break;
    }
    case "brokerage":
      budgetInr =
        inputs?.dealType === "sale"
          ? Number(inputs?.dealValue) || 8000000
          : Math.max(5500000, Math.round((Number(inputs?.dealValue) || 30000) * 300));
      break;
    default:
      budgetInr = 8500000;
  }

  if (!budgetInr || Number.isNaN(budgetInr) || budgetInr <= 0) {
    budgetInr = 8500000;
  }

  return {
    budgetInr: Math.round(budgetInr),
    budgetLabel: formatBudgetCompact(budgetInr),
  };
}

export function parsePropertyMinPriceInr(property = {}) {
  const label = String(property?.price_label || "").replace(/,/g, "").trim();
  if (label && !/on\s*request|contact|call/i.test(label)) {
    const numMatch = label.match(/(\d+(?:\.\d+)?)/);
    if (numMatch) {
      const num = Number(numMatch[1]);
      if (num > 0) {
        const afterFirst = label.slice(numMatch.index + numMatch[0].length);
        const unitMatch =
          afterFirst.match(/^\s*(cr(?:ore)?s?|l(?:ac|acs|akh|akhs)?)\b/i) ||
          label.match(/\b(cr(?:ore)?s?|l(?:ac|acs|akh|akhs)?)\b/i);
        if (unitMatch) {
          return /^cr/i.test(unitMatch[1]) ? Math.round(num * 10000000) : Math.round(num * 100000);
        }
        if (num >= 100000) return Math.round(num);
      }
    }
  }

  const sp = Number(property?.starting_price);
  if (sp && !Number.isNaN(sp) && sp > 0) {
    if (sp < 50) return Math.round(sp * 10000000);
    if (sp < 1000) return Math.round(sp * 100000);
    return Math.round(sp);
  }
  return 0;
}

export function getMatchingFlatsForBudget(properties = [], targetBudgetInr = 8500000, limit = 3) {
  const target = Math.max(100000, Number(targetBudgetInr) || 8500000);
  const low = target * 0.8;
  const high = target * 1.25;

  const seenSlugs = new Set();
  const candidates = [];

  for (const p of Array.isArray(properties) ? properties : []) {
    if (!p || (p.status && p.status !== "published")) continue;
    const slug = buildPropertySlug(p);
    if (!slug || seenSlugs.has(slug)) continue;
    seenSlugs.add(slug);

    const priceInr = parsePropertyMinPriceInr(p);
    if (!priceInr) continue;
    const inWindow = priceInr >= low && priceInr <= high;
    const diff = Math.abs(priceInr - target);
    candidates.push({ property: { ...p, slug }, priceInr, inWindow, diff });
  }

  const inRange = candidates.filter((c) => c.inWindow).sort((a, b) => a.diff - b.diff);
  const outOfRange = candidates.filter((c) => !c.inWindow).sort((a, b) => a.diff - b.diff);

  return [...inRange, ...outOfRange].slice(0, limit).map((c) => ({
    ...c.property,
    _matchedPriceInr: c.priceInr,
    _inTargetBand: c.inWindow,
  }));
}
