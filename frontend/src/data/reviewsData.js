/**
 * Astittva Marketing — Client Reviews & Advisory Trust Registry (Zero Fake Data)
 *
 * Pure JS module (zero imports) so both React views and prerender_routes.js share it.
 *
 * HOW TO ADD REAL VERIFIED GOOGLE REVIEWS AS THEY ARRIVE:
 * Append entries to `VERIFIED_GOOGLE_REVIEWS` below using this shape:
 *   {
 *     id: "gmb-001",
 *     reviewerName: "Client Name",
 *     locality: "New Town, Action Area I",
 *     serviceType: "3 BHK Primary Purchase & EC Check",
 *     date: "2026-12-10",
 *     quote: "Exact verbatim quote copied from your Google Business Profile review...",
 *     googleReviewUrl: "https://g.page/r/YOUR_PLACE_ID/review",
 *   }
 *
 * IMPORTANT POLICY:
 * - Never fabricate fake star counts, fake review counts, or fake AggregateRating JSON-LD.
 */

export const REVIEWS_PAGE_SEO = {
  title: "Astittva Marketing Reviews: Verified Kolkata Buyer Stories",
  description:
    "Read verified Kolkata homebuyer reviews & site-visit stories for Astittva Marketing (WBRERA/A/NOR/2026/001132). 0% buyer brokerage & RERA-checked flats.",
  path: "/reviews",
  canonical: "https://astittva.in/reviews",
};

// Update `writeReviewUrl` / `profileUrl` with your direct Place ID URL once copied from Google Business Profile.
export const GOOGLE_BUSINESS_PROFILE = {
  name: "Astittva Marketing",
  profileUrl: "https://www.google.com/search?q=Astittva+Marketing+PS+IXL+Building+New+Town+Kolkata+reviews",
  writeReviewUrl: "https://www.google.com/search?q=Astittva+Marketing+PS+IXL+Building+New+Town+Kolkata+reviews",
  addressShort: "PS IXL Building, 5th Flr, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata 700136",
  reraNumber: "WBRERA/A/NOR/2026/001132",
};

// Real verified client reviews copied from Google Business Profile / direct feedback logs.
// Keep empty until verbatim verified Google reviews are added here.
export const VERIFIED_GOOGLE_REVIEWS = [
  // Paste real verbatim Google reviews here following the template in the header comment above.
];

// Verifiable service guarantees and regulatory credentials shown on /reviews, /, and /about
export const VERIFIED_TRUST_HIGHLIGHTS = [
  {
    badge: "WBRERA Registered",
    title: "Official Agent Registration",
    value: "WBRERA/A/NOR/2026/001132",
    detail: "Registered under Form 'H' [Rule 11(1)], West Bengal Real Estate Regulatory Authority (Nov 2026 – Nov 2031).",
  },
  {
    badge: "0% Primary Brokerage",
    title: "Zero Buyer Brokerage Policy",
    value: "0% on RERA Launches",
    detail: "Direct developer pricing & cost sheets on WBRERA-verified primary bookings across Kolkata with zero buyer-side commission.",
  },
  {
    badge: "Legal Scrutiny",
    title: "30-Year EC & Title Review",
    value: "EC, Title & Sanctions",
    detail: "Independent mother deed checks, Form 15/16 non-encumbrance scrutiny, and KMC / NKDA / Bidhannagar mutation coordination.",
  },
  {
    badge: "On-Ground Desk",
    title: "New Town Corporate Office",
    value: "PS IXL, Biswa Bangla Sarani",
    detail: "In-person consultations, accompanied site visits, and transparent side-by-side floor plan reviews in New Town & Rajarhat.",
  },
];

// Documented buyer advisory workflows represented across Kolkata corridors (not fabricated testimonials)
export const CLIENT_STORY_WORKFLOWS = [
  {
    corridor: "New Town & Rajarhat",
    category: "First-Time Homebuyer & IT Family Walkthrough",
    headline: "Carpet-Area Comparison, Cost Sheet Clarity & WBRERA Checks Across Action Areas I–III",
    summary:
      "Families relocating near Sector V and Bengal Silicon Valley inspect 3–4 shortlisted townships in one curated circuit with itemized GST, floor-rise, parking, and WBRERA milestone checks before booking.",
    highlights: ["WBRERA Portal Certificate Check", "Side-by-Side Carpet Ratio Audit", "Direct Developer Cost Sheets"],
  },
  {
    corridor: "EM Bypass & South Kolkata",
    category: "Secondary Market Resale & 30-Year Title Scrutiny",
    headline: "Complete EC Search, Seller NOC Coordination & KMC / NKDA Mutation Closure",
    summary:
      "Secondary homebuyers evaluate ready-to-move luxury flats with pre-token verification of registered chain deeds, Form 15/16 Encumbrance Certificates, bank loan release coordination, and sub-registrar execution.",
    highlights: ["30-Year Mother Deed Scrutiny", "e-Nathikaran Stamp Duty Estimate", "Sub-Registrar & Mutation Support"],
  },
  {
    corridor: "NRI & Outstation Buyers",
    category: "Remote Video Tours & Power of Attorney Coordination",
    headline: "Live Project Inspections, Home Loan APF Checks & Structured Handover Reporting",
    summary:
      "Outstation and NRI buyers working with our New Town headquarters receive live video walkthroughs, developer construction-stage verification, APF mortgage comparisons, and scheduled local registration support.",
    highlights: ["Live Video Site Inspections", "PSU & Private Bank APF Check", "Direct Advisor at +91 92303 74700"],
  },
];
