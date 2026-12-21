/**
 * Part 3 Blog Quick-Wins & Cannibalization Registry (Read-Only Enrichment).
 * Pure JS module (zero external imports) used by BOTH BlogDetailPage.jsx and prerender_routes.js.
 */

export const CHINAR_PARK_BLOG_SLUG =
  "kolkata-metro-chinar-park-crossing-rajarhat-new-town-connectivity";

export const WB_REGISTRATION_BLOG_SLUG =
  "stamp-duty-registration-charges-west-bengal";

export const REDUNDANT_WBRERA_REDIRECTS = {
  "how-to-check-wbrera-registration-before-booking-a-flat":
    "wbrera-explained-kolkata-homebuyer-checklist",
};

export const WBRERA_PAIR_SLUGS = {
  primary: "wbrera-explained-kolkata-homebuyer-checklist",
  approvedVsRejected: "how-to-check-rera-details-property-west-bengal",
};

// Base curated Top 5 flats near Chinar Park Metro (prices & specs refreshed read-only from live catalog when present)
export const CHINAR_PARK_CURATED_FLATS = [
  {
    slug: "dtc-downtown-rajarhat",
    name: "DTC Downtown",
    distance: "Rajarhat Main Rd (~8 mins to Chinar Park Metro)",
    bhk: "2-5 BHK",
    price: "₹55 Lacs Onwards",
  },
  {
    slug: "merlin-rise-rajarhat",
    name: "Merlin Rise",
    distance: "Rajarhat Chowmatha Corridor (~10 mins)",
    bhk: "2-3 BHK",
    price: "₹57 Lacs Onwards",
  },
  {
    slug: "optima-rajarhat",
    name: "Optima by Srijan",
    distance: "Rajarhat Main Rd (~6–8 mins to Chinar Park)",
    bhk: "2-3 BHK",
    price: "₹67 Lacs Onwards",
  },
  {
    slug: "sattvik-gateway-new-town",
    name: "Sattvik Gateway",
    distance: "New Town Smart Corridor (~10 mins)",
    bhk: "3 BHK",
    price: "₹95 Lacs Onwards",
  },
  {
    slug: "merlin-f-residences-rajarhat",
    name: "Merlin F Residences",
    distance: "Rajarhat–New Town Link (~8 mins)",
    bhk: "3-4 BHK",
    price: "₹1.4 Crores Onwards",
  },
];

// Matches calculatorsData.js / calculatorGuides.js exact West Bengal Stamp Duty & Registration slabs
export const WB_STAMP_DUTY_SUMMARY_2026 = {
  heading: "West Bengal Stamp Duty & Registration Charges (2026) Summary Table",
  intro:
    "Official West Bengal property registration charges consist of State Stamp Duty plus a mandatory 1% Sub-Registrar Office (SRO) registration fee calculated on the higher of Agreement Value or e-Nathikaran government market value.",
  columns: [
    "Property Jurisdiction Area",
    "Stamp Duty (Up to ₹1 Cr)",
    "Stamp Duty (Above ₹1 Cr)",
    "Registration Fee",
    "Total Govt. Duty",
  ],
  rows: [
    [
      "Municipal Corporation / Urban (Kolkata KMC, Howrah, NKDA New Town, Bidhannagar)",
      "6%",
      "7%",
      "1%",
      "7% (≤₹1Cr) / 8% (>₹1Cr)",
    ],
    [
      "Non-Municipal / Gram Panchayat Mouzas",
      "5%",
      "6%",
      "1%",
      "6% (≤₹1Cr) / 7% (>₹1Cr)",
    ],
  ],
  footnote:
    "Computed via West Bengal e-Nathikaran & GRIPS e-challan on the higher of agreement value or government market valuation (confirm prevailing state circulars at wbregistration.gov.in).",
  calculatorPath: "/calculators/stamp-duty-registration",
  calculatorLabel: "Calculate Exact Stamp Duty & Registration Fee →",
};

// Priority EM Bypass project snapshot synchronized read-only against MongoDB catalog
export const EM_BYPASS_COMPARISON_SNAPSHOT = [
  {
    slug: "mirania-evara-em-bypass",
    name: "Mirania Evara",
    locality: "EM Bypass, Kolkata",
    bhk: "3-4 BHK",
    area: "1,458 – 2,543 sq.ft.",
    price: "₹1.81 – ₹3.66 Cr",
    rera: "WBRERA/P/KOL/2025/002422",
  },
  {
    slug: "ambuja-utpalaa-off-em-bypass-near-ruby",
    name: "Ambuja Utpalaa",
    locality: "Off EM Bypass, Near Ruby",
    bhk: "3-5 BHK",
    area: "1,700 – 5,000 sq.ft.",
    price: "₹1.87 Crores Onwards",
    rera: "WBRERA/P/KOL/2025/002427",
  },
  {
    slug: "the-varanda-jessore-road-laketown",
    name: "The Varanda",
    locality: "Lake Town – VIP Link",
    bhk: "3-5 BHK",
    area: "1,883 – 3,347 sq.ft.",
    price: "₹2.55 Crores Onwards",
    rera: "WBRERA/P/NOR/2023/000479",
  },
  {
    slug: "niyasa-ruby",
    name: "Niyasa",
    locality: "Ruby Crossing, EM Bypass",
    bhk: "3.5-4.5 BHK",
    area: "1,996 – 2,453 sq.ft.",
    price: "₹3.75 Crores Onwards",
    rera: "WBRERA/P/KOL/2024/002243",
  },
  {
    slug: "ps-quintessa-kankurgachi",
    name: "PS Quintessa",
    locality: "Kankurgachi – Bypass Link",
    bhk: "3-5 BHK, Duplex",
    area: "1,959 – 3,338 sq.ft.",
    price: "₹4.1 Crores Onwards",
    rera: "WBRERA/P/KOL/2023/000776",
  },
];
