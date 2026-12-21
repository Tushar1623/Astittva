/**
 * Shared Phone Validation & Route-Aware Contextual WhatsApp Message Builder.
 * Lightweight pure helpers (no large JSON imports) safe for main bundle & lazy routes.
 */

const LOCATION_SLUG_NAMES = {
  "new-town-rajarhat": "New Town & Rajarhat",
  "em-bypass": "EM Bypass, Kolkata",
  "new-alipore": "New Alipore, Kolkata",
  "salt-lake": "Salt Lake & Sector V, Kolkata",
  "howrah": "Howrah",
  "joka": "Joka & DH Road, Kolkata",
  "south-kolkata": "South Kolkata",
  "bt-road-madhyamgram": "BT Road & Madhyamgram, Kolkata",
  "new-town-real-estate-agent": "New Town, Kolkata",
  "rajarhat-property-consultant": "Rajarhat, Kolkata",
  "salt-lake-real-estate-agent": "Salt Lake & Sector V, Kolkata",
};

const CALCULATOR_SLUG_NAMES = {
  "home-loan-emi": "Home Loan EMI Calculator",
  "property-affordability": "Property Affordability Calculator",
  "property-roi": "Property ROI Calculator",
  "rental-yield": "Rental Yield Calculator",
  "rent-vs-buy": "Rent vs Buy Calculator",
  "property-appreciation": "Property Appreciation Calculator",
  "area-conversion": "Area Unit Conversion Calculator",
  "price-per-sqft": "Price Per Sq Ft Calculator",
  "stamp-duty-registration": "West Bengal Stamp Duty Calculator",
  "registration-cost": "Registration Cost Calculator",
  "construction-cost": "Construction Cost Calculator",
  "down-payment": "Down Payment Calculator",
  "capital-gains-tax": "Capital Gains Tax Calculator",
  brokerage: "Real Estate Brokerage Calculator",
};

export function validatePhoneNumber(raw) {
  const cleaned = String(raw || "").trim();
  if (!cleaned) return false;
  if (!/^[+\d\s\-().]+$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function formatSlugAsLabel(slug) {
  return String(slug || "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function getContextualWhatsAppMessage({
  pathname = "/",
  projectName = "",
  locationName = "",
  blogTitle = "",
  calculatorName = "",
} = {}) {
  const cleanPath = String(pathname || "/").replace(/\/+$/, "") || "/";

  // 1. Project / Resale detail pages
  if (/^\/(properties|resale)\/[^/]+$/i.test(cleanPath)) {
    const slug = cleanPath.split("/").pop();
    const label = (projectName || formatSlugAsLabel(slug) || "this project").trim();
    return `Hi Astittva, please share the latest price sheet and floor plan for ${label}.`;
  }

  // 2. Location hubs & Area consultant landing pages
  if (
    /^\/locations\/[^/]+$/i.test(cleanPath) ||
    cleanPath === "/new-town-real-estate-agent" ||
    cleanPath === "/rajarhat-property-consultant" ||
    cleanPath === "/salt-lake-real-estate-agent"
  ) {
    const slug = cleanPath.split("/").pop();
    const label = (
      locationName ||
      LOCATION_SLUG_NAMES[slug] ||
      formatSlugAsLabel(slug) ||
      "Kolkata"
    ).trim();
    return `Hi Astittva, please share the 2026 verified project price sheet for ${label}.`;
  }

  // 3. Blog detail pages
  if (/^\/blogs\/[^/]+$/i.test(cleanPath)) {
    const slug = cleanPath.split("/").pop();
    const label = (blogTitle || formatSlugAsLabel(slug) || "Kolkata real estate").trim();
    return `Hi Astittva, I was reading your guide on ${label} and would like verified Kolkata flat options & price sheets.`;
  }

  // 4. Calculator pages
  if (/^\/calculators\/[^/]+$/i.test(cleanPath)) {
    const slug = cleanPath.split("/").pop();
    const label = (
      calculatorName ||
      CALCULATOR_SLUG_NAMES[slug] ||
      formatSlugAsLabel(slug) ||
      "Property Calculator"
    ).trim();
    return `Hi Astittva, I just used your ${label} and want verified Kolkata flats matching my budget.`;
  }

  // 5. Homepage / Properties / Resale Index / Calculators Landing / Default
  return "Hi Astittva, please share the latest price sheets & floor plans for verified WBRERA flats in Kolkata.";
}
