/**
 * Kolkata-Specific Educational Guides (~320-380 words each) & 4 Real Buyer FAQs
 * Pure JS export module shared between React UI (CalculatorDetailPage.jsx), calculatorsData.js,
 * and static prerenderer (prerender_routes.js -> HTML + FAQPage JSON-LD).
 */

export const CALCULATOR_GUIDES = {
  "property-affordability": {
    eyebrow: "Kolkata Homebuyer Budget Handbook (2026)",
    heading: "How Kolkata Banks Calculate Your Home Loan Eligibility (2026)",
    intro:
      "Before shortlisting flats in New Town, Rajarhat, or South Kolkata, understand how leading Indian lenders (SBI, HDFC, ICICI, and Axis Bank) translate your monthly income into an approved purchase budget.",
    sections: [
      {
        subheading: "1. The 40%–50% FOIR Rule & Co-Applicant Boost",
        paragraphs: [
          "Banks evaluate your Fixed Obligation to Income Ratio (FOIR), capping total monthly EMIs—including car loans, personal loans, and credit card EMIs—at 40% to 50% of net monthly take-home pay. Earners above ₹1.5 Lakh/month typically qualify for a 50% FOIR limit with PSU and private banks.",
        ],
        bullets: [
          "Adding an earning spouse or parent as co-applicant combines both net incomes and can increase loan eligibility by 35%–70%.",
          "Clearing short-term ₹15,000 car or consumer EMIs before applying expands home loan capacity by roughly ₹16–18 Lakhs at 8.5% over 20 years.",
          "Opting for a 20 to 25-year tenure lowers your monthly EMI per Lakh and boosts maximum sanctionable principal.",
        ],
      },
      {
        subheading: "2. Down Payment + 6%–7% West Bengal Statutory Buffer",
        paragraphs: [
          "Under RBI LTV guidelines, banks finance up to 75%–80% of agreement value for most mid-to-luxury Kolkata homes above ₹30 Lakhs. Buyers must hold liquid reserves covering the 20%–25% own contribution plus West Bengal registration and statutory charges.",
        ],
        table: {
          headers: ["Kolkata Corridor", "Typical 2–3 BHK Budget", "Cash Reserve Needed (incl. 7% Reg.)"],
          rows: [
            ["Rajarhat / Express Highway", "₹55 Lakhs – ₹95 Lakhs", "₹15 Lakhs – ₹26 Lakhs"],
            ["New Town Action Areas I–III", "₹85 Lakhs – ₹2.50 Crores", "₹23 Lakhs – ₹68 Lakhs"],
            ["EM Bypass & South Kolkata", "₹1.60 Crores – ₹5.00+ Crores", "₹44 Lakhs – ₹1.35+ Crores"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "How much monthly salary do I need to buy a ₹80 Lakh flat in New Town or Rajarhat?",
        a: "With a ₹16–20 Lakh down payment and a ₹60–64 Lakh home loan at 8.5% for 20 years, the monthly EMI is roughly ₹52,000–₹55,500. With zero existing debt and a 50% FOIR cap, a household net monthly income of ₹1.05–₹1.15 Lakhs comfortably qualifies.",
      },
      {
        q: "Do Kolkata banks include bonuses and rental income when calculating eligibility?",
        a: "Most major banks consider 50% of verified annual performance bonuses averaged over two years (via Form 16) and documented post-tax rental income alongside your fixed monthly salary.",
      },
      {
        q: "Is GST included in the home loan amount for under-construction flats?",
        a: "No, GST (currently 5% without input tax credit on non-affordable residential flats) and West Bengal stamp duty/registration fees are generally borne by the buyer from own funds rather than bank disbursement.",
      },
      {
        q: "Should I apply with a public sector bank like SBI or a private bank for a Kolkata flat?",
        a: "If the project has APF approval from both, PSU banks often offer marginally lower rates and flexible daily-reducing balance prepayments, while private banks frequently clear salaried/self-employed files faster. We compare live APF offers across shortlisted WBRERA projects.",
      },
    ],
  },

  "price-per-sqft": {
    eyebrow: "Transparent Area & Pricing Audit",
    heading: "Standard Builder Loading % in New Town vs South Kolkata Flats",
    intro:
      "Two flats priced at ₹7,000/sq.ft. can differ by more than ₹1,800/sq.ft. in actual usable living space depending on builder loading. Knowing how RERA Carpet Area translates to Super Built-up Area protects you from hidden overpricing.",
    sections: [
      {
        subheading: "1. Carpet Area vs Built-up vs Super Built-up Explained",
        paragraphs: [
          "Under WBRERA regulations, developers must legally disclose exact Carpet Area (net usable floor space inside your apartment walls). Built-up Area adds internal wall thickness and exclusive balconies, while Super Built-up Area adds a proportionate share of lobbies, lift shafts, staircases, clubhouses, and corridors.",
        ],
        bullets: [
          "Formula: Loading % = ((Super Built-up Area - Carpet Area) / Carpet Area) × 100.",
          "Example: An ₹85 Lakh flat in New Town measuring 1,650 sq.ft. Super Built-up with 1,200 sq.ft. Carpet carries 37.5% loading—meaning your true Carpet Rate is ₹7,083/sq.ft., not ₹5,152/sq.ft.",
          "Higher loading often reflects grand resort clubhouses, double-height lobbies, and multi-tower podiums rather than extra bedroom space.",
        ],
      },
      {
        subheading: "2. Micro-Market Benchmarks Across Greater Kolkata (2026)",
        paragraphs: [
          "Loading percentages vary meaningfully across high-rise gated townships in East Kolkata compared to standalone boutique buildings in South Kolkata enclaves.",
        ],
        table: {
          headers: ["Kolkata Micro-Market", "Typical Builder Loading %", "Common SBU Rate Band"],
          rows: [
            ["New Town (Action Areas I–III)", "30% – 38%", "₹6,500 – ₹11,000 / sq.ft."],
            ["Rajarhat Gated Townships", "28% – 35%", "₹4,800 – ₹7,800 / sq.ft."],
            ["EM Bypass & New Alipore", "25% – 34%", "₹9,500 – ₹17,500+ / sq.ft."],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "What is an acceptable builder loading percentage in Kolkata apartments?",
        a: "For mid-rise standalone or boutique complexes in South Kolkata or Salt Lake, 22%–28% loading is typical. In mega gated townships across New Town and Rajarhat featuring large clubhouses and podium gardens, 28%–35% loading is industry standard; anything above 40% warrants checking WBRERA carpet disclosures carefully.",
      },
      {
        q: "Can builders still sell flats on Super Built-up Area under WBRERA?",
        a: "While legacy marketing quotes frequently reference Super Built-up Area, WBRERA mandates that the official Agreement for Sale, unit allotment letter, and project registration certificate clearly record the exact RERA Carpet Area and exclusive balcony area.",
      },
      {
        q: "Why does Carpet Area rate look ₹1,500–₹2,500 higher than advertised brochure price?",
        a: "Advertised rates divide the base price by the larger Super Built-up figure. When divided strictly by net usable Carpet Area, the effective price per square foot naturally rises in proportion to the loading factor.",
      },
      {
        q: "Does car parking or PLC change my true price per square foot?",
        a: "Yes. Covered car parking (₹4–₹8 Lakhs), floor-rise premiums, Preferential Location Charges (PLC), and club deposits are often billed outside the quoted base rate. Always plug the all-inclusive agreement value into the calculator for an honest comparison.",
      },
    ],
  },

  "home-loan-emi": {
    eyebrow: "Kolkata Mortgage & Interest Planning (2026)",
    heading: "Optimizing Your Home Loan EMI for New Town & Kolkata Properties",
    intro:
      "Home loan interest rates typically sit between 8.35% and 9.15% p.a. across major Indian lenders. Small adjustments in tenure, repo-linked spreads, and early prepayments can save ₹15–₹35 Lakhs over your loan lifecycle.",
    sections: [
      {
        subheading: "1. How Tenure Impacts Total Interest Outgo in Kolkata",
        paragraphs: [
          "During the first 5 to 7 years of a 20-year mortgage, roughly 65%–75% of every EMI services interest rather than principal. Choosing a 25-year tenure lowers the mandatory EMI for eligibility approval, while voluntary annual prepayments shorten your real debt duration dramatically.",
        ],
        bullets: [
          "On a ₹75 Lakh loan at 8.5%, a 20-year tenure requires ₹65,087/month (₹81.2 Lakhs total interest), whereas 15 years requires ₹73,855/month (₹57.9 Lakhs total interest)—saving ₹23.3 Lakhs.",
          "Paying just one extra EMI per year toward principal typically trims a 20-year loan down to ~16.5 years.",
          "Most floating-rate residential loans in India have zero prepayment penalty for individual borrowers under RBI rules.",
        ],
      },
      {
        subheading: "2. Checking APF Approval Before Paying Booking Token",
        paragraphs: [
          "Before paying token money for an apartment in New Town, Rajarhat, or EM Bypass, verify Approved Project Finance (APF) status with SBI, HDFC, or ICICI so bank legal/technical valuation clears without delays.",
        ],
        table: {
          headers: ["Loan Amount", "EMI @ 8.5% (15 Yrs)", "EMI @ 8.5% (20 Yrs)"],
          rows: [
            ["₹50 Lakhs", "₹49,237 / mo", "₹43,391 / mo"],
            ["₹75 Lakhs", "₹73,855 / mo", "₹65,087 / mo"],
            ["₹1.25 Crores", "₹1,23,093 / mo", "₹1,08,478 / mo"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "How much EMI per Lakh applies at 8.5% home loan interest?",
        a: "At 8.5% p.a., the monthly EMI is roughly ₹985 per Lakh for a 15-year tenure, ₹868 per Lakh for a 20-year tenure, and ₹805 per Lakh for a 25-year tenure. Use the quick presets above to compare exact monthly cash flows.",
      },
      {
        q: "Are home loan rates different for under-construction vs ready-to-move flats?",
        a: "Interest rates are usually identical once sanctioned, but for under-construction WBRERA flats in New Town or Rajarhat, banks disburse in construction-linked stages where you pay either Pre-EMI interest on disbursed amounts or full EMI from Day 1.",
      },
      {
        q: "What CIBIL score gives the lowest home loan rate in India?",
        a: "Borrowers with a CIBIL score of 750 or higher generally unlock the lowest bank spreads (often 8.35%–8.60% p.a. depending on RBI repo rates), whereas scores below 700 attract a 0.25%–0.75% risk premium.",
      },
      {
        q: "Does Astittva assist with bank APF verification and sanction coordination?",
        a: "Yes. For every project we advise across New Town, Rajarhat, Salt Lake, and EM Bypass, our desk checks WBRERA registration and coordinates pre-sanction eligibility with major PSU and private banks.",
      },
    ],
  },

  "rent-vs-buy": {
    eyebrow: "Wealth Comparison for Kolkata Residents",
    heading: "Renting vs Buying a Home in New Town, Rajarhat & EM Bypass (2026)",
    intro:
      "Kolkata remains one of India's most affordable metro markets with relatively modest 2.8%–3.8% gross rental yields. Comparing rent inflation against home equity buildup reveals the exact year buying surpasses renting.",
    sections: [
      {
        subheading: "1. Rental Escalation vs Locked Mortgage Principal",
        paragraphs: [
          "Standard residential leases in New Town Action Areas and Salt Lake include a 5%–8% annual or 11-month renewal hike. Over 10 years, a ₹30,000 monthly rent rises past ₹53,000/month with zero ownership equity, whereas a home loan EMI stays anchored to principal amortization.",
        ],
        bullets: [
          "Tenants relocating within Sector V, Action Area I, or Chinar Park also absorb recurring moving fees and 1-month brokerage every 2–3 years.",
          "Owners claim up to ₹2 Lakhs annual deduction on home loan interest under Section 24(b) (Old Tax Regime) plus principal benefits under Section 80C.",
          "Infrastructure catalysts such as Orange Line Metro operationalization along New Town–Airport–EM Bypass accelerate capital growth over 7–10 year horizons.",
        ],
      },
      {
        subheading: "2. Break-Even Holding Horizon Benchmarks",
        paragraphs: [
          "In Greater Kolkata, staying in a property for fewer than 4 years typically favors renting due to 6%–7% upfront West Bengal stamp duty/registration costs, while holding 6+ years strongly favors buying.",
        ],
        table: {
          headers: ["Kolkata Locality", "Avg. 3 BHK Monthly Rent", "Typical Buy Price Range"],
          rows: [
            ["Rajarhat / Chinar Park", "₹22,000 – ₹34,000", "₹60 Lakhs – ₹1.05 Crores"],
            ["New Town (Action Areas I–III)", "₹32,000 – ₹55,000", "₹90 Lakhs – ₹2.20 Crores"],
            ["EM Bypass & Salt Lake", "₹45,000 – ₹85,000+", "₹1.75 Crores – ₹4.50+ Crores"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "How many years do I need to hold a Kolkata flat to beat renting financially?",
        a: "Typically 6 to 8 years. That holding period comfortably absorbs one-time West Bengal stamp duty and registration costs (around 6%–7%) through annual rental savings and conservative 6%–8% property appreciation.",
      },
      {
        q: "Should I rent in New Town and invest in mutual funds instead?",
        a: "Our calculator explicitly models investing your 20% down payment in equity/mutual funds at 9% nominal returns. For long-term residents planning 8–15 year stays, leveraged real estate equity plus rent savings still outperforms pure renting in most scenarios.",
      },
      {
        q: "Does ready-to-move resale save money vs buying under construction?",
        a: "Ready-to-move resale flats eliminate ongoing rent immediately and attract 0% GST, whereas under-construction WBRERA launches offer staggered 3–4 year payment plans and lower initial entry prices.",
      },
      {
        q: "What annual appreciation rate should I assume for New Town or EM Bypass?",
        a: "Using a conservative 6%–7.5% long-term CAGR prevents over-optimistic projections, even though metro-connected corridors have historically outperformed during major transit openings.",
      },
    ],
  },

  "down-payment": {
    eyebrow: "Upfront Liquidity Checklist (West Bengal)",
    heading: "How Much Cash You Actually Need Before Booking a Kolkata Flat",
    intro:
      "First-time homebuyers often budget only the 20% developer down payment and get caught off-guard at possession by statutory West Bengal stamp duty, GST, legal fees, and utility connection deposits.",
    sections: [
      {
        subheading: "1. Breaking Down Cash Required vs Bank Loan Component",
        paragraphs: [
          "Banks sanction home loans strictly against the base property value excluding stamp duty and registration charges. Knowing your full cash outlay prevents forced personal loans or high-cost gold liquidation near registration.",
        ],
        bullets: [
          "Developer Own Contribution: 10% at Agreement for Sale + remaining 10%–15% matched across construction milestones or before disbursement.",
          "Statutory Duties (WB): 6% stamp duty in KMC/NKDA/Bidhannagar municipal areas (7% where applicable by slab rules) + 1% Sub-Registrar office registration fee (check wbregistration.gov.in).",
          "Ancillary Possession Fees: Society sinking fund, 12-month advance maintenance, generator/transformer charge, and advocate title verification.",
        ],
      },
      {
        subheading: "2. Cash Planning Benchmarks by Flat Budget",
        paragraphs: [
          "Below is a realistic liquidity snapshot assuming 20% down payment, ~6.5% statutory duties, and ₹2.5 Lakhs fit-out buffer.",
        ],
        table: {
          headers: ["Property Price", "20% Down Payment", "Est. Total Upfront Cash"],
          rows: [
            ["₹60 Lakhs (Rajarhat 2–3 BHK)", "₹12 Lakhs", "₹18.4 Lakhs (Loan: ₹48L)"],
            ["₹1.00 Crore (New Town 3 BHK)", "₹20 Lakhs", "₹29.0 Lakhs (Loan: ₹80L)"],
            ["₹2.00 Crores (EM Bypass 3–4 BHK)", "₹40 Lakhs", "₹55.5 Lakhs (Loan: ₹1.60Cr)"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Can I take a personal loan to fund my 20% home down payment?",
        a: "Taking a personal loan right before applying for a home loan reduces your home loan eligibility under FOIR checks and adds high 11%–15% interest EMIs. It is far safer to build your down payment through liquid savings or mutual fund redemptions.",
      },
      {
        q: "Do I have to pay the entire 20% down payment on Day 1 for an under-construction project?",
        a: "Usually no. Under WBRERA rules, builders collect up to 10% prior to executing the registered Agreement for Sale, with the remaining own contribution and bank loan tranches released gradually across slab milestones.",
      },
      {
        q: "Are car parking and club membership covered in bank loan calculations?",
        a: "Yes, provided they are explicitly included inside the registered Agreement for Sale cost sheet rather than billed via separate miscellaneous side receipts.",
      },
      {
        q: "How much buffer should I keep for interior woodwork in a new Kolkata apartment?",
        a: "Basic modular kitchen, wardrobes, electrical fixtures, and AC points for a 3 BHK in New Town or Rajarhat typically require ₹4–₹8 Lakhs beyond purchase registration.",
      },
    ],
  },

  "registration-cost": {
    eyebrow: "Directorate of Registration & Stamp Revenue (WB)",
    heading: "West Bengal Stamp Duty, e-Nathikaran Valuation & Deed Costs",
    intro:
      "Every residential property conveyance in Kolkata, New Town, Rajarhat, and Howrah must be registered through West Bengal's Directorate of Registration and Stamp Revenue portal (wbregistration.gov.in) using official e-Nathikaran valuation.",
    sections: [
      {
        subheading: "1. Municipal Corporation vs Panchayat Stamp Duty Rules",
        paragraphs: [
          "Stamp duty in West Bengal varies by local jurisdiction and property market valuation. In Kolkata Municipal Corporation (KMC), Bidhannagar Municipal Corporation (Salt Lake), NKDA (New Town), and Howrah urban limits, urban stamp duty slabs apply, whereas non-municipal gram panchayat pockets in outer Rajarhat or Joka follow rural slabs.",
        ],
        bullets: [
          "Statutory Registration Fee: Uniform 1% across West Bengal on assessed property value.",
          "Urban Jurisdiction Rate: Base 6% stamp duty benchmark for standard urban municipal conveyances (confirm exact value thresholds above ₹1 Crore on wbregistration.gov.in).",
          "Gram Panchayat Rate: Base 5% stamp duty in non-municipal rural mouzas before 1% registration fee.",
        ],
      },
      {
        subheading: "2. Why e-Nathikaran Circle Rate Matters During Registration",
        paragraphs: [
          "Even if your negotiated agreement price is lower, West Bengal stamp duty and the 1% registration fee are calculated on whichever is higher between your Agreement Value and the government e-Nathikaran Market Value.",
        ],
        table: {
          headers: ["Agreement Value", "Urban Stamp + Reg (7%)", "Rural / Panchayat (6%)"],
          rows: [
            ["₹60 Lakhs", "₹4,20,000 + Legal", "₹3,60,000 + Legal"],
            ["₹1.00 Crore", "₹7,00,000 + Legal", "₹6,00,000 + Legal"],
            ["₹2.00 Crores", "₹14,00,000 + Legal", "₹12,00,000 + Legal"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "How do I know whether a Rajarhat property falls under Municipal or Panchayat stamp duty?",
        a: "Rajarhat contains both urban municipal/NKDA stretches and gram panchayat mouzas (e.g., sections of Rajarhat Bishnupur). Astittva checks the exact mouza, JL number, and e-Nathikaran assessment slip before booking.",
      },
      {
        q: "Are there stamp duty concessions for female homebuyers in West Bengal?",
        a: "Unlike states such as Delhi or Maharashtra, West Bengal generally does not offer an automatic gender-based stamp duty rebate; check active notifications on wbregistration.gov.in prior to deed execution.",
      },
      {
        q: "Can registration charges be paid online in Kolkata?",
        a: "Yes. Stamp duty and registration fees are remitted online via West Bengal GRIPS e-Challan integrated with the e-Nathikaran deed submission portal prior to your Sub-Registrar office appointment.",
      },
      {
        q: "What additional legal & mutation expenses occur after Sale Deed registration?",
        a: "Apart from advocate drafting fees and search reports, buyers must apply for municipal assessment mutation with KMC, NKDA, or Bidhannagar Municipal Corporation and update BL&LRO records where applicable.",
      },
    ],
  },

  "stamp-duty-registration": {
    eyebrow: "Directorate of Registration & Stamp Revenue (WB)",
    heading: "West Bengal Stamp Duty & Registration Charges Explained (2026)",
    intro:
      "Understanding exact West Bengal stamp duty and SRO registration fees prevents last-minute funding surprises when registering a flat, plot, or resale home in Kolkata, New Town, Rajarhat, or Salt Lake.",
    sections: [
      {
        subheading: "1. Standard WB Stamp Duty + 1% Registration Breakdown",
        paragraphs: [
          "Under the Indian Stamp Act (West Bengal amendments), buyers pay state Stamp Duty plus a mandatory 1% registration fee calculated on the higher of Agreement Value or e-Nathikaran assessed market value.",
        ],
        bullets: [
          "KMC, Bidhannagar, NKDA & Howrah Urban Limits: Typically 6% Stamp Duty benchmark + 1% Registration Fee (verify high-value threshold notifications at wbregistration.gov.in).",
          "Non-Municipal / Gram Panchayat Mouzas: Typically 5% Stamp Duty + 1% Registration Fee.",
          "Resale vs Primary Properties: Stamp duty and registration apply equally to both builder sales and secondary resale conveyances.",
        ],
      },
      {
        subheading: "2. Step-by-Step e-Nathikaran Registration Checklist",
        paragraphs: [
          "Before booking a Sub-Registrar Office (SRO) slot in Kolkata, Bidhannagar, Barasat, or Alipore, keep all statutory documents prepared alongside GRIPS payment receipts.",
        ],
        table: {
          headers: ["Fee Component", "Urban Rate (Approx.)", "Paid Via"],
          rows: [
            ["WB Stamp Duty", "6% (higher of market/deed value)", "GRIPS / e-Stamping"],
            ["Registration Fee", "1% statutory fee", "GRIPS / e-Nathikaran"],
            ["Advocate, EC & Mutation", "₹15,000 – ₹40,000", "Legal Desk & Municipal Portal"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Does stamp duty in West Bengal apply to the GST component?",
        a: "No. Stamp duty is calculated on the property consideration / market value excluding GST, provided the agreement itemizes GST cleanly.",
      },
      {
        q: "Is Agreement for Sale stamp duty adjusted against the final Sale Deed?",
        a: "In West Bengal, stamp duty already paid on a registered Agreement for Sale can typically be adjusted/set off against the final Conveyance Deed when executed between the same parties—verify exact rules with your registering advocate.",
      },
      {
        q: "How long does Kolkata property registration take at the SRO?",
        a: "Once e-Nathikaran query generation and GRIPS payments clear, physical biometric presentation at the Sub-Registrar office (e.g., DSR North 24 Parganas, ARA Kolkata, or Bidhannagar) usually finishes in 1–2 hours.",
      },
      {
        q: "Do NRIs need to travel to Kolkata in person to register property?",
        a: "If an NRI cannot attend in person, they can execute a registered Special Power of Attorney attested by the Indian Consulate/Embassy and adjudicated in West Bengal.",
      },
    ],
  },

  "property-roi": {
    eyebrow: "Investment Performance Modelling (Kolkata)",
    heading: "Measuring Real Estate ROI Across New Town, Rajarhat & EM Bypass",
    intro:
      "True real estate Return on Investment blends net recurring rental cash flow with long-term capital gains after accounting for stamp duty, brokerage, and furnishing outlays.",
    sections: [
      {
        subheading: "1. Gross Appreciation vs Net Post-Cost CAGR",
        paragraphs: [
          "Headline property gains often ignore the 7%–9% friction cost incurred during purchase (WB stamp duty, registration, and interior fit-outs). Factoring acquisition costs into your denominator yields realistic IRR and Compound Annual Growth Rate (CAGR).",
        ],
        bullets: [
          "Rent Contribution: Net annual rents across New Town Action Area I and Sector V cushion holding costs or offset home loan interest.",
          "Metro Transit Catalysts: Orange Line Metro stations (Chinar Park, New Town, Salt Lake Sector V, Ruby) create multi-year appreciation steps.",
          "Leverage Effect: When financing 75% via an 8.5% mortgage, equity ROI on down payment magnifies during growth phases.",
        ],
      },
      {
        subheading: "2. 7-Year Corridor ROI Benchmark Example",
        paragraphs: [
          "Evaluating an example ₹90 Lakh investment held across a 7-year market cycle in Greater Kolkata shows how rent and appreciation combine.",
        ],
        table: {
          headers: ["Kolkata Segment", "Typical Rental Yield", "Illustrative 7-Yr CAGR Band"],
          rows: [
            ["New Town IT Corridor", "3.6% – 4.6% Gross", "8.5% – 11.5% Total Return"],
            ["Rajarhat Main Road", "3.0% – 3.8% Gross", "7.5% – 10.5% Total Return"],
            ["EM Bypass Luxury High-Rise", "3.2% – 4.2% Gross", "8.0% – 11.0% Total Return"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "What is considered a healthy annual ROI (CAGR) for residential property in Kolkata?",
        a: "Combined rental plus capital appreciation (CAGR) in the 8.5%–11.5% pre-tax range is considered strong for grade-A WBRERA apartments across high-absorption IT and metro corridors.",
      },
      {
        q: "Should I buy ready-to-move or new launches to maximize ROI?",
        a: "Early-stage WBRERA launches from Tier-1 developers often capture builder price escalations across 3–4 construction years, while ready-to-move flats deliver immediate rental income with zero GST.",
      },
      {
        q: "Does holding period affect tax on property ROI?",
        a: "Yes. Selling after 24 months qualifies as Long-Term Capital Gains (LTCG), attracting lower tax rates and opening Section 54 / Section 54EC exemptions.",
      },
      {
        q: "Can Astittva share historical transaction benchmarks by micro-market?",
        a: "Yes. Our advisory team reviews past registered deed ranges and current developer inventory velocity across New Town, Rajarhat, and EM Bypass.",
      },
    ],
  },

  "capital-gains-tax": {
    eyebrow: "Property Exit & Tax Planning (India)",
    heading: "Capital Gains Tax on Kolkata Property Sales & Section 54 Exemptions",
    intro:
      "When selling a residential flat or plot in Kolkata, understanding Long-Term (LTCG) vs Short-Term (STCG) capital gains thresholds helps you preserve wealth legally using Section 54 reinvestments.",
    sections: [
      {
        subheading: "1. 24-Month Holding Rule & Indian LTCG Structure",
        paragraphs: [
          "Immovable property held for more than 24 months qualifies as a Long-Term Capital Asset. Under Union Budget amendments, LTCG on property sales is taxed at 12.5% without indexation (with transitional grandfathering provisions for properties acquired before July 23, 2024).",
        ],
        bullets: [
          "Holding <= 24 Months: Gains are classified as STCG and added directly to your annual income tax slab.",
          "Allowable Deductions: Registered purchase price, West Bengal stamp duty/registration paid at buying, documented capital improvement invoices, and sale brokerage reduce taxable gain.",
          "Verify exact computation with a Chartered Accountant under current Income Tax Act schedules.",
        ],
      },
      {
        subheading: "2. Saving LTCG Tax Under Section 54 & Section 54EC",
        paragraphs: [
          "Homeowners upgrading in New Town, EM Bypass, or South Kolkata can defer or eliminate LTCG liability by reinvesting capital gains within statutory windows.",
        ],
        table: {
          headers: ["Exemption Section", "Eligible Reinvestment", "Timeline Window"],
          rows: [
            ["Section 54", "Purchase/build residential house in India", "1 yr before or 2 yrs after sale (3 yrs build)"],
            ["Section 54EC", "NHAI / REC Capital Gains Bonds (max ₹50L)", "Within 6 months from sale deed date"],
            ["CGAS Account", "Park uninvested gains before ITR filing", "Before July 31 / ITR due date"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Can I reinvest sale proceeds into two Kolkata flats under Section 54?",
        a: "Yes, once in a lifetime, individual taxpayers with capital gains up to ₹2 Crores can reinvest into up to two residential properties in India under Section 54 (subject to prevailing statutory ceilings).",
      },
      {
        q: "What if I sell an inherited flat in South Kolkata or Salt Lake?",
        a: "For inherited property, the holding period includes the original owner's period of ownership, and the cost basis uses the previous owner's original acquisition price (or April 1, 2001 fair market value).",
      },
      {
        q: "How does Buyer TDS (1% under Section 194-IA) work on properties above ₹50 Lakhs?",
        a: "For sales of ₹50 Lakhs or higher, the buyer deducts 1% TDS via Form 26QB before releasing final consideration—this credit reflects directly in the seller's Form 26AS/AIS.",
      },
      {
        q: "Can Astittva help coordinate resale sale and upgrade reinvestment simultaneously?",
        a: "Yes. Our secondary market desk pairs verified buyers for your existing flat with primary or resale upgrade inventory in New Town, Rajarhat, or EM Bypass so timelines align smoothly.",
      },
    ],
  },

  "rental-yield": {
    eyebrow: "Kolkata Rental Cashflow Analysis",
    heading: "Gross vs Net Rental Yield Across Salt Lake Sector V, New Town & Bypass",
    intro:
      "Evaluating a buy-to-let apartment in Greater Kolkata requires looking past gross monthly rent to compute true net cash yield after society maintenance, municipal tax, and tenant turnover.",
    sections: [
      {
        subheading: "1. What Separates Gross Yield from True Net Yield",
        paragraphs: [
          "Gross Rental Yield divides 12 months of rent by total acquisition price (including WB stamp duty). Net Rental Yield subtracts real ownership costs: HOA monthly maintenance, KMC/NKDA/Bidhannagar municipal taxes, landlord repairs, and 2–4 weeks annual vacancy buffer.",
        ],
        bullets: [
          "2 BHK & 3 BHK IT-Proximity Units: High tenant velocity in New Town Action Areas I–II, Siddha Serena, and Sector V keeps vacancy gaps minimal.",
          "Furnished Corporate Leases: Adding modular wardrobes, ACs, and appliances (₹4–₹6 Lakhs) typically raises Kolkata monthly rents by ₹7,000–₹14,000.",
          "11-Month Leave & License Agreements with 5%–7% escalation protect landlord cash flows.",
        ],
      },
      {
        subheading: "2. Monthly Cashflow Benchmarks Across East Kolkata",
        paragraphs: [
          "Comparing standard unfurnished residential yields across key employment zones helps investors target optimal ticket sizes.",
        ],
        table: {
          headers: ["Corridor", "Typical Ticket Size", "Avg. Gross Yield Benchmark"],
          rows: [
            ["Salt Lake Sector V & Surroundings", "₹1.25 Cr – ₹2.20 Cr", "3.8% – 4.8% p.a."],
            ["New Town Action Area I & II", "₹75L – ₹1.60 Cr", "3.5% – 4.5% p.a."],
            ["Rajarhat Main Road", "₹55L – ₹95L", "3.2% – 4.0% p.a."],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Which flat configuration earns the highest rental yield in New Town?",
        a: "Compact 2 BHK and 3 BHK apartments near IT hubs (TCS Gitanjali Park, Biswa Bangla Gate, Sector V, and Metro stations) generate the highest percentage rental yields due to affordability and steady corporate demand.",
      },
      {
        q: "Who pays monthly society maintenance in Kolkata rental apartments?",
        a: "Typically, the landlord quotes rent either excluding society maintenance (tenant pays RWA directly) or sets all-inclusive rent. Always state maintenance responsibility clearly in the rental deed.",
      },
      {
        q: "Is 3.5%–4.5% rental yield good for Kolkata real estate?",
        a: "Yes. Compared to the 2.5%–3.5% Indian metro residential average, New Town and Sector V perform strongly—combining steady monthly rent with long-term capital growth.",
      },
      {
        q: "Do NRI landlords pay tax on Kolkata rental income?",
        a: "Yes, Indian rental income is taxable after a flat 30% standard deduction on net annual value and municipal taxes paid, plus home loan interest deductions where eligible.",
      },
    ],
  },

  "property-appreciation": {
    eyebrow: "Capital Growth & Transit Catalysts (2026–2030)",
    heading: "Infrastructure Drivers Shaping Kolkata Property Appreciation",
    intro:
      "Long-term capital appreciation in Kolkata does not move uniformly—it concentrates sharply around completed metro transit corridors, IT SEZ campuses, and supply-constrained residential neighborhoods.",
    sections: [
      {
        subheading: "1. Four Primary Catalysts Across Greater Kolkata",
        paragraphs: [
          "Over the past decade, properties within 10–15 minutes of operational metro stations or major arterial flyovers outperformed peripheral layouts by 2%–4% annually in compounded appreciation.",
        ],
        bullets: [
          "Orange Line Metro Corridor: Connecting New Garia–Ruby–EM Bypass–New Town Biswa Bangla–Chinar Park to Netaji Subhash Chandra Bose International Airport.",
          "New Town Silicon Valley IT Hub: Multi-acre campuses creating sustained executive housing absorption across Action Areas I, II, and III.",
          "Green Line & Purple Line Expansion: Strengthening Howrah, Salt Lake, and New Alipore–Majerhat commutes.",
        ],
      },
      {
        subheading: "2. Compounding Illustration at 6%, 8% and 10% CAGR",
        paragraphs: [
          "Compounding small differences in corridor quality produces substantial equity gaps over a 10-year holding window on a ₹1 Crore flat.",
        ],
        table: {
          headers: ["Annual Appreciation Rate", "Value After 5 Yrs", "Value After 10 Yrs"],
          rows: [
            ["6.0% CAGR (Conservative)", "₹1.34 Crores", "₹1.79 Crores"],
            ["8.0% CAGR (Growth Corridor)", "₹1.47 Crores", "₹2.16 Crores"],
            ["10.0% CAGR (Transit Catalyst)", "₹1.61 Crores", "₹2.59 Crores"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Which Kolkata corridor has the strongest medium-term appreciation outlook?",
        a: "New Town Action Areas I–III and metro-linked EM Bypass / Chinar Park stretches benefit directly from IT job expansion and Orange Line Metro commissioning, while New Alipore holds strong scarcity-driven value.",
      },
      {
        q: "Does buying from a Grade-A builder affect resale appreciation?",
        a: "Yes. Projects by reputed developers like PS Group, Merlin, Srijan, Ambuja Neotia, Vinayak, or Godrej command superior building maintenance, stronger RWA standards, and higher liquidity when exiting.",
      },
      {
        q: "How does inflation affect real estate appreciation in India?",
        a: "Because construction steel, cement, and urban land input costs track inflation, hard residential assets in high-demand corridors naturally act as an inflation hedge over 7–15 year cycles.",
      },
      {
        q: "Are luxury homes or mid-segment homes appreciating faster in Kolkata?",
        a: "Both segments perform well in specific pockets: ₹60L–₹1.2Cr homes enjoy deep end-user liquidity, whereas ₹2Cr+ branded sky residences along EM Bypass and New Town see scarce competitive supply.",
      },
    ],
  },

  "area-conversion": {
    eyebrow: "West Bengal Land Measurement Reference",
    heading: "Converting Cottah, Bigha, Chatak & Sq. Ft. in Kolkata Real Estate",
    intro:
      "Land deeds, Porcha mutation extracts, and residential plot listings in Rajarhat, Joka, and New Town regularly use traditional Bengal land units like Cottah (Katha), Bigha, and Chatak alongside metric Square Meters.",
    sections: [
      {
        subheading: "1. Standard West Bengal Regional Conversion Factors",
        paragraphs: [
          "Unlike Bihar or Assam where Katha values vary by district, West Bengal follows the standardized Bengal land measurement convention used across Kolkata, North 24 Parganas (Rajarhat/Barasat), South 24 Parganas (Joka/Baruipur), and Howrah.",
        ],
        bullets: [
          "1 Chatak = 45 Square Feet (exact benchmark across West Bengal revenue records).",
          "1 Cottah / Katha = 16 Chataks = 720 Square Feet (approx. 66.89 Square Meters).",
          "1 Bigha = 20 Cottahs = 14,400 Square Feet (~0.3306 Acre).",
          "1 Acre = 43,560 Square Feet = 60.5 Cottahs (~3.025 Bighas).",
        ],
      },
      {
        subheading: "2. Reading Project Land Area vs Apartment Carpet Area",
        paragraphs: [
          "Brochures often quote total gated community land size in Cottahs or Acres (e.g., 80 Cottah = 1.32 Acres, 30 Cottah = 21,600 sq.ft.), while individual flat sizes use Square Feet.",
        ],
        table: {
          headers: ["Bengal Unit", "Equivalent Sq. Ft.", "Equivalent Metric / Acres"],
          rows: [
            ["1 Cottah (Katha)", "720 sq.ft.", "66.89 sq.m."],
            ["5 Cottahs (Typical Villa Plot)", "3,600 sq.ft.", "334.45 sq.m."],
            ["1 Bigha (20 Cottah)", "14,400 sq.ft.", "0.3306 Acre"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "How many square feet make 1 Cottah (Katha) in Kolkata and West Bengal?",
        a: "In West Bengal, 1 Cottah (also spelled Katha) equals exactly 720 square feet, or 80 square yards (Gaj). Therefore, a 3 Cottah residential plot measures 2,160 square feet.",
      },
      {
        q: "How many Cottahs equal 1 Acre in New Town or Rajarhat?",
        a: "One Acre equals 43,560 square feet. Dividing by 720 sq.ft. gives exactly 60.5 Cottahs per Acre (or 3.025 West Bengal Bighas).",
      },
      {
        q: "Why do Rajarhat land documents mention Satak / Decimal alongside Cottah?",
        a: "West Bengal LR/RS Porcha land records express parcels in Decimals (Satak), where 1 Decimal equals 435.6 square feet (100 Decimals = 1 Acre), roughly 0.605 Cottah.",
      },
      {
        q: "Is Square Yards (Gaj) used in Kolkata apartments?",
        a: "Square Yards (1 Sq.Yd. = 9 Sq.Ft.) is primarily used in North/West India plots, while Kolkata developers and SRO deeds universally measure apartments in Square Feet and plots in Cottah/Bigha/Decimal.",
      },
    ],
  },

  "construction-cost": {
    eyebrow: "Bungalow & Villa Build Budgeting (West Bengal)",
    heading: "2026 House Construction Cost Per Sq. Ft. in Kolkata & Rajarhat",
    intro:
      "Planning to build an independent home on a residential plot in Rajarhat, New Town, or Joka? Material grades, soil piling depth, and NKDA/KMC approval fees determine your real per-square-foot construction outlay.",
    sections: [
      {
        subheading: "1. Breakdown of Civil, Finishing & MEP Costs",
        paragraphs: [
          "Across Greater Kolkata in 2026, turnkey G+1 or G+2 residential construction ranges from ~₹1,750/sq.ft. for functional standard specifications up to ₹2,350–₹3,200+/sq.ft. for luxury marble, UPVC/aluminium double-glazing, and concealed VRV HVAC.",
        ],
        bullets: [
          "Structure & Civil Work (~55%): Soil testing, PCC/RCC footing or piling, TMT bar reinforcement, AAC blocks/bricks, and waterproofing.",
          "Architectural Finishes (~30%): Vitrified/marble flooring, kitchen counters, exterior weather-coat paint, doors, and railing.",
          "MEP Systems (~15%): Concealed FRLS wiring, modular switchgear, Jaquar/Kohler sanitaryware, rainwater harvesting, and overhead tanks.",
        ],
      },
      {
        subheading: "2. Special Kolkata Soil & Sanction Cost Factors",
        paragraphs: [
          "Plot owners near wetlands, East Kolkata, or soft-soil Rajarhat stretches often require deeper pile foundations, adding 8%–12% to structural costs alongside NKDA/KMC plan sanction fees.",
        ],
        table: {
          headers: ["Build Specification Grade", "Est. Rate / Sq.Ft.", "3,600 Sq.Ft. G+1 Estimate"],
          rows: [
            ["Standard Functional", "₹1,750 / sq.ft.", "₹63.0 Lakhs"],
            ["Premium Residential", "₹2,350 / sq.ft.", "₹84.6 Lakhs"],
            ["Ultra Luxury Custom Villa", "₹3,200+ / sq.ft.", "₹1.15+ Crores"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Does ₹2,350 per sq.ft. cover boundary walls, boring, and municipal approvals?",
        a: "Standard turnkey square-foot quotes usually exclude municipal plan sanction fees, CESC/WBSEDCL transformer deposits, deep borewells, boundary walls, and external landscaping—always budget an extra 10%–12%.",
      },
      {
        q: "How much FAR (Floor Area Ratio) is allowed on a Kolkata or New Town plot?",
        a: "Permissible FAR depends on front road width, plot size, and governing rules (NKDA Building Rules in New Town or KMC Building Rules inside Kolkata), typically permitting 1.75 to 2.50+ FAR on residential plots.",
      },
      {
        q: "Should I compare independent villa construction against gated villa projects?",
        a: "Yes. Projects like Newtown Villa or gated plot townships handle clubhouses, 24x7 security, sewage treatment, and municipal approvals upfront, saving significant personal supervision time.",
      },
      {
        q: "How long does constructing a 3,500 sq.ft. G+1 house take in Kolkata?",
        a: "Typically 12 to 16 months from municipal sanction approval to interior handover, factoring monsoon scheduling (June–September) during exterior waterproofing and plastering phases.",
      },
    ],
  },

  "brokerage": {
    eyebrow: "WBRERA Advisory & Fee Transparency",
    heading: "Primary 0% Buyer Brokerage vs Secondary Resale Fees in Kolkata",
    intro:
      "Understanding how real estate advisory fees work in West Bengal protects buyers and sellers from hidden charges—especially distinguishing zero-brokerage developer mandates from secondary resale advisory.",
    sections: [
      {
        subheading: "1. Direct Builder Inventory vs Resale Market Norms",
        paragraphs: [
          "Always confirm brokerage terms in writing before site visits or token cheques. Under WBRERA (Astittva Reg. No. WBRERA/A/NOR/2026/001132), authorized channel consultants maintain clear statutory fee disclosures.",
        ],
        bullets: [
          "Primary Under-Construction / Developer Flats: Buyers typically pay 0% buyer brokerage when booking verified developer projects through an authorized WBRERA partner.",
          "Secondary Resale Flats & Houses: Standard Kolkata market fee is 1%–2% of finalized sale price (+ mandatory 18% GST on services).",
          "Residential & Commercial Rentals: Customary lease fee equals 1 month's rent (+ 18% GST where applicable) upon lease execution.",
        ],
      },
      {
        subheading: "2. What Legitimate Advisory Services Include",
        paragraphs: [
          "A genuine real estate consultancy handles regulatory due diligence and conveyance logistics—not simply unlocking an apartment door.",
        ],
        table: {
          headers: ["Transaction Type", "Standard Fee Benchmark", "Core Advisory Scope"],
          rows: [
            ["Primary Builder Projects", "0% from Buyer (Developer mandate)", "Site visits, WBRERA check, APF loan help"],
            ["Secondary Resale Flats", "1% – 2% (+ 18% GST)", "30-yr EC/title audit, valuation, SRO deed"],
            ["Rental Lease", "1 Month Rent (+ 18% GST)", "KYC vetting, Leave & License registration"],
          ],
        },
      },
    ],
    faqs: [
      {
        q: "Do homebuyers pay brokerage to Astittva on new builder projects in Kolkata?",
        a: "No. On primary WBRERA-verified developer projects across New Town, Rajarhat, Salt Lake, EM Bypass, and South Kolkata, Astittva provides direct builder pricing with 0% buyer brokerage and free accompanied site visits.",
      },
      {
        q: "Why is 18% GST added on real estate brokerage invoices?",
        a: "Under Indian GST law, registered real estate consultancy and brokerage firms with turnover above threshold must charge 18% GST (SAC 997222) on top of professional commission fees.",
      },
      {
        q: "Is brokerage calculated before or after West Bengal stamp duty?",
        a: "Brokerage applies strictly to the agreed property consideration value (or monthly rent), never on stamp duty, registration charges, or maintenance deposits.",
      },
      {
        q: "How can I verify if a Kolkata property consultant is WBRERA registered?",
        a: "You can search the agent's registration number (e.g., Astittva Marketing's WBRERA/A/NOR/2026/001132) directly on the official West Bengal RERA portal at rera.wb.gov.in.",
      },
    ],
  },
};
