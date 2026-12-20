/**
 * Read-Only Location Alias & Filter Matching Helper
 * Shared across Node backend GET routes (/api/properties, /api/resale).
 * Never mutates or writes any MongoDB documents.
 */

const CANONICAL_FILTER_LOCATIONS = [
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

function cleanStr(val) {
  if (val == null) return "";
  return String(val)
    .replace(/\+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeQueryKey(raw) {
  let text = cleanStr(raw);
  try {
    text = decodeURIComponent(text);
  } catch {
    // Keep original if malformed percent encoding
  }
  return cleanStr(text)
    .replace(/[-_]+/g, " ")
    .replace(/[.,/]+/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

/**
 * Resolve an incoming `?location=` filter parameter into a canonical area key.
 */
function canonicalizeFilterLocation(raw) {
  const cleaned = cleanStr(raw);
  if (!cleaned) return "";
  const key = normalizeQueryKey(cleaned);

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

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const EXPANSION = {
  Kolkata: {
    exact: [
      "Kolkata", "New Town", "Newtown", "New Town & Rajarhat", "NewTown & Rajarhat",
      "Rajarhat", "Salt Lake", "EM Bypass", "New Alipore", "South Kolkata", "Joka",
      "Lake Town", "Kankurgachi", "BT Road", "Action Area I", "Action Area II",
      "Action Area III", "Sector V",
    ],
    regex: /(kolkata|new\s*town|newtown|rajarhat|salt\s*lake|saltlake|sec(?:tor)?\s*v|em\s*bypass|ruby|alipore|joka|lake\s*town|laketown|kankurgachi|bt\s*road|action\s*area|rashbehari|diamond\s*harbour)/i,
    includeCity: true,
  },
  "New Town": {
    exact: [
      "New Town", "Newtown", "New Town & Rajarhat", "NewTown & Rajarhat",
      "Action Area I", "Action Area II", "Action Area III",
      "Action Area 1", "Action Area 2", "Action Area 3",
    ],
    regex: /\b(new\s*town|newtown)\b|action\s*area\s*(i{1,3}|iid|[123])\b/i,
  },
  "New Town & Rajarhat": {
    exact: [
      "New Town", "Newtown", "New Town & Rajarhat", "NewTown & Rajarhat", "Rajarhat",
      "Action Area I", "Action Area II", "Action Area III",
      "Rajarhat Chowmatha", "Jogardanga",
    ],
    regex: /(new\s*town|newtown|rajarhat|action\s*area|chowmatha|jogardanga)/i,
  },
  "Action Area I": {
    exact: ["Action Area I", "Action Area 1", "Newtown, Action Area 1"],
    regex: /action\s*area\s*(i|1)\b/i,
  },
  "Action Area II": {
    exact: ["Action Area II", "Action Area 2", "Action Area IID", "New Town Action Area - IID"],
    regex: /action\s*area\s*(ii|iid|2)\b/i,
  },
  "Action Area III": {
    exact: ["Action Area III", "Action Area 3"],
    regex: /action\s*area\s*(iii|3)\b/i,
  },
  Rajarhat: {
    exact: [
      "Rajarhat", "New Town & Rajarhat", "NewTown & Rajarhat",
      "Rajarhat Chowmatha", "Near Rajarhat Chowmatha", "Jogardanga", "Jogardanga, Rajarhat Road",
    ],
    regex: /(rajarhat|chowmatha|jogardanga)/i,
  },
  "Rajarhat Chowmatha": {
    exact: ["Rajarhat Chowmatha", "Near Rajarhat Chowmatha"],
    regex: /rajarhat\s*chowmatha/i,
  },
  Jogardanga: {
    exact: ["Jogardanga", "Jogardanga, Rajarhat Road"],
    regex: /jogardanga/i,
  },
  "Salt Lake": {
    exact: ["Salt Lake", "Saltlake", "Sector V", "Sec V", "Sec V, Saltlake"],
    regex: /(salt\s*lake|saltlake|sec(?:tor)?\s*(v|5)\b)/i,
  },
  "Sector V": {
    exact: ["Sector V", "Sec V", "Sec V, Saltlake"],
    regex: /sec(?:tor)?\s*(v|5)\b/i,
  },
  "EM Bypass": {
    exact: ["EM Bypass", "Ruby", "Off Em Bypass, Near Ruby"],
    regex: /(em\s*bypass|\bruby\b)/i,
  },
  Ruby: {
    exact: ["Ruby", "Off Em Bypass, Near Ruby"],
    regex: /\bruby\b/i,
  },
  "New Alipore": {
    exact: ["New Alipore"],
    regex: /\bnew\s*alipore\b/i,
  },
  "South Kolkata": {
    exact: [
      "South Kolkata", "New Alipore", "Rashbehari", "Joka",
      "Diamond Harbour Road", "Alipore", "Ballygunge",
    ],
    regex: /(south\s*kolkata|new\s*alipore|rashbehari|\bjoka\b|diamond\s*harbour\s*road|alipore|ballygunge)/i,
  },
  Rashbehari: {
    exact: ["Rashbehari"],
    regex: /rashbehari/i,
  },
  Joka: {
    exact: ["Joka", " Diamond Harbour Road / Uttar Kazirhat, Joka"],
    regex: /\bjoka\b/i,
  },
  "Diamond Harbour Road": {
    exact: ["Diamond Harbour Road", " Diamond Harbour Road / Uttar Kazirhat, Joka"],
    regex: /diamond\s*harbour\s*road|dh\s*road/i,
  },
  "Lake Town": {
    exact: ["Lake Town", "Jessore Road, Laketown"],
    regex: /lake\s*town|laketown|jessore\s*road/i,
  },
  "Jessore Road": {
    exact: ["Jessore Road", "Jessore Road, Laketown"],
    regex: /jessore\s*road/i,
  },
  Kankurgachi: {
    exact: ["Kankurgachi"],
    regex: /kankurgachi/i,
  },
  "BT Road": {
    exact: ["BT Road", "Bonhooghly", "Bonhooghly (Near Baranagar Metro),BT Road"],
    regex: /bt\s*road|bonhooghly/i,
  },
  Howrah: {
    exact: ["Howrah"],
    regex: /howrah/i,
    includeCity: true,
  },
};

/**
 * Build a read-only MongoDB `$or` filter matching a canonical or raw `?location=`
 * query across existing spelling variants without requiring DB writes.
 */
function buildMongoLocationFilter(rawQueryLocation, options = {}) {
  const { includeAddress = false } = options;
  const canonical = canonicalizeFilterLocation(rawQueryLocation);
  if (!canonical) return null;

  const rule = EXPANSION[canonical];
  if (rule) {
    const clauses = [
      { location: { $in: rule.exact } },
      { locality: { $in: rule.exact } },
      { location: { $regex: rule.regex } },
      { locality: { $regex: rule.regex } },
    ];
    if (includeAddress) {
      clauses.push({ address: { $regex: rule.regex } });
    }
    if (rule.includeCity) {
      clauses.push({ city: { $in: rule.exact } });
      clauses.push({ city: { $regex: rule.regex } });
    }
    return { $or: clauses };
  }

  const escaped = escapeRegex(canonical);
  const rx = new RegExp(escaped, "i");
  const clauses = [
    { location: { $regex: rx } },
    { locality: { $regex: rx } },
    { city: { $regex: rx } },
  ];
  if (includeAddress) {
    clauses.push({ address: { $regex: rx } });
  }
  return { $or: clauses };
}

module.exports = {
  CANONICAL_FILTER_LOCATIONS,
  cleanStr,
  canonicalizeFilterLocation,
  buildMongoLocationFilter,
};
