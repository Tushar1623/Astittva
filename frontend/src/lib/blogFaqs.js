/**
 * Pure Blog FAQ Extractor & Contextual Kolkata Real Estate FAQ Generator.
 * No external imports so both React runtime (BlogDetailPage.jsx) and Node
 * build scripts (prerender_routes.js) execute the exact same FAQ + JSON-LD logic.
 */

function stripHtmlTags(raw) {
  return String(raw || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;|&mdash;/g, "-")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\s+/g, " ")
    .trim();
}

export function extractInlineFaqsFromHtml(bodyHtml) {
  if (!bodyHtml || typeof bodyHtml !== "string") return [];
  const headingMatch = bodyHtml.match(/<h([23])\b[^>]*>[^<]*(?:frequently\s+asked\s+questions|faqs?)[^<]*<\/h\1>/i);
  if (!headingMatch || headingMatch.index == null) return [];

  const tailHtml = bodyHtml.slice(headingMatch.index + headingMatch[0].length);
  const nextSectionStop = tailHtml.search(/<h2\b[^>]*>(?!.*?\?)/i);
  const faqRegion = nextSectionStop > 0 ? tailHtml.slice(0, nextSectionStop) : tailHtml;

  const extracted = [];
  // Pattern 1: <h3>Question</h3><p>Answer</p> (or <div/ul>)
  const h3Pattern = /<h([34])\b[^>]*>([\s\S]*?)<\/h\1>\s*<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let m;
  while ((m = h3Pattern.exec(faqRegion)) !== null) {
    const q = stripHtmlTags(m[2]);
    const a = stripHtmlTags(m[3]);
    if (q.length >= 10 && a.length >= 20) {
      extracted.push({ q, a });
    }
  }

  // Pattern 2: <p><strong>Question?</strong><br/>Answer</p> or consecutive <p>
  if (extracted.length < 3) {
    const strongParaPattern = /<p\b[^>]*>\s*(?:<strong>|<b>)([\s\S]*?)(?:<\/strong>|<\/b>)(?:<br\s*\/?>|\s)*([\s\S]*?)<\/p>/gi;
    while ((m = strongParaPattern.exec(faqRegion)) !== null) {
      const q = stripHtmlTags(m[1]).replace(/^Q\s*\d*[:.\-]\s*/i, "");
      const a = stripHtmlTags(m[2]).replace(/^A\s*\d*[:.\-]\s*/i, "");
      if (q.length >= 10 && a.length >= 20 && !extracted.some((item) => item.q === q)) {
        extracted.push({ q, a });
      }
    }
  }

  // Pattern 3: <div class="faq-question">...</div><div class="faq-answer">...</div>
  if (extracted.length < 3) {
    const classFaqPattern = /<(?:div|h3|h4|p)\b[^>]*class\s*=\s*["'][^"']*faq[-_]?question[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|h3|h4|p)>\s*<(?:div|p)\b[^>]*class\s*=\s*["'][^"']*faq[-_]?answer[^"']*["'][^>]*>([\s\S]*?)<\/(?:div|p)>/gi;
    while ((m = classFaqPattern.exec(faqRegion)) !== null) {
      const q = stripHtmlTags(m[1]).replace(/^Q\s*\d*[:.\-]\s*/i, "");
      const a = stripHtmlTags(m[2]).replace(/^A\s*\d*[:.\-]\s*/i, "");
      if (q.length >= 10 && a.length >= 20 && !extracted.some((item) => item.q === q)) {
        extracted.push({ q, a });
      }
    }
  }

  return extracted.slice(0, 6);
}

