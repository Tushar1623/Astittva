/**
 * Client-Side Branded PDF Generator & Calculator Budget -> Property Matcher
 * Generates valid binary %PDF-1.4 files zero-dependency without external network dependencies.
 */

import {
  buildPropertySlug,
  formatBhkSummary,
  formatPropertyAreaDisplay,
  formatPropertyLocationDisplay,
  formatPropertyPriceDisplay,
  formatPropertyTitleName,
} from "@/lib/propertySeo";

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
      // Loan is typically 80% LTV -> implied total property price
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

function pdfAscii(text) {
  return String(text == null ? "" : text)
    .replace(/₹/g, "Rs. ")
    .replace(/[–—]/g, "-")
    .replace(/[•·]/g, "*")
    .replace(/×/g, "x")
    .replace(/→/g, "->")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pdfEscapeString(text) {
  return pdfAscii(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapLines(text, maxChars = 76) {
  const clean = pdfAscii(text);
  if (!clean) return [""];
  const words = clean.split(" ");
  const out = [];
  let line = "";
  for (const w of words) {
    if (!line) {
      line = w;
    } else if (line.length + 1 + w.length <= maxChars) {
      line += " " + w;
    } else {
      out.push(line);
      line = w;
    }
  }
  if (line) out.push(line);
  return out;
}

export function buildCalculationSummaryLines({
  calculator,
  inputs = {},
  results = {},
  targetBudgetLabel,
  matchedFlats = [],
  formatCurrency,
}) {
  const fmtVal = (field, raw) => {
    if (field.type === "currency") return formatCurrency(raw);
    if (field.type === "percent") return `${raw}%`;
    if (field.type === "select") {
      const opt = (field.options || []).find((o) => String(o.value) === String(raw));
      return opt ? opt.label : String(raw);
    }
    return String(raw ?? "");
  };

  const inputRows = (calculator?.fields || []).map((f) => ({
    label: f.label,
    value: fmtVal(f, inputs[f.key]),
  }));

  const resultRows = [];
  const addRes = (label, val) => {
    if (val !== undefined && val !== null && val !== "") {
      resultRows.push({ label, value: String(val) });
    }
  };

  switch (calculator?.id) {
    case "home-loan-emi":
      addRes("Monthly Home Loan EMI", `${formatCurrency(results.monthlyEmi)} / month`);
      addRes("Principal Amount", formatCurrency(results.principalAmount));
      addRes("Total Interest Payable", formatCurrency(results.totalInterest));
      addRes("Total Repayment", formatCurrency(results.totalPayment));
      addRes("Implied Home Budget (80% LTV)", targetBudgetLabel);
      break;
    case "property-affordability":
      addRes("Maximum Property Budget", formatCurrency(results.totalBudget));
      addRes("Max Home Loan Capacity", formatCurrency(results.maxLoanCapacity));
      addRes("Down Payment Cash", formatCurrency(results.downPaymentSavings));
      addRes("Max Allowable Monthly EMI (50% FOIR)", `${formatCurrency(results.maxMonthlyEmi)} / mo`);
      break;
    case "rent-vs-buy":
      addRes("Financial Verdict", results.verdict);
      addRes("Net Wealth Difference", formatCurrency(results.netDifference));
      addRes("Future Property Value", formatCurrency(results.futurePropertyValue));
      addRes("Total Rent Paid", formatCurrency(results.totalRentPaid));
      break;
    case "down-payment":
      addRes("Total Upfront Cash Required", formatCurrency(results.totalUpfront));
      addRes("Down Payment Amount", formatCurrency(results.downPaymentAmount));
      addRes("Stamp Duty & Govt Registration", formatCurrency(results.stampDuty));
      addRes("Home Loan Amount", formatCurrency(results.loanAmount));
      break;
    case "registration-cost":
      addRes("Total Registration & Stamp Duty", formatCurrency(results.totalCost));
      addRes("Stamp Duty", formatCurrency(results.stampDuty));
      addRes("Registration Fee (1% SRO)", formatCurrency(results.registrationFee));
      addRes("Effective Rate", `${results.effectiveRate}%`);
      break;
    case "property-roi":
      addRes("Total ROI", `${results.totalRoiPct}% (${results.cagr}% Annual CAGR)`);
      addRes("Total Net Profit", formatCurrency(results.netProfit));
      addRes("Capital Gains", formatCurrency(results.capitalGains));
      addRes("Rental Income Collected", formatCurrency(results.totalRentCollected));
      break;
    case "rental-yield":
      addRes("Net Rental Yield", `${results.netYield}% (Gross: ${results.grossYield}%)`);
      addRes("Net Annual Rental Income", formatCurrency(results.netAnnualIncome));
      addRes("Monthly Net Cashflow", formatCurrency(results.monthlyNetCashflow));
      break;
    case "property-appreciation":
      addRes("Estimated Future Value", formatCurrency(results.futureValue));
      addRes("Total Value Growth", formatCurrency(results.totalGrowth));
      addRes("Wealth Multiplier", results.multiplier);
      break;
    case "area-conversion":
      addRes("Square Feet (Sq. Ft.)", results.sqft);
      addRes("Square Meters (Sq. M.)", results.sqm);
      addRes("Kottah / Katha (Bengal)", results.kottah);
      addRes("Bigha (Bengal)", results.bigha);
      addRes("Acres", results.acre);
      break;
    case "price-per-sqft":
      addRes("Super Built-up Rate", `Rs. ${Number(results.ratePerSbu || 0).toLocaleString("en-IN")} / sq.ft.`);
      addRes("Carpet Area True Rate", `Rs. ${Number(results.ratePerCarpet || 0).toLocaleString("en-IN")} / sq.ft.`);
      addRes("Developer Loading Factor", `${results.loadingFactor}%`);
      break;
    case "construction-cost":
      addRes("Total Construction Budget", formatCurrency(results.totalCost));
      addRes("Total Slab Area", `${Number(results.totalSlabArea || 0).toLocaleString("en-IN")} sq.ft.`);
      addRes("Structure & Civil (55%)", formatCurrency(results.civilCost));
      addRes("Finishing (30%) & MEP (15%)", `${formatCurrency(results.finishingCost)} / ${formatCurrency(results.mepCost)}`);
      break;
    case "brokerage":
      addRes("Total Brokerage Payable (incl. 18% GST)", formatCurrency(results.totalPayable));
      addRes("Base Professional Fee", formatCurrency(results.baseCommission));
      addRes("Statutory 18% GST", formatCurrency(results.gstAmount));
      break;
    default:
      addRes("Estimated Target Budget", targetBudgetLabel);
  }

  const flatRows = (matchedFlats || []).map((p, idx) => ({
    index: idx + 1,
    name: formatPropertyTitleName(p.project_name),
    location: formatPropertyLocationDisplay(p),
    price: formatPropertyPriceDisplay(p),
    bhk: formatBhkSummary(p.bedrooms),
    area: p.area_sqft ? formatPropertyAreaDisplay(p.area_sqft) : "",
    url: `https://astittva.in/properties/${buildPropertySlug(p)}`,
  }));

  return { inputRows, resultRows, flatRows };
}

/**
 * Generate a branded binary %PDF-1.4 Blob containing exact inputs, calculated breakdown,
 * timestamp, and 3 matched Kolkata projects.
 */
export function generateCalculationPdfBlob({
  calculatorName,
  targetBudgetLabel,
  inputRows = [],
  resultRows = [],
  flatRows = [],
}) {
  const cmds = [];
  const pushText = (x, y, text, font = "F1", size = 10, rgb = "0.13 0.11 0.08") => {
    cmds.push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x} ${y} Tm (${pdfEscapeString(text)}) Tj ET`);
  };
  const pushRect = (x, y, w, h, fillRgb) => {
    cmds.push(`${fillRgb} rg ${x} ${y} ${w} ${h} re f`);
  };
  const pushLine = (x1, y1, x2, y2, strokeRgb = "0.85 0.76 0.75") => {
    cmds.push(`0.75 w ${strokeRgb} RG ${x1} ${y1} m ${x2} ${y2} l S`);
  };

  // Top dark burgundy brand header bar
  pushRect(0, 762, 595, 80, "0.29 0.06 0.07");
  pushText(40, 806, "ASTITTVA MARKETING", "F2", 16, "1 0.97 0.96");
  pushText(40, 786, "Kolkata Luxury Real Estate Advisory | WBRERA/A/NOR/2026/001132", "F1", 9, "0.90 0.78 0.56");
  const stamp = new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
  pushText(40, 771, `Generated: ${stamp}`, "F1", 8.5, "0.95 0.90 0.88");

  let y = 736;
  pushText(40, y, `${calculatorName} - Breakdown Report`, "F2", 14, "0.29 0.06 0.07");
  y -= 18;
  pushText(40, y, `Target Property Budget Reference: ${targetBudgetLabel}`, "F2", 10.5, "0.54 0.31 0.11");
  y -= 14;
  pushLine(40, y, 555, y);
  y -= 22;

  // Section 1: User Inputs
  pushRect(40, y - 4, 515, 18, "0.99 0.95 0.91");
  pushText(46, y + 1, "1. YOUR INPUT PARAMETERS", "F2", 10, "0.29 0.06 0.07");
  y -= 20;
  for (const row of inputRows.slice(0, 8)) {
    const lines = wrapLines(`${row.label}: ${row.value}`, 82);
    for (const l of lines) {
      if (y < 90) break;
      pushText(46, y, l, "F1", 9.5);
      y -= 14;
    }
  }

  y -= 8;
  if (y > 140) {
    // Section 2: Calculated Breakdown
    pushRect(40, y - 4, 515, 18, "0.99 0.95 0.91");
    pushText(46, y + 1, "2. CALCULATED FINANCIAL BREAKDOWN", "F2", 10, "0.29 0.06 0.07");
    y -= 20;
    for (const row of resultRows.slice(0, 8)) {
      const lines = wrapLines(`${row.label}: ${row.value}`, 80);
      for (const l of lines) {
        if (y < 90) break;
        pushText(46, y, l, "F2", 9.5, "0.13 0.11 0.08");
        y -= 14;
      }
    }
  }

  y -= 10;
  if (y > 130 && flatRows.length > 0) {
    // Section 3: 3 Verified Matching Kolkata Flats
    pushRect(40, y - 4, 515, 18, "0.99 0.95 0.91");
    pushText(46, y + 1, "3. VERIFIED KOLKATA FLATS MATCHING YOUR BUDGET", "F2", 10, "0.29 0.06 0.07");
    y -= 20;
    for (const flat of flatRows.slice(0, 3)) {
      if (y < 76) break;
      const head = `${flat.index}. ${flat.name} (${flat.location}) - ${flat.price}${flat.bhk ? ` | ${flat.bhk}` : ""}`;
      for (const l of wrapLines(head, 82)) {
        if (y < 64) break;
        pushText(46, y, l, "F2", 9.5, "0.29 0.06 0.07");
        y -= 13;
      }
      if (y >= 54) {
        pushText(58, y, flat.url, "F1", 8.5, "0.54 0.31 0.11");
        y -= 15;
      }
    }
  }

  // Footer
  pushLine(40, 48, 555, 48);
  pushText(
    40,
    34,
    "Astittva Marketing | +91 92303 74700 | admin@astittva.in | https://astittva.in",
    "F2",
    8.5,
    "0.29 0.06 0.07"
  );
  pushText(
    40,
    22,
    "Note: Estimates for planning guidance only. Confirm final eligibility, stamp duty & pricing with an advisor.",
    "F1",
    8,
    "0.33 0.26 0.25"
  );

  const streamContent = cmds.join("\n");
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return new Blob([pdf], { type: "application/pdf" });
}

export function downloadCalculationPdf(params) {
  const blob = generateCalculationPdfBlob(params);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `astittva-${params.calculatorSlug || "calculation"}-report.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return blob;
}
