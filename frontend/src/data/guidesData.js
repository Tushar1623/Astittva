export const GUIDE_CATEGORIES = [
  {
    id: "locations",
    name: "Kolkata Location Hubs",
    description: "Micro-market intelligence, connectivity benchmarks, and curated projects across Kolkata.",
  },
  {
    id: "buyers",
    name: "Buyer & Investment Guides",
    description: "Step-by-step checklists for first-time buyers, NRIs, and long-term investors.",
  },
  {
    id: "legal",
    name: "Legal, RERA & Stamp Duty",
    description: "West Bengal RERA verification, registration costs, and document due diligence.",
  },
];

export const GUIDES = [
  // Kolkata Location Hubs
  {
    id: "loc-em-bypass",
    category: "locations",
    title: "EM Bypass Property Guide",
    shortName: "EM Bypass Corridor",
    shortDescription: "Luxury high-rises, metro links & residential hotspots",
    description:
      "Explore luxury residential towers, hospitals, IT connectivity, and price trends along Kolkata's Eastern Metropolitan Bypass.",
    path: "/locations/em-bypass",
    iconName: "MapPin",
    badge: "Location Hub",
  },
  {
    id: "loc-new-town-rajarhat",
    category: "locations",
    title: "New Town & Rajarhat Guide",
    shortName: "New Town & Rajarhat",
    shortDescription: "IT hub living, smart-city infra & gated communities",
    description:
      "Compare Action Areas I–III, Chinar Park, and Rajarhat corridors for modern apartments, plotted developments, and rental yields.",
    path: "/locations/new-town-rajarhat",
    iconName: "Building2",
    badge: "Location Hub",
  },
  {
    id: "loc-new-alipore",
    category: "locations",
    title: "New Alipore Property Guide",
    shortName: "New Alipore",
    shortDescription: "South Kolkata's established luxury & boutique residences",
    description:
      "Discover South Kolkata's premier residential enclave, featuring boutique developments, schools, and strong resale stability.",
    path: "/locations/new-alipore",
    iconName: "Compass",
    badge: "Location Hub",
  },
  {
    id: "loc-salt-lake",
    category: "locations",
    title: "Salt Lake Sector I–V Advisory",
    shortName: "Salt Lake Advisory",
    shortDescription: "Planned township blocks & IT Sector V proximity",
    description:
      "Guidance on Salt Lake residential blocks, leasehold-to-freehold nuances, and nearby IT corridor investments.",
    path: "/salt-lake-real-estate-agent",
    iconName: "Landmark",
    badge: "Advisory",
  },

  // Buyer & Investment Guides
  {
    id: "buyer-new-town-first-time",
    category: "buyers",
    title: "First-Time Home Buyer's Guide to New Town",
    shortName: "First-Time Buyer's Guide",
    shortDescription: "Prices, BHK budgets, loans & RERA checklist 2026",
    description:
      "Buying your first home in New Town Kolkata? Review property prices, budget planning, home loans, hidden costs, and booking steps.",
    path: "/blogs/first-time-home-buyer-s-guide-to-new-town-kolkata-prices-budget-checklist-2026",
    iconName: "BookOpen",
    badge: "Buyer Guide",
  },
  {
    id: "buyer-nri-guide",
    category: "buyers",
    title: "NRI Guide to Buying a Flat in Kolkata",
    shortName: "NRI Property Buying Guide",
    shortDescription: "FEMA rules, POA, taxation & documentation steps",
    description:
      "Complete roadmap for NRIs purchasing residential real estate in Kolkata, covering repatriation, NRE/NRO accounts, and legal checks.",
    path: "/blogs/nri-guide-to-buying-a-flat-in-kolkata-rules-documents-and-steps-2026",
    iconName: "Globe",
    badge: "NRI Guide",
  },
  {
    id: "buyer-document-checklist",
    category: "buyers",
    title: "Documents to Check Before Buying a Flat",
    shortName: "Property Document Checklist",
    shortDescription: "Title deed, encumbrance, CC & sanctioned plan checks",
    description:
      "Verify mother deed, mutation, completion certificate, and builder approvals before paying your booking amount in Kolkata.",
    path: "/blogs/documents-to-check-before-buying-a-flat-in-kolkata-the-complete-checklist",
    iconName: "FileCheck2",
    badge: "Checklist",
  },
  {
    id: "buyer-mistakes-avoid",
    category: "buyers",
    title: "10 Common Mistakes to Avoid When Buying Property",
    shortName: "10 Buyer Mistakes to Avoid",
    shortDescription: "Avoid hidden charges, carpet area traps & title gaps",
    description:
      "Practical insights to protect your capital from unverified promises, super built-up confusion, and delayed possession clauses.",
    path: "/blogs/10-common-mistakes-to-avoid-when-buying-property-in-kolkata",
    iconName: "ShieldAlert",
    badge: "Buyer Guide",
  },

  // Legal, RERA & Stamp Duty
  {
    id: "legal-wb-stamp-duty",
    category: "legal",
    title: "Stamp Duty & Registration Charges in West Bengal",
    shortName: "WB Stamp Duty & Registration",
    shortDescription: "Applicable rates, rebate rules & total cost budgeting",
    description:
      "Understand West Bengal stamp duty slabs, registration fees, valuation norms, and how to budget accurately before deed execution.",
    path: "/blogs/stamp-duty-registration-charges-west-bengal",
    iconName: "Scale",
    badge: "Legal & Tax",
  },
  {
    id: "legal-kolkata-stamp-duty-2026",
    category: "legal",
    title: "Kolkata Stamp Duty Rates & Worked Examples (2026)",
    shortName: "Kolkata Stamp Duty Examples",
    shortDescription: "Worked examples for ₹50L–₹1.5Cr flats & online payment",
    description:
      "See exact stamp duty and registration calculations on Kolkata apartments plus step-by-step guidance on online e-payment.",
    path: "/blogs/stamp-duty-and-registration-charges-in-kolkata-2026-rates-examples-and-how-to-pay",
    iconName: "Receipt",
    badge: "Legal & Tax",
  },
  {
    id: "legal-check-rera",
    category: "legal",
    title: "How to Check WBRERA Details in West Bengal",
    shortName: "Verify WBRERA Details",
    shortDescription: "Verify project ID, promoter track record & completion date",
    description:
      "Learn how to look up WBRERA project registration, quarterly progress, sanctioned plans, and agent credentials online.",
    path: "/blogs/how-to-check-rera-details-property-west-bengal",
    iconName: "ShieldCheck",
    badge: "WBRERA",
  },
  {
    id: "legal-wbrera-checklist",
    category: "legal",
    title: "WBRERA Explained: Kolkata Homebuyer Checklist",
    shortName: "WBRERA Buyer Checklist",
    shortDescription: "Escrow rules, defect liability & buyer protection rights",
    description:
      "Everything Kolkata homebuyers need to know about WBRERA protections, possession timelines, and complaint redressal.",
    path: "/blogs/wbrera-explained-kolkata-homebuyer-checklist",
    iconName: "CheckCircle2",
    badge: "WBRERA",
  },
];