const TOPIC_FAQ_POOLS = [
  {
    keywords: ["rera", "wbrera"],
    faqs: [
      {
        q: "How can homebuyers verify a project's WBRERA registration in West Bengal?",
        a: "Visit the official West Bengal Real Estate Regulatory Authority portal at rera.wb.gov.in, search by project name, district (such as Kolkata or North 24 Parganas), or promoter, and verify the WBRERA registration number, approved completion date, and sanctioned drawings.",
      },
      {
        q: "What should I verify about a real estate agent under WBRERA?",
        a: "Confirm that your property consultant holds a valid WBRERA Real Estate Agent certificate. Astittva Marketing operates in New Town, Kolkata under WBRERA Registration No. WBRERA/A/NOR/2026/001132.",
      },
      {
        q: "Does WBRERA cover ongoing and pre-possession apartments in Kolkata?",
        a: "Yes. Registered residential and commercial developments above statutory area/unit thresholds fall under WBRERA rules covering carpet-area disclosure, escrow deposits, and possession timelines.",
      },
    ],
  },
  {
    keywords: ["stamp-duty", "stamp duty", "registration", "igr", "e-nathikaran", "land-valuation"],
    faqs: [
      {
        q: "What are the prevailing West Bengal stamp duty and registration charges?",
        a: "In municipal corporation and notified urban areas (such as KMC, Bidhannagar, and New Town), standard stamp duty is 6% for properties up to Rs 1 Crore and 7% above Rs 1 Crore, plus a 1% statutory registration fee. In gram panchayat areas, stamp duty is 5% up to Rs 1 Crore and 6% above Rs 1 Crore. Always confirm prevailing rebates at wbregistration.gov.in.",
      },
      {
        q: "Is West Bengal stamp duty calculated on agreement value or market valuation?",
        a: "Stamp duty and registration fees are assessed on whichever is higher between the declared agreement value and the government e-Nathikaran assessed market value.",
      },
      {
        q: "Can stamp duty and registration fees be paid online via IGR West Bengal?",
        a: "Yes. West Bengal uses GRIPS e-challan integrated through wbregistration.gov.in (e-Nathikaran) alongside e-stamp duty verification before your scheduled Sub-Registrar office execution.",
      },
    ],
  },
  {
    keywords: ["emi", "home-loan", "home loan", "repo", "rent-vs-buy", "rent vs buy"],
    faqs: [
      {
        q: "How much monthly salary should ideally go toward home loan EMI in Kolkata?",
        a: "Indian banks typically assess loan eligibility so that total EMIs stay within 40% to 50% of net monthly household income (FOIR), while financial planners recommend keeping housing EMI around 35% to 40% for comfortable cash flow.",
      },
      {
        q: "How do banks evaluate builder projects before approving home loans?",
        a: "Leading lenders issue Approved Project Financial (APF) clearance after checking WBRERA registration, mother deeds, sanctioned plans, and non-encumbrance certificates before disbursing construction-linked tranches.",
      },
      {
        q: "Are there hidden costs over and above the flat agreement value when budgeting?",
        a: "Yes. Buyers should budget roughly 7% to 8% for West Bengal stamp duty and registration, plus applicable GST on under-construction flats, PLC/floor rise, clubhouse charges, and initial society maintenance deposits.",
      },
    ],
  },
  {
    keywords: ["nri", "power-of-attorney", "resale", "khatian", "mutation", "kmc", "shali", "aramya", "plot", "land"],
    faqs: [
      {
        q: "What legal title checks are essential before buying resale flats or land in Kolkata?",
        a: "Always obtain a 30-year chain of title, Form 15/16 non-encumbrance certificate (EC), Porcha / Record of Rights (RoR) Khatian check on banglarbhumi.gov.in, sanctioned municipal plans, and seller KMC/NKDA mutation records.",
      },
      {
        q: "What is the risk with unconverted Shali or agricultural land plots near Rajarhat?",
        a: "Residential construction on unconverted Shali (agricultural) land is unlawful without formal conversion certification under West Bengal land laws. Always inspect the BL&LRO conversion order (Vastu status) and clear mouza records.",
      },
      {
        q: "Can Astittva assist NRIs and outstation buyers with documentation and site visits?",
        a: "Yes. Astittva Marketing (WBRERA/A/NOR/2026/001132) coordinates virtual walkthroughs, 30-year EC/title checks, bank loan paperwork, Power of Attorney documentation guidance, and Sub-Registrar scheduling.",
      },
    ],
  },
  {
    keywords: ["new-town", "newtown", "rajarhat", "em-bypass", "salt-lake", "sector-v", "metro", "airport", "chinar-park", "new-alipore"],
    faqs: [
      {
        q: "Which Kolkata corridors see strong end-user and IT-driven housing demand in 2026?",
        a: "New Town (Action Areas I, II, III), Rajarhat, Salt Lake Sector V, and EM Bypass attract strong demand anchored by IT parks, Biswa Bangla Sarani, Netaji Subhash Chandra Bose International Airport, and expanding Orange Line & Green Line Metro connectivity.",
      },
      {
        q: "What are indicative apartment prices per sq.ft. across New Town, Rajarhat, and EM Bypass?",
        a: "Indicative 2026 pricing typically spans ₹5,200–₹7,800/sq.ft. along Rajarhat growth pockets, ₹6,200–₹9,500/sq.ft. across New Town Action Areas, and ₹11,500–₹17,500/sq.ft. on EM Bypass luxury developments, varying by tower, floor, and specification.",
      },
      {
        q: "How does Astittva charge homebuyers for accompanied site visits and RERA checks?",
        a: "Astittva Marketing charges 0% buyer brokerage on WBRERA-verified primary developer bookings while providing full site visit coordination, carpet-area comparisons, and e-Nathikaran / WBRERA due diligence.",
      },
    ],
  },
];

const DEFAULT_BLOG_FAQS = [
  {
    q: "How does Astittva Marketing verify property listings in Kolkata?",
    a: "Operating from New Town under WBRERA Registration No. WBRERA/A/NOR/2026/001132, Astittva verifies WBRERA registration certificates, 30-year chain of title, non-encumbrance certificates (EC), and municipal sanctions (KMC/NKDA) before shortlisting projects.",
  },
  {
    q: "Do buyers pay brokerage on new developer apartments booked through Astittva?",
    a: "No. Primary WBRERA developer project advisories, accompanied site visits, and cost sheet comparisons carry 0% buyer brokerage.",
  },
  {
    q: "Where is Astittva Marketing located for private buyer consultations?",
    a: "Our advisory office is at PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata 700136. You can also reach our desk at +91 92303 74700 or admin@astittva.in.",
  },
];

export function extractOrBuildBlogFaqs(blog = {}) {
  const body = blog?.body || "";
  const inlineFaqs = extractInlineFaqsFromHtml(body);
  if (inlineFaqs.length >= 3) {
    return { faqs: inlineFaqs, hasInlineFaqSection: true };
  }

  const haystack = `${blog?.slug || ""} ${blog?.title || ""} ${blog?.short_description || ""}`.toLowerCase();
  const picked = [];
  for (const pool of TOPIC_FAQ_POOLS) {
    if (pool.keywords.some((kw) => haystack.includes(kw))) {
      for (const item of pool.faqs) {
        if (!picked.some((existing) => existing.q === item.q)) {
          picked.push(item);
        }
      }
      if (picked.length >= 4) break;
    }
  }

  for (const item of DEFAULT_BLOG_FAQS) {
    if (picked.length >= 4) break;
    if (!picked.some((existing) => existing.q === item.q)) {
      picked.push(item);
    }
  }

  return { faqs: picked.slice(0, 4), hasInlineFaqSection: false };
}
