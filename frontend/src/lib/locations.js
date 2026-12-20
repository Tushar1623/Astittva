/**
 * Read-Only Location Alias, Dropdown Deduplication & Filter Matching Utilities
 * Mirrors backend locationNormalizer.js; performs no database writes.
 */

export const CANONICAL_FILTER_LOCATIONS = [
  "New Town",
  "Action Area I",
  "Action Area II",
  "Action Area III",
  "Rajarhat",
  "Salt Lake",
  "Sector V",
  "EM Bypass",
  "New Alipore",
  "South Kolkata",
  "Joka",
  "Lake Town",
  "Kankurgachi",
  "BT Road",
  "Howrah",
];

const DROPDOWN_SUB_LANDMARKS = new Set([
  "New Town & Rajarhat",
  "Ruby",
  "Jogardanga",
  "Rajarhat Chowmatha",
  "Rashbehari",
  "Diamond Harbour Road",
  "Jessore Road",
  "Kolkata",
  "Other",
]);

export function cleanLocationStr(val) {
  if (val == null) return "";
  return String(val).replace(/\+/g, " ").trim().replace(/\s+/g, " ");
}

function normalizeKey(raw) {
  let text = cleanLocationStr(raw);
  try {
    text = decodeURIComponent(text);
  } catch {
    // Ignore malformed percent encoding
  }
  return cleanLocationStr(text)
    .replace(/[-_]+/g, " ")
    .replace(/[.,/]+/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

export function canonicalizeFilterLocation(raw) {
  const cleaned = cleanLocationStr(raw);
  if (!cleaned) return "";
  const key = normalizeKey(cleaned);

  if (/^(new\s*town|newtown)\s*(&|and)\s*rajarhat$/.test(key)) return "New Town & Rajarhat";
  if (/^(new\s*town|newtown)(\s+kolkata)?$/.test(key)) return "New Town";
  if (/^(new\s*town\s+|newtown\s+)?action\s*area\s*(i|1)$/.test(key)) return "Action Area I";
  if (/^(new\s*town\s+|newtown\s+)?action\s*area\s*(ii|iid|2)$/.test(key)) return "Action Area II";
  if (/^(new\s*town\s+|newtown\s+)?action\s*area\s*(iii|3)$/.test(key)) return "Action Area III";
  if (/^rajarhat(\s+kolkata)?$/.test(key)) return "Rajarhat";
  if (/^(near\s+)?rajarhat\s*chowmatha$/.test(key)) return "Rajarhat Chowmatha";
  if (/^jogardanga(\s+rajarhat\s*road)?$/.test(key)) return "Jogardanga";
  if (/^(salt\s*lake|saltlake)(\s+city)?(\s+kolkata)?$/.test(key)) return "Salt Lake";
  if (/^(salt\s*lake\s+|saltlake\s+)?sec(?:tor)?\s*(v|5)(\s+salt\s*lake|\s+saltlake)?$/.test(key)) return "Sector V";
  if (/^(off\s+)?em\s*bypass(\s+near\s+ruby)?$/.test(key)) return "EM Bypass";
  if (/^(near\s+)?ruby$/.test(key)) return "Ruby";
  if (/^new\s*alipore$/.test(key)) return "New Alipore";
  if (/^south\s*kolkata$/.test(key)) return "South Kolkata";
  if (/^rashbehari$/.test(key)) return "Rashbehari";
  if (/\bjoka\b/.test(key)) return "Joka";
  if (/^(diamond\s*harbour\s*road|dh\s*road)$/.test(key)) return "Diamond Harbour Road";
  if (/^(jessore\s*road\s+)?(lake\s*town|laketown)$/.test(key)) return "Lake Town";
  if (/^jessore\s*road$/.test(key)) return "Jessore Road";
  if (/^kankurgachi$/.test(key)) return "Kankurgachi";
  if (/^(bonhooghly.*)?bt\s*road$|^bonhooghly$/.test(key)) return "BT Road";
  if (/^howrah$/.test(key)) return "Howrah";
  if (/^alipore$/.test(key)) return "Alipore";
  if (/^ballygunge$/.test(key)) return "Ballygunge";
  if (/^park\s*street$/.test(key)) return "Park Street";
  if (/^kolkata$/.test(key)) return "Kolkata";

  return cleaned;
}

/**
 * Deduplicate and format filter dropdown options in memory so users see only clean area names.
 */
export function getCleanFilterLocationOptions(items = []) {
  const seen = new Set();
  const options = [];
  const add = (raw) => {
    const canon = canonicalizeFilterLocation(raw);
    if (!canon || DROPDOWN_SUB_LANDMARKS.has(canon) || /^other$/i.test(canon)) return;
    const lower = canon.toLowerCase();
    if (!seen.has(lower)) {
      seen.add(lower);
      options.push(canon);
    }
  };
  CANONICAL_FILTER_LOCATIONS.forEach(add);
  if (Array.isArray(items)) {
    items.forEach((item) => {
      if (!item) return;
      const rawLoc = cleanLocationStr(item.location || item.locality);
      if (!rawLoc) return;
      const canon = canonicalizeFilterLocation(rawLoc);
      // Map sub-landmarks that appear in multi-part labels to clean parent areas if not already canonicalized
      if (canon === "Diamond Harbour Road" && /joka/i.test(rawLoc)) {
        add("Joka");
      } else {
        add(canon);
      }
    });
  }
  return options;
}

const MATCH_REGEXES = {
  Kolkata: /(kolkata|new\s*town|newtown|rajarhat|salt\s*lake|saltlake|sec(?:tor)?\s*v|em\s*bypass|ruby|alipore|joka|lake\s*town|laketown|kankurgachi|bt\s*road|action\s*area|rashbehari|diamond\s*harbour)/i,
  "New Town": /\b(new\s*town|newtown)\b|action\s*area\s*(i{1,3}|iid|[123])\b/i,
  "New Town & Rajarhat": /(new\s*town|newtown|rajarhat|action\s*area|chowmatha|jogardanga)/i,
  "Action Area I": /action\s*area\s*(i|1)\b/i,
  "Action Area II": /action\s*area\s*(ii|iid|2)\b/i,
  "Action Area III": /action\s*area\s*(iii|3)\b/i,
  Rajarhat: /(rajarhat|chowmatha|jogardanga)/i,
  "Rajarhat Chowmatha": /rajarhat\s*chowmatha/i,
  Jogardanga: /jogardanga/i,
  "Salt Lake": /(salt\s*lake|saltlake|sec(?:tor)?\s*(v|5)\b)/i,
  "Sector V": /sec(?:tor)?\s*(v|5)\b/i,
  "EM Bypass": /(em\s*bypass|\bruby\b)/i,
  Ruby: /\bruby\b/i,
  "New Alipore": /\bnew\s*alipore\b/i,
  "South Kolkata": /(south\s*kolkata|new\s*alipore|rashbehari|\bjoka\b|diamond\s*harbour\s*road|alipore|ballygunge)/i,
  Rashbehari: /rashbehari/i,
  Joka: /\bjoka\b/i,
  "Diamond Harbour Road": /diamond\s*harbour\s*road|dh\s*road/i,
  "Lake Town": /lake\s*town|laketown|jessore\s*road/i,
  "Jessore Road": /jessore\s*road/i,
  Kankurgachi: /kankurgachi/i,
  "BT Road": /bt\s*road|bonhooghly/i,
  Howrah: /howrah/i,
};

export function matchesLocationFilter(property, rawFilterLocation, { includeAddress = false } = {}) {
  const canonical = canonicalizeFilterLocation(rawFilterLocation);
  if (!canonical) return true;
  if (!property) return false;

  const fields = [property.location, property.locality]
    .concat(includeAddress ? [property.address] : [])
    .filter(Boolean)
    .map((v) => cleanLocationStr(v));

  if (canonical === "Kolkata" || canonical === "Howrah") {
    if (property.city) fields.push(cleanLocationStr(property.city));
  }

  const rule = MATCH_REGEXES[canonical];
  if (rule) {
    return fields.some((f) => rule.test(f));
  }

  const needle = normalizeKey(canonical);
  return fields.some((f) => normalizeKey(f).includes(needle));
}

export function formatPropertyLocation(property) {
  if (!property) return "Kolkata";
  const parts = [];
  const addUnique = (val) => {
    const s = cleanLocationStr(val);
    if (!s || /^other$/i.test(s)) return;
    const k = s.toLowerCase();
    if (!parts.some((existing) => existing.toLowerCase() === k)) {
      parts.push(s);
    }
  };
  addUnique(property.location || property.locality);
  addUnique(property.city || "Kolkata");
  return parts.join(", ") || "Kolkata";
}
