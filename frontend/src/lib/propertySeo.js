/**
 * Shared Property SEO, Deterministic Slug & Display Formatting Helpers (Read-Only)
 * Consumed by React components and Node build scripts (prerender_routes.js / generate_sitemap.js).
 */

const ACRONYMS = new Set([
  "PS",
  "BHK",
  "EM",
  "BT",
  "RERA",
  "WBRERA",
  "HIRA",
  "IT",
  "NKDA",
  "HIDCO",
  "SEZ",
  "VIP",
  "SKDJ",
  "DTC",
  "II",
  "III",
  "IV",
]);

function cleanSpaces(val) {
  if (val == null) return "";
  return String(val).replace(/\s+/g, " ").trim();
}

export function isObjectIdHex(val) {
  return /^[a-f0-9]{24}$/i.test(cleanSpaces(val));
}

export function isCleanPropertySlug(val) {
  const s = cleanSpaces(val);
  return Boolean(s) && !isObjectIdHex(s) && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
}

function toKebabCase(str) {
  return cleanSpaces(str)
    .toLowerCase()
    .replace(/['’]/g, "-")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function normalizeLocalityToken(token) {
  const s = cleanSpaces(token);
  if (!s) return "";
  const lower = s.toLowerCase();
  if (/^other$/i.test(lower)) return "";
  if (/^new\s*town$/i.test(lower) || /^newtown$/i.test(lower)) return "New Town";
  if (/^salt\s*lake$/i.test(lower) || /^saltlake$/i.test(lower)) return "Salt Lake";
  if (/^sec(?:tor)?\s*v$/i.test(lower) || /^sec(?:tor)?\s*5$/i.test(lower)) return "Sector V";
  if (/^lake\s*town$/i.test(lower) || /^laketown$/i.test(lower)) return "Lake Town";
  if (/^em\s*bypass$/i.test(lower)) return "EM Bypass";
  if (/^bt\s*road$/i.test(lower)) return "BT Road";
  if (/^new\s*alipore$/i.test(lower)) return "New Alipore";
  if (/^rajarhat$/i.test(lower)) return "Rajarhat";
  if (/^action\s*area\s*(i|1)$/i.test(lower)) return "Action Area I";
  if (/^action\s*area\s*(ii|2|iid)$/i.test(lower)) return "Action Area II";
  if (/^action\s*area\s*(iii|3)$/i.test(lower)) return "Action Area III";
  return s
    .replace(/\bNewtown\b/gi, "New Town")
    .replace(/\bSaltlake\b/gi, "Salt Lake")
    .replace(/\bLaketown\b/gi, "Lake Town")
    .replace(/\bOff Em Bypass\b/gi, "Off EM Bypass")
    .replace(/\bEm Bypass\b/gi, "EM Bypass")
    .replace(/\bSec\s*V\b/gi, "Sector V")
    .replace(/\bAction Area\s*1\b/gi, "Action Area I")
    .replace(/\bAction Area\s*(?:2|IID)\b/gi, "Action Area II")
    .replace(/\bAction Area\s*3\b/gi, "Action Area III")
    .replace(/\s*,\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCleanAreaForSlug(property = {}) {
  const raw = cleanSpaces(property.location || property.locality || property.city || "kolkata");
  const normalized = normalizeLocalityToken(raw);
  return normalized || "kolkata";
}

export function buildPropertySlug(property = {}, usedSlugs = null) {
  let base = "";
  const existing = cleanSpaces(property.slug);
  if (isCleanPropertySlug(existing)) {
    base = existing.toLowerCase();
  } else {
    const projectSlug = toKebabCase(property.project_name || property.title || "property");
    const locSlug = toKebabCase(getCleanAreaForSlug(property));
    const parts = [projectSlug];
    if (locSlug && !projectSlug.endsWith(`-${locSlug}`) && projectSlug !== locSlug) {
      parts.push(locSlug);
    }
    base = parts.filter(Boolean).join("-").replace(/-{2,}/g, "-").replace(/^-+|-+$/g, "");
    if (!base) base = "property";
    if (!base.endsWith("-kolkata") && base !== "kolkata") {
      base = `${base}-kolkata`;
    }
  }

  if (!usedSlugs) return base;
  if (!usedSlugs.has(base)) {
    usedSlugs.add(base);
    return base;
  }

  const rawId = cleanSpaces(property.id || property._id);
  const shortHex = rawId ? rawId.slice(-6).toLowerCase() : "";
  if (shortHex) {
    const withHex = `${base}-${shortHex}`;
    if (!usedSlugs.has(withHex)) {
      usedSlugs.add(withHex);
      return withHex;
    }
  }
  let n = 2;
  while (usedSlugs.has(`${base}-${n}`)) n += 1;
  const unique = `${base}-${n}`;
  usedSlugs.add(unique);
  return unique;
}

export function assignDeterministicPropertySlugs(properties = []) {
  if (!Array.isArray(properties)) return [];
  const indexed = properties.map((p, idx) => ({
    p,
    idx,
    sortKey: cleanSpaces(p?.id || p?._id || p?.project_name || String(idx)),
  }));
  const ordered = [...indexed].sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  const usedSlugs = new Set();
  const resolvedByIdx = new Array(properties.length);

  for (const entry of ordered) {
    const slug = buildPropertySlug(entry.p || {}, usedSlugs);
    resolvedByIdx[entry.idx] = { ...entry.p, slug };
  }
  return resolvedByIdx;
}

export function formatPropertyTitleName(rawName) {
  const clean = cleanSpaces(rawName);
  if (!clean) return "Kolkata Property";
  const hasLower = /[a-z]/.test(clean);
  const hasUpper = /[A-Z]/.test(clean);
  // Preserve intentional mixed case (e.g., "PS Sansara", "SKDJ Nirdhara", "Marina's Edge")
  if (hasLower && hasUpper) {
    return clean;
  }
  return clean
    .split(" ")
    .map((word) => {
      if (!word) return "";
      const stripped = word.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
      if (ACRONYMS.has(stripped)) {
        return word.toUpperCase();
      }
      if (/^\d+[A-Za-z]?$/.test(word)) {
        return word.toUpperCase();
      }
      return word.toLowerCase().replace(/^([a-z])/, (_, c) => c.toUpperCase());
    })
    .join(" ");
}

export function formatCleanAreaName(property = {}) {
  const raw = cleanSpaces(property.location || property.locality || property.city || "Kolkata");
  const lower = raw.toLowerCase();
  if (!lower || lower === "other") return "Kolkata";
  if (/new\s*town\s*action\s*area\s*[-–]?\s*(iid|ii|2)\b/i.test(raw)) return "Action Area II";
  if (/action\s*area\s*(iii|3)\b/i.test(raw)) return "Action Area III";
  if (/action\s*area\s*(ii|2|iid)\b/i.test(raw)) return "Action Area II";
  if (/action\s*area\s*(i|1)\b/i.test(raw)) return "Action Area I";
  if (/new\s*town|newtown/i.test(raw) && /rajarhat/i.test(raw)) return "New Town";
  if (/new\s*town|newtown/i.test(raw)) return "New Town";
  if (/sec(?:tor)?\s*(v|5)\b/i.test(raw)) return "Sector V";
  if (/salt\s*lake|saltlake/i.test(raw)) return "Salt Lake";
  if (/rajarhat/i.test(raw)) return "Rajarhat";
  if (/em\s*bypass|\bruby\b/i.test(raw)) return "EM Bypass";
  if (/\bjoka\b/i.test(raw)) return "Joka";
  if (/bt\s*road|bonhooghly/i.test(raw)) return "BT Road";
  if (/lake\s*town|laketown/i.test(raw)) return "Lake Town";
  if (/new\s*alipore/i.test(raw)) return "New Alipore";
  if (/rashbehari/i.test(raw)) return "Rashbehari";
  if (/diamond\s*harbour/i.test(raw)) return "Diamond Harbour Rd";
  if (/kankurgachi/i.test(raw)) return "Kankurgachi";
  if (/howrah/i.test(raw)) return "Howrah";
  return normalizeLocalityToken(raw.split(",")[0]) || "Kolkata";
}

export function formatBhkSummary(rawBedrooms) {
  const s = cleanSpaces(rawBedrooms);
  if (!s) return "";
  const matches = [...s.matchAll(/(\d+(?:\.\d+)?)\s*bhk/gi)].map((m) => Number(m[1]));
  if (matches.length > 0) {
    const min = Math.min(...matches);
    const max = Math.max(...matches);
    return min === max ? `${min} BHK` : `${min}-${max} BHK`;
  }
  return "";
}

export function formatTitlePriceToken(property = {}) {
  const label = cleanSpaces(property.price_label);
  const parseFromLabel = (raw) => {
    if (!raw || /on\s*request|contact|call/i.test(raw)) return "";
    const noCommas = raw.replace(/,/g, "");
    const numMatch = noCommas.match(/(\d+(?:\.\d+)?)/);
    if (!numMatch) return "";
    const num = Number(numMatch[1]);
    if (!num || num <= 0) return "";
    const cleanNum = Number.isInteger(num) ? String(num) : String(parseFloat(num.toFixed(2)));
    const afterFirst = noCommas.slice(numMatch.index + numMatch[0].length);
    const unitMatch =
      afterFirst.match(/^\s*(cr(?:ore)?s?|l(?:ac|acs|akh|akhs)?)\b/i) ||
      noCommas.match(/\b(cr(?:ore)?s?|l(?:ac|acs|akh|akhs)?)\b/i);
    if (unitMatch) {
      const unit = /^cr/i.test(unitMatch[1]) ? "Cr" : "L";
      return `₹${cleanNum}${unit}+`;
    }
    if (num >= 10000000) return `₹${parseFloat((num / 10000000).toFixed(2))}Cr+`;
    if (num >= 100000) return `₹${parseFloat((num / 100000).toFixed(2))}L+`;
    return "";
  };

  const fromLabel = parseFromLabel(label);
  if (fromLabel) return fromLabel;

  const sp = Number(property.starting_price);
  if (sp && !Number.isNaN(sp) && sp > 0) {
    if (sp >= 10000000) return `₹${parseFloat((sp / 10000000).toFixed(2))}Cr+`;
    if (sp >= 100000) return `₹${parseFloat((sp / 100000).toFixed(2))}L+`;
  }
  return "";
}

function clampAtWordBoundary(str, maxLen) {
  if (!str || str.length <= maxLen) return str || "";
  const slice = str.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > Math.floor(maxLen * 0.6)) {
    return slice.slice(0, lastSpace).replace(/[:,\-–&]+$/, "").trim();
  }
  return slice.trim();
}

export function formatPropertySeoTitle(property = {}) {
  const MAX_LEN = 65;
  const displayName = formatPropertyTitleName(property.project_name || property.title);
  const area = formatCleanAreaName(property);
  const nameLower = displayName.toLowerCase();
  const areaLower = area.toLowerCase();
  const areaCompact = areaLower.replace(/\s+/g, "");
  const includeArea = Boolean(area && !nameLower.includes(areaLower) && !nameLower.replace(/\s+/g, "").includes(areaCompact));
  const head = includeArea ? `${displayName} ${area}` : displayName;

  const bhk = formatBhkSummary(property.bedrooms);
  const priceToken = formatTitlePriceToken(property);

  const candidates = [];
  if (bhk && priceToken) {
    candidates.push(`${head}: ${bhk} Price (${priceToken}), Floor Plan & RERA`);
    candidates.push(`${head}: ${bhk} Price (${priceToken}) & Floor Plan`);
    candidates.push(`${head}: ${bhk} Price (${priceToken}) & RERA`);
    candidates.push(`${head}: ${bhk} Price & RERA`);
    candidates.push(`${head}: Price & RERA`);
  } else if (bhk) {
    candidates.push(`${head}: ${bhk} Price, Floor Plan & RERA`);
    candidates.push(`${head}: ${bhk} Price & Floor Plan`);
    candidates.push(`${head}: ${bhk} Price & RERA`);
    candidates.push(`${head}: Price & RERA`);
  } else if (priceToken) {
    candidates.push(`${head}: Price (${priceToken}), Floor Plan & RERA`);
    candidates.push(`${head}: Price (${priceToken}) & Floor Plan`);
    candidates.push(`${head}: Price (${priceToken}) & RERA`);
    candidates.push(`${head}: Price & RERA`);
  } else {
    candidates.push(`${head}: Price, Floor Plan & RERA`);
    candidates.push(`${head}: Price & Floor Plan`);
    candidates.push(`${head}: Price & RERA`);
  }

  if (priceToken) {
    candidates.push(`${displayName}: Price (${priceToken}) & RERA`);
  }
  candidates.push(`${displayName}: Price & RERA`);
  candidates.push(`${displayName}: Price & Floor Plan`);
  candidates.push(head);
  candidates.push(displayName);

  for (const c of candidates) {
    if (c.length <= MAX_LEN) return c;
  }
  return clampAtWordBoundary(displayName, MAX_LEN);
}

export function formatPropertySeoDescription(property = {}) {
  const MAX_DESC = 155;
  const name = formatPropertyTitleName(property.project_name || property.title);
  const area = formatCleanAreaName(property);
  const locPhrase = area === "Kolkata" || area === "Howrah" ? area : `${area}, Kolkata`;
  const bhk = formatBhkSummary(property.bedrooms);
  const priceToken = formatTitlePriceToken(property);
  const hasRera = Boolean(cleanSpaces(property.rera_number));

  const pricePhrase = priceToken ? ` from ${priceToken.replace(/\+$/, "")}` : "";
  const bhkPhrase = bhk ? ` (${bhk})` : "";

  const candidates = [
    `Check ${name} in ${locPhrase}${bhkPhrase}${pricePhrase}.${hasRera ? " WBRERA verified." : ""} View floor plans, pricing & book a free site visit.`,
    `Explore ${name} in ${locPhrase}${bhkPhrase}${pricePhrase}.${hasRera ? " WBRERA verified." : ""} View floor plans & book site visit.`,
    `${name} in ${locPhrase}${bhkPhrase}${pricePhrase}. Verified floor plans, pricing & site visit booking.`,
    `${name} in ${locPhrase}. Verified floor plans, pricing & site visits.`,
  ];

  for (const c of candidates) {
    if (c.length <= MAX_DESC) return c;
  }
  return clampAtWordBoundary(candidates[candidates.length - 1], MAX_DESC);
}

/**
 * Display Glitch Fix 1: Strip existing sq\.?\s*ft\.? so unit never renders as "sqftsqft".
 */
export function formatPropertyAreaDisplay(rawArea) {
  const raw = cleanSpaces(rawArea);
  if (!raw) return "—";

  // Split comma-separated segments (e.g. "Built Up: 1438 - 2234 sqft, Land Area: 6.29 Acres")
  // or keep single segment clean so "Land Area: 8 Acres" never gets "sq. ft." appended.
  const segments = raw.split(",").map((seg) => cleanSpaces(seg)).filter(Boolean);
  const formattedSegments = segments.map((seg) => {
    const hasSqftToken = /sq\.?\s*ft\.?/i.test(seg);
    const hasOtherUnit = /\b(cottah|kottah|acre|acres|bigha|hectare|sq\.?\s*m|sq\.?\s*yd)\b/i.test(seg);
    if (!hasSqftToken && hasOtherUnit) {
      return seg;
    }
    if (!hasSqftToken && !/\d/.test(seg)) {
      return seg;
    }
    const stripped = seg
      .replace(/\s*(?:sq\.?\s*ft\.?)+/gi, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!stripped) return seg;
    return `${stripped} sq. ft.`;
  });

  return formattedSegments
    .join(", ")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/(?:sq\.?\s*ft\.?\s*){2,}/gi, "sq. ft.")
    .trim();
}

/**
 * Display Glitch Fix 2: Clean & deduplicate "Location, City" (e.g. "New Town, New Town" -> "New Town, Kolkata").
 */
export function formatPropertyLocationDisplay(property = {}) {
  if (!property) return "Kolkata";
  const rawCombined = [property.location, property.locality, property.city]
    .filter((v) => cleanSpaces(v))
    .join(",");

  const rawParts = rawCombined
    .split(",")
    .map((p) => normalizeLocalityToken(p))
    .filter(Boolean);

  const deduped = [];
  for (const part of rawParts) {
    const lower = part.toLowerCase();
    if (!deduped.some((existing) => existing.toLowerCase() === lower)) {
      deduped.push(part);
    }
  }

  if (deduped.length === 0) return "Kolkata";

  const lastLower = deduped[deduped.length - 1].toLowerCase();
  const hasDistinctEndCity = lastLower === "kolkata" || lastLower === "howrah";
  if (!hasDistinctEndCity) {
    // Strip an earlier standalone "Kolkata" if another locality follows so Kolkata ends cleanly
    const withoutInnerKolkata = deduped.filter((p) => p.toLowerCase() !== "kolkata");
    withoutInnerKolkata.push("Kolkata");
    return withoutInnerKolkata.join(", ");
  }

  return deduped.join(", ");
}

/**
 * Display Glitch Fix 3: Normalize price labels to start with a single "₹" unless "Price on Request".
 */
export function formatPropertyPriceDisplay(propertyOrPrice) {
  let raw = "";
  if (propertyOrPrice && typeof propertyOrPrice === "object") {
    raw = cleanSpaces(propertyOrPrice.price_label);
    if (!raw && propertyOrPrice.starting_price != null && propertyOrPrice.starting_price !== "") {
      const sp = Number(propertyOrPrice.starting_price);
      if (!Number.isNaN(sp) && sp > 0) {
        return `₹${sp.toLocaleString("en-IN")}`;
      }
    }
  } else {
    raw = cleanSpaces(propertyOrPrice);
  }

  if (!raw || /^(?:price\s+)?on\s*request$/i.test(raw)) {
    return "Price on Request";
  }

  let cleaned = raw
    .replace(/^(?:rs\.?|inr)\s*/i, "₹")
    .replace(/₹\s*₹+/g, "₹")
    .replace(/^₹\s+/, "₹");

  if (!cleaned.startsWith("₹") && /\d/.test(cleaned)) {
    cleaned = `₹${cleaned}`;
  }

  return cleaned;
}

/**
 * Resolve the clean locality name + hub/filter target URL for project breadcrumbs.
 */
export function getLocalityBreadcrumbTarget(property = {}) {
  const name = formatCleanAreaName(property);
  const fullContext = `${name} ${cleanSpaces(property.location)} ${cleanSpaces(property.slug)}`.toLowerCase();
  if (fullContext.includes("em bypass") || fullContext.includes("ruby") || fullContext.includes("kankurgachi")) {
    return { name, path: "/locations/em-bypass" };
  }
  if (fullContext.includes("new alipore")) {
    return { name, path: "/locations/new-alipore" };
  }
  if (fullContext.includes("howrah") || fullContext.includes("shibpur")) {
    return { name, path: "/locations/howrah" };
  }
  if (fullContext.includes("joka") || fullContext.includes("diamond harbour") || fullContext.includes("thakurpukur")) {
    return { name, path: "/locations/joka" };
  }
  if (
    fullContext.includes("bt road") ||
    fullContext.includes("bonhooghly") ||
    fullContext.includes("baranagar") ||
    fullContext.includes("madhyamgram") ||
    fullContext.includes("dunlop")
  ) {
    return { name, path: "/locations/bt-road-madhyamgram" };
  }
  if (fullContext.includes("salt lake") || fullContext.includes("sector v") || fullContext.includes("sec v") || fullContext.includes("aquaview")) {
    return { name, path: "/locations/salt-lake" };
  }
  if (
    fullContext.includes("rashbehari") ||
    fullContext.includes("ballygunge") ||
    fullContext.includes("tollygunge") ||
    fullContext.includes("bhowanipore") ||
    fullContext.includes("south kolkata") ||
    fullContext.includes("garia")
  ) {
    return { name, path: "/locations/south-kolkata" };
  }
  if (
    fullContext.includes("new town") ||
    fullContext.includes("action area") ||
    fullContext.includes("rajarhat")
  ) {
    return { name, path: "/locations/new-town-rajarhat" };
  }
  return {
    name,
    path: name === "Kolkata" ? "/properties" : `/properties?location=${encodeURIComponent(name)}`,
  };
}
