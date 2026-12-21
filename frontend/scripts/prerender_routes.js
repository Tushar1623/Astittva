/**
 * Purpose: Post-build static prerenderer generating SEO-ready `<route>/index.html` snapshots in `frontend/build/`.
 * Inputs: `frontend/build/index.html` template, local/Render API (or `seedProperties.json` / `seedBlogs.json` fallback).
 * Writes to source: No (writes compiled HTML snapshots into `frontend/build/` only).
 * Writes to DB: No.
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const https = require("https");
const vm = require("vm");
const { cleanupStaleHtml } = require("./cleanup_build_html");

const SITE_DOMAIN = "https://astittva.in";
const BRAND_SUFFIX = " | Astittva";
const OG_IMAGE = "https://astittva.in/og-image.png";
const BRAND_LOGO_URL = "https://astittva.in/images/brand-logo.png";

function loadExportedData(relPath, exportName) {
  try {
    const abs = path.resolve(__dirname, relPath);
    if (!fs.existsSync(abs)) return null;
    const raw = fs
      .readFileSync(abs, "utf8")
      .replace(/^\s*export\s+const\s+/gm, "var ")
      .replace(/^\s*export\s+default\s+/gm, "var __default__ = ");
    const sandbox = {};
    vm.runInNewContext(raw, sandbox);
    return sandbox[exportName] || null;
  } catch (err) {
    console.warn(`[Pre-renderer] Could not load ${exportName} from ${relPath}:`, err.message);
    return null;
  }
}

const HOMEPAGE_FAQS = [
  {
    q: "What services do Astittva Marketing real estate consultants provide in Kolkata?",
    a: "Astittva Marketing (WBRERA Reg. No. WBRERA/A/NOR/2026/001132) acts as a buyer and seller real estate consultant across New Town, Rajarhat, EM Bypass, Salt Lake, and South Kolkata. We schedule accompanied site visits, verify project approvals on the WBRERA portal, run 30-year title deed and encumbrance certificate (EC) checks, and handle resale price negotiation, agreement drafting, and registration.",
  },
  {
    q: "How does Astittva verify property legal title and WBRERA compliance?",
    a: "Every development represented by Astittva undergoes comprehensive regulatory diligence before being shortlisted. We independently verify project registration numbers on the official West Bengal RERA (WBRERA) portal. Our legal team inspects sanctioned architectural blueprints and confirms municipal mutation status with KMC or NKDA. We also review 30-year mother deeds at local registry offices to verify unencumbered freehold title.",
  },
  {
    q: "What are the prevailing stamp duty and property registration rates in West Bengal?",
    a: "In West Bengal, standard stamp duty on a conveyance is 6% for properties valued up to ₹1 Crore and 7% above ₹1 Crore in municipal corporation, municipality, and notified areas. In gram panchayat areas, stamp duty is 5% up to ₹1 Crore and 6% above ₹1 Crore. A mandatory 1% statutory registration fee applies across the state. Stamp duty is calculated on whichever is higher between the agreement value and the official e-Nathikaran market value (confirm current slabs at wbregistration.gov.in).",
  },
  {
    q: "Which Kolkata micro-markets offer strong capital appreciation and rental yield?",
    a: "New Town (Action Areas I-III) quotes Rs 6,200 to Rs 9,500 per sq.ft. with 3.0% to 4.2% indicative rental yield, Rajarhat spans Rs 5,200 to Rs 7,800 per sq.ft., EM Bypass ranges Rs 11,500 to Rs 17,500 per sq.ft., and New Alipore ranges Rs 12,500 to Rs 19,500 per sq.ft. (Indicative 2026 market ranges; exact rates vary by tower, floor rise & RERA phase.)",
  },
  {
    q: "Does Astittva Marketing handle secondary market resale properties in Kolkata?",
    a: "Yes, Astittva maintains a specialized secondary market resale desk for buyers and sellers across Kolkata. Our advisors conduct exhaustive 30-year title searches, non-encumbrance certificate reviews, and comparative market valuations. We also handle price negotiations, sale agreement drafting, and municipal mutation updates for a smooth handover.",
  },
];

const LOCATIONS_DATA_PARSED = loadExportedData("../src/data/locationsData.js", "LOCATIONS_DATA") || {};
const AGENT_PAGES_PARSED = loadExportedData("../src/data/agentPages.js", "AGENT_PAGE_LIST") || [];
const SEO_OVERRIDES_BLOGS = loadExportedData("../src/data/seoOverrides.js", "BLOG_SEO_OVERRIDES") || {};
const BLOG_TITLE_OVERRIDES_PARSED = loadExportedData("../src/data/blogTitleOverrides.js", "BLOG_TITLE_OVERRIDES") || {};
const SEO_OVERRIDES_CALCS = loadExportedData("../src/data/seoOverrides.js", "CALCULATOR_SEO_OVERRIDES") || {};
const CALCULATOR_GUIDES_PARSED = loadExportedData("../src/data/calculatorGuides.js", "CALCULATOR_GUIDES") || {};
const REVIEWS_SEO_PARSED = loadExportedData("../src/data/reviewsData.js", "REVIEWS_PAGE_SEO") || {};
const REVIEWS_TRUST_HIGHLIGHTS = loadExportedData("../src/data/reviewsData.js", "VERIFIED_TRUST_HIGHLIGHTS") || [];
const REVIEWS_WORKFLOWS = loadExportedData("../src/data/reviewsData.js", "CLIENT_STORY_WORKFLOWS") || [];
const PROJECT_ENRICHMENTS_PARSED = loadExportedData("../src/data/projectEnrichments.js", "PROJECT_ENRICHMENTS") || {};
const CHINAR_PARK_BLOG_SLUG = loadExportedData("../src/data/blogEnhancements.js", "CHINAR_PARK_BLOG_SLUG") || "kolkata-metro-chinar-park-crossing-rajarhat-new-town-connectivity";
const WB_REGISTRATION_BLOG_SLUG = loadExportedData("../src/data/blogEnhancements.js", "WB_REGISTRATION_BLOG_SLUG") || "stamp-duty-registration-charges-west-bengal";
const REDUNDANT_WBRERA_REDIRECTS = loadExportedData("../src/data/blogEnhancements.js", "REDUNDANT_WBRERA_REDIRECTS") || {};
const WBRERA_PAIR_SLUGS = loadExportedData("../src/data/blogEnhancements.js", "WBRERA_PAIR_SLUGS") || {};
const CHINAR_PARK_CURATED_FLATS = loadExportedData("../src/data/blogEnhancements.js", "CHINAR_PARK_CURATED_FLATS") || [];
const WB_STAMP_DUTY_SUMMARY_2026 = loadExportedData("../src/data/blogEnhancements.js", "WB_STAMP_DUTY_SUMMARY_2026") || null;
const EM_BYPASS_COMPARISON_SNAPSHOT = loadExportedData("../src/data/blogEnhancements.js", "EM_BYPASS_COMPARISON_SNAPSHOT") || [];
const FOR_DEVELOPERS_SEO_PARSED = loadExportedData("../src/data/forDevelopersData.js", "FOR_DEVELOPERS_SEO") || {};
const FOR_DEVELOPERS_DATA_PARSED = loadExportedData("../src/data/forDevelopersData.js", "FOR_DEVELOPERS_DATA") || {};

function escapeHtml(val) {
  return String(val == null ? "" : val)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function sanitizeStaticBlogBody(rawHtml) {
  if (!rawHtml || typeof rawHtml !== "string") return "";
  return rawHtml
    .replace(/^\s*```(?:html|markdown|md)?\s*\r?\n?/i, "")
    .replace(/\r?\n?\s*```\s*$/i, "")
    .replace(/<!DOCTYPE\b[^>]*>/gi, "")
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, "")
    .replace(/<\/?(?:html|body)\b[^>]*>/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/<(main|header|footer)(\s[^>]*)?>/gi, (_, _tag, attrs) => `<div${attrs || ""}>`)
    .replace(/<\/(main|header|footer)\s*>/gi, "</div>")
    .replace(/<h1(\b[^>]*)?>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");
}

function loadPropertySeoHelpers() {
  const abs = path.resolve(__dirname, "../src/lib/propertySeo.js");
  const raw = fs
    .readFileSync(abs, "utf8")
    .replace(/^\s*export\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+const\s+/gm, "const ");
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(
    `${raw}\nmodule.exports = { isObjectIdHex, isCleanPropertySlug, buildPropertySlug, assignDeterministicPropertySlugs, formatPropertyTitleName, formatCleanAreaName, formatBhkSummary, formatTitlePriceToken, formatPropertySeoTitle, formatPropertySeoDescription, formatPropertyAreaDisplay, formatPropertyLocationDisplay, formatPropertyPriceDisplay, getLocalityBreadcrumbTarget };`,
    sandbox
  );
  return sandbox.module.exports;
}

function loadBlogFaqsHelpers() {
  const abs = path.resolve(__dirname, "../src/lib/blogFaqs.js");
  const raw = fs
    .readFileSync(abs, "utf8")
    .replace(/^\s*export\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+const\s+/gm, "const ");
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(
    `${raw}\nmodule.exports = { extractInlineFaqsFromHtml, extractOrBuildBlogFaqs };`,
    sandbox
  );
  return sandbox.module.exports;
}

function loadBlogSeoHelpers() {
  const abs = path.resolve(__dirname, "../src/lib/blogSeo.js");
  const raw = fs
    .readFileSync(abs, "utf8")
    .replace(/^\s*export\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+const\s+/gm, "const ");
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(
    `${raw}\nmodule.exports = { compressSeoTitleWithoutEllipsis, formatBlogSeoTitle };`,
    sandbox
  );
  return sandbox.module.exports;
}

const PROPERTY_SEO = loadPropertySeoHelpers();
const BLOG_FAQS = loadBlogFaqsHelpers();
const BLOG_SEO = loadBlogSeoHelpers();

function getOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": `${SITE_DOMAIN}/#organization`,
    name: "Astittva Marketing",
    legalName: "Astittva Marketing Private Limited",
    alternateName: "Astittva Marketing Pvt Ltd",
    url: SITE_DOMAIN,
    logo: BRAND_LOGO_URL,
    image: OG_IMAGE,
    identifier: "WBRERA/A/NOR/2026/001132",
    hasCredential: {
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "Real Estate Agent Registration",
      name: "WBRERA Real Estate Agent Registration Certificate",
      recognizedBy: {
        "@type": "GovernmentOrganization",
        name: "West Bengal Real Estate Regulatory Authority",
        url: "https://rera.wb.gov.in",
      },
      validIn: {
        "@type": "AdministrativeArea",
        name: "West Bengal",
      },
    },
    description:
      "Astittva Marketing is a registered real estate consultancy and property advisory firm in Kolkata (WBRERA/A/NOR/2026/001132), specializing in residential and commercial investments in New Town, Rajarhat, and Salt Lake.",
    telephone: "+91-9230374700",
    email: "admin@astittva.in",
    priceRange: "₹₹₹₹",
    currenciesAccepted: "INR",
    address: {
      "@type": "PostalAddress",
      streetAddress: "PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara",
      addressLocality: "New Town, Kolkata",
      addressRegion: "West Bengal",
      postalCode: "700136",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 22.6214,
      longitude: 88.4552,
    },
    areaServed: [
      "Kolkata",
      "New Town",
      "Rajarhat",
      "EM Bypass",
      "South Kolkata",
      "Salt Lake",
      "Howrah",
      "New Alipore",
      "Action Area I",
      "Action Area II",
      "Action Area III",
    ].map((area) => ({ "@type": "AdministrativeArea", name: area })),
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "10:00",
        closes: "19:00",
      },
    ],
    sameAs: [
      "https://www.instagram.com/astittvamarketing/",
      "https://www.facebook.com/astittvamarketing",
      "https://www.linkedin.com/company/astittvamarketing/",
    ],
  };
}

function getWebSiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_DOMAIN}/#website`,
    url: SITE_DOMAIN,
    name: "Astittva Marketing",
    description: "Luxury Real Estate Advisory & Property Consultants in Kolkata",
    publisher: { "@id": `${SITE_DOMAIN}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_DOMAIN}/properties?location={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
    inLanguage: "en-IN",
  };
}

function buildBreadcrumbSchema(items = []) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => {
      const rawPath = item.path || "/";
      const cleanPath = rawPath === "/" ? "/" : `/${rawPath.replace(/^\/+|\/+$/g, "")}`;
      return {
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: rawPath.startsWith("http") ? rawPath : `${SITE_DOMAIN}${cleanPath}`,
      };
    }),
  };
}

function buildFaqSchema(faqs = []) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}

function resolvePrerenderAssetUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return OG_IMAGE;
  if (rawUrl.startsWith("http")) return rawUrl;
  return `${SITE_DOMAIN}${rawUrl.startsWith("/") ? rawUrl : `/${rawUrl}`}`;
}

function buildSchemasForPage(page, canonicalUrl, finalDesc) {
  const cleanRel = (page.path || "/").replace(/^\/+|\/+$/g, "");
  const normPath = cleanRel ? `/${cleanRel}` : "/";

  if (normPath === "/") {
    return [
      getOrganizationSchema(),
      getWebSiteSchema(),
      buildBreadcrumbSchema([{ name: "Home", path: "/" }]),
      buildFaqSchema(HOMEPAGE_FAQS),
    ];
  }

  if (page.type === "agent") {
    return [
      getOrganizationSchema(),
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: page.areaName || page.h1, path: normPath },
      ]),
      ...(page.faqs && page.faqs.length > 0 ? [buildFaqSchema(page.faqs)] : []),
    ];
  }

  if (page.type === "blog") {
    const b = page.blog || {};
    const blogSchema = {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: b.title || page.h1,
      description: finalDesc,
      image: resolvePrerenderAssetUrl(b.featured_image),
      datePublished: b.publish_date || b.created_at || "2026-01-01T00:00:00Z",
      dateModified: b.updated_at || b.publish_date || b.created_at || "2026-01-01T00:00:00Z",
      author: {
        "@type": "Organization",
        name: b.author || "Astittva Editorial",
        url: `${SITE_DOMAIN}/about`,
      },
      publisher: {
        "@type": "Organization",
        name: "Astittva Marketing",
        url: SITE_DOMAIN,
        logo: { "@type": "ImageObject", url: BRAND_LOGO_URL },
      },
      mainEntityOfPage: canonicalUrl,
    };
    const { faqs: blogFaqs } = BLOG_FAQS.extractOrBuildBlogFaqs(b);
    const blogSchemas = [
      blogSchema,
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Blogs", path: "/blogs" },
        { name: b.title || page.h1, path: normPath },
      ]),
    ];
    if (blogFaqs.length > 0) {
      blogSchemas.push(buildFaqSchema(blogFaqs));
    }
    return blogSchemas;
  }

  if (normPath.startsWith("/locations/")) {
    const locSlug = normPath.replace("/locations/", "");
    const locObj = LOCATIONS_DATA_PARSED[locSlug];
    const locName = locObj ? locObj.name : locSlug;
    const placeSchema = {
      "@context": "https://schema.org",
      "@type": "Place",
      name: (locObj && locObj.fullName) || page.h1,
      description: finalDesc,
      url: canonicalUrl,
      containedInPlace: {
        "@type": "AdministrativeArea",
        name: "Kolkata, West Bengal, India",
      },
    };
    const schemas = [
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Locations", path: "/properties" },
        { name: locName, path: normPath },
      ]),
    ];
    if (locObj && Array.isArray(locObj.faqs) && locObj.faqs.length > 0) {
      schemas.push(buildFaqSchema(locObj.faqs));
    }
    schemas.push(placeSchema);
    return schemas;
  }

  if (normPath.startsWith("/calculators/")) {
    const calcName = page.rawTitle || page.h1;
    const calcSchema = {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: calcName,
      description: finalDesc,
      url: canonicalUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "All",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      provider: {
        "@type": "RealEstateAgent",
        "@id": `${SITE_DOMAIN}/#organization`,
        name: "Astittva Marketing",
      },
    };
    const calcSchemas = [
      calcSchema,
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Calculators", path: "/calculators" },
        { name: calcName, path: normPath },
      ]),
    ];
    if (Array.isArray(page.faqs) && page.faqs.length > 0) {
      calcSchemas.push(buildFaqSchema(page.faqs));
    }
    return calcSchemas;
  }

  if (page.type === "property") {
    const p = page.property || {};
    const displayName = PROPERTY_SEO.formatPropertyTitleName(p.project_name || page.h1);
    const displayLoc = PROPERTY_SEO.formatPropertyLocationDisplay(p);
    const displayPrice = PROPERTY_SEO.formatPropertyPriceDisplay(p);
    const displayArea = PROPERTY_SEO.formatPropertyAreaDisplay(p.area_sqft);
    const propSchema = {
      "@context": "https://schema.org",
      "@type": "SingleFamilyResidence",
      name: displayName,
      description: finalDesc,
      url: canonicalUrl,
      image: [OG_IMAGE],
      address: {
        "@type": "PostalAddress",
        streetAddress: displayLoc,
        addressLocality: p.city && !/^other$/i.test(p.city) ? p.city : "Kolkata",
        addressRegion: "West Bengal",
        addressCountry: "IN",
      },
      numberOfRooms: p.bedrooms || undefined,
      floorSize: p.area_sqft
        ? { "@type": "QuantitativeValue", value: displayArea, unitText: "SQFT" }
        : undefined,
      offers: {
        "@type": "Offer",
        url: canonicalUrl,
        priceCurrency: "INR",
        price: p.starting_price || undefined,
        priceSpecification:
          displayPrice && displayPrice !== "Price on Request"
            ? { "@type": "PriceSpecification", price: displayPrice }
            : undefined,
        availability:
          p.availability === "Sold Out" ? "https://schema.org/SoldOut" : "https://schema.org/InStock",
        seller: {
          "@type": "RealEstateAgent",
          "@id": `${SITE_DOMAIN}/#organization`,
          name: "Astittva Marketing",
        },
      },
    };
    const locBc = PROPERTY_SEO.getLocalityBreadcrumbTarget(p);
    const propEnrich = PROJECT_ENRICHMENTS_PARSED[normPath.replace(/^\/properties\//, "")];
    const propSchemas = [
      propSchema,
      buildBreadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Properties", path: "/properties" },
        { name: locBc.name, path: locBc.path },
        { name: displayName, path: normPath },
      ]),
    ];
    if (propEnrich && Array.isArray(propEnrich.faqs) && propEnrich.faqs.length > 0) {
      propSchemas.push(buildFaqSchema(propEnrich.faqs));
    }
    return propSchemas;
  }

  const defaultSchemas = [
    getOrganizationSchema(),
    buildBreadcrumbSchema([
      { name: "Home", path: "/" },
      { name: page.breadcrumbName || page.rawTitle || page.h1, path: normPath },
    ]),
  ];
  if (Array.isArray(page.faqs) && page.faqs.length > 0) {
    defaultSchemas.push(buildFaqSchema(page.faqs));
  }
  return defaultSchemas;
}

function clampTitle(title, brandSuffix = BRAND_SUFFIX) {
  return BLOG_SEO.compressSeoTitleWithoutEllipsis(title, brandSuffix);
}

function clampDescription(desc) {
  let clean = (desc || "").replace(/\s+/g, " ").trim();
  if (clean.length > 155) {
    const truncated = clean.slice(0, 152);
    const lastSpace = truncated.lastIndexOf(" ");
    return (lastSpace > 110 ? truncated.slice(0, lastSpace) : truncated) + "...";
  }
  return clean;
}

function fetchJson(url, timeoutMs = 2500) {
  return new Promise((resolve) => {
    let settled = false;
    const client = url.startsWith("https") ? https : http;
    let hardTimer;

    const finish = (val) => {
      if (!settled) {
        settled = true;
        clearTimeout(hardTimer);
        resolve(val);
      }
    };

    const req = client.get(url, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return finish(null);
      }
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          finish(JSON.parse(data));
        } catch {
          finish(null);
        }
      });
    });

    req.on("error", () => finish(null));
    req.setTimeout(timeoutMs, () => {
      req.destroy();
      finish(null);
    });

    hardTimer = setTimeout(() => {
      req.destroy();
      finish(null);
    }, timeoutMs + 500);
  });
}

const STATIC_PAGES = [
  {
    path: "/",
    title: "Astittva | Real Estate Consultants in New Town, Kolkata",
    rawTitle: "Real Estate Consultants in New Town, Kolkata",
    description: "WBRERA-registered real estate consultants in New Town & Rajarhat, Kolkata (WBRERA/A/NOR/2026/001132). Site visits, EC checks & resale handling.",
    h1: "Real Estate Consultants in New Town & Rajarhat, Kolkata",
    lead: "WBRERA-registered real estate consultants in New Town and Rajarhat, Kolkata (Reg. No. WBRERA/A/NOR/2026/001132). We arrange site visits, check 30-year encumbrance certificates (EC) and property titles, verify WBRERA approvals, and handle resale negotiations and registration.",
    sections: [
      {
        h2: "Premier Real Estate Corridors in Kolkata: New Town, EM Bypass & New Alipore",
        content: "From smart city sectors to heritage enclaves, Astittva Marketing curates vetted developments from Kolkata's most reputable builders. We represent landmark projects in New Town Action Areas I, II, and III, alongside flourishing residential townships in Rajarhat. Along Eastern Metropolitan (EM) Bypass, our portfolio features premier high-rises, while New Alipore offers prestigious heritage addresses. Every corridor offers distinct capital appreciation dynamics and strong rental yields supported by expanding Salt Lake Sector V IT campuses. Residents enjoy seamless connectivity via the Kolkata Metro network, Netaji Subhash Chandra Bose International Airport, and major arterial expressways.",
      },
      {
        h2: "Institutional Real Estate Advisory: Invest With Confidence",
        content: "Unlike transactional brokers, our real estate company in Kolkata functions as an institutional private client advisory practice. Every property presented to our clients undergoes rigorous 30-year chain of title verification and exhaustive mother deed scrutiny. We inspect sanctioned municipal blueprints and verify complete registration with the West Bengal Real Estate Regulatory Authority (WBRERA). Discerning investors gain access to transparent carpet-area valuations, comparative price intelligence, and verified developer delivery track records. This structured due diligence ensures every capital commitment is safeguarded by verifiable legal documentation and clear ownership.",
      },
      {
        h2: "Curated Luxury Developments & High-Rise Living in Kolkata",
        content: "Our advisory portfolio represents the pinnacle of modern luxury living and architectural excellence across Greater Kolkata. We curate newly launched high-rise sky residences and ultra-luxury penthouses overlooking the scenic New Town Eco Park. For serene family living, our consultants showcase tranquil gated communities located in distinguished South Kolkata residential neighborhoods. We partner exclusively with reputable developers including Srijan Realty, Vinayak Group, Mani Group, and PS Group. Each luxury development is evaluated for architectural craftsmanship, earthquake resistance, natural cross-ventilation, and premium clubhouse amenities.",
      },
      {
        h2: "Secondary Market Resale Property Advisory in Kolkata",
        content: "Astittva Marketing operates a dedicated secondary market resale advisory desk for property buyers and sellers across Kolkata. We specialize in ready-to-move apartments that feature verified title clearances, clean tax records, and immediate handover timelines. Our specialists manage the entire lifecycle, conducting non-encumbrance certificate (EC) searches and comparative market valuations against circle rates. We draft legally binding agreements for sale and coordinate statutory registration with local West Bengal sub-registry offices. Finally, our team facilitates smooth municipal mutation with KMC or NKDA to guarantee seamless ownership record transfers.",
      },
      {
        h2: "West Bengal Statutory Due Diligence & Official Government Oversight",
        content: "Property acquisitions in West Bengal require thorough regulatory oversight, title verification, and statutory compliance checks. Astittva ensures complete transparency by independently verifying developer credentials directly against the official government WBRERA portal. We inspect municipal mutation records, building sanction approvals, and fire safety clearances issued by local governing authorities. Our advisors calculate precise stamp duty and registration fees under the Directorate of Registration and Stamp Revenue (e-Nathikaran). Homebuyers inspect certified government records, sanctioned architectural drawings, and occupancy certificates prior to executing final deed conveyances.",
      },
      {
        h2: "Build Your Family Legacy With Astittva Real Estate Advisory",
        content: "Real estate remains the ultimate foundation of enduring wealth preservation, capital growth, and multi-generational family security. As your trusted real estate company in Kolkata, Astittva aligns every property recommendation with your long-term wealth objectives. When families build their heritage with our advisors, they invest with complete confidence knowing every legal title is pristine. We coordinate private advisor-led site visits, home loan mortgage facilitation, and comparative price analysis for every client. From initial consultation to post-handover property management, our senior advisory partners remain dedicated to your lifelong real estate success.",
      },
      {
        h2: "What Distinguishes Astittva as a Premier Real Estate Company in Kolkata?",
        content: "Astittva Marketing operates as an institutional luxury property advisory firm rather than a transactional real estate brokerage. We provide experienced consultant guidance and direct developer representation across New Town, Rajarhat, and EM Bypass. Every transaction includes independent 30-year chain of title verification, mother deed scrutiny, and full regulatory diligence. Discerning clients receive transparent carpet-area breakdowns, unbiased developer comparisons, and complete legal conveyance assistance. We support homebuyers at every single stage, from private property walkthroughs to final West Bengal deed registration.",
      },
      {
        h2: "How Does Astittva Verify Title Clearances and WBRERA Compliance?",
        content: "Every residential project and resale property in our curated portfolio undergoes exhaustive legal scrutiny and regulatory verification. We cross-verify project registration numbers directly on the official West Bengal Real Estate Regulatory Authority (WBRERA) portal. Our legal partners inspect sanctioned architectural blueprints, municipal mutation papers, and civic conversion certificates from KMC or NKDA. We examine 30-year historical title deeds at local registry offices to confirm uninterrupted, dispute-free ownership chains. Furthermore, non-encumbrance certificates are independently audited to guarantee clear freehold ownership for every prospective homebuyer.",
      },
      {
        h2: "Prevailing West Bengal Stamp Duty and Registration Rates",
        content: "Property stamp duty in West Bengal is assessed under the Directorate of Registration and Stamp Revenue (e-Nathikaran). For residential properties valued above ₹40 Lakhs in municipal corporation areas like KMC, standard stamp duty is 6%. In non-corporation and gram panchayat jurisdictions across West Bengal, the applicable statutory stamp duty rate is 5%. A mandatory 1% statutory registration fee applies to all residential property conveyances throughout the state. Stamp duty is calculated on whichever is higher between the registered transaction value and the official government circle rate.",
      },
      {
        h2: "High-Growth Corridors and Investment Considerations Across Kolkata",
        content: "Indicative 2026 Kolkata benchmarks span ₹6,200–₹9,500/sq.ft. (3.0%–4.2% gross rental yield) in New Town Action Areas, ₹5,200–₹7,800/sq.ft. in Rajarhat, ₹11,500–₹17,500/sq.ft. along EM Bypass, and ₹12,500–₹19,500/sq.ft. in New Alipore. Indicative 2026 market ranges; exact rates vary by tower, floor rise & RERA phase.",
      },
    ],
  },
  {
    path: "/properties",
    rawTitle: "Properties in Kolkata",
    description: "Explore luxury and premium properties in Kolkata, New Town, and Rajarhat with Astittva Marketing. Verified projects with complete RERA compliance.",
    h1: "Properties in Kolkata: Verified Luxury Apartments & Residential Developments",
    lead: "Discover verified properties in Kolkata across premier growth corridors including New Town, Rajarhat, EM Bypass, and South Kolkata. Astittva Marketing handpicks luxury apartments, sky villas, and modern residential developments offering superior architectural design, prime connectivity, and complete WBRERA compliance.",
    sections: [
      {
        h2: "Verified Residential Properties in Kolkata",
        content: "Browse Kolkata's most coveted residential developments featuring 2 BHK, 3 BHK, 4 BHK, and penthouses from the city's foremost builders including Srijan Realty, Vinayak Group, Sattvik Homes, and Shrachi Keventer. Each residential listing provides verified floor plans, super built-up versus carpet area transparency, possession timelines, and approved construction milestones.",
      },
      {
        h2: "Prime Kolkata Corridors & Micro-Market Insights",
        content: "Explore properties strategically situated along New Town Action Area I, II, and III, the thriving residential hub of Rajarhat Chowmatha and Chinar Park, the rapid arterial growth of EM Bypass, and prestigious South Kolkata enclaves. Properties benefit from immediate access to the Orange Line and Green Line Metro networks, Netaji Subhash Chandra Bose International Airport, and premier IT hubs in Salt Lake Sector V.",
      },
      {
        h2: "Comprehensive Regulatory & Legal Due Diligence",
        content: "Every property featured in our portfolio is thoroughly vetted for West Bengal Real Estate Regulatory Authority (WBRERA) registration, sanctioned building plans, fire safety clearances, and environmental clearances. Our advisory desk eliminates uncertainty, verifying developer track records and financial health before listing.",
      },
      {
        h2: "Private Client Advisory & Site Inspections",
        content: "Our experienced real estate advisors provide private, chauffeur-assisted site inspections, personalized comparative market analysis, price negotiations, and loan structuring support. Experience a transparent, pressure-free buying experience tailored to your residential and investment criteria.",
      },
    ],
  },
  {
    path: "/resale",
    rawTitle: "Resale Properties in Kolkata",
    description: "Browse verified resale flats and houses in Kolkata, New Town, and Rajarhat. Title-checked secondary market properties ready for immediate possession.",
    h1: "Curated Resale Homes in Kolkata: Secondary Market Residences",
    lead: "Astittva Marketing presents a curated portfolio of verified resale homes and secondary market residences across New Town, Rajarhat, Salt Lake, and EM Bypass in Kolkata. Every resale flat offers immediate possession, established neighborhood infrastructure, and title-checked legal documentation for complete peace of mind.",
    sections: [
      {
        h2: "Secondary Market Advisory & Resale Advantage",
        content: "Investing in resale properties in Kolkata eliminates construction delays and GST liabilities associated with under-construction projects. Homebuyers benefit from ready amenities, active resident welfare associations, and immediate rental yields. Astittva Marketing's resale desk provides end-to-end transaction management for both buyers and property owners.",
      },
      {
        h2: "30-Year Chain of Title Verification & Legal Clearance",
        content: "Secondary market acquisitions require stringent legal verification. Our legal team conducts exhaustive 30-year searches at local registry offices (ARA Kolkata and District Registries), reviews original mother deeds, obtains non-encumbrance certificates (Form 15 & 16), and verifies society No Objection Certificates (NOCs) to protect your investment.",
      },
      {
        h2: "Accurate Valuation & West Bengal Stamp Duty Support",
        content: "We provide realistic market valuations based on recent registered circle rates and actual neighborhood transaction data. Our team guides you through the revised West Bengal stamp duty calculations (5% or 6% based on property value thresholds), registration fees, and municipal mutation processes with KMC and NKDA.",
      },
      {
        h2: "Seamless Ownership Transfer & Mutation Services",
        content: "From drafting registered agreements for sale and coordinating home loan transfers to final deed execution and municipal tax book updates, our advisors oversee every milestone. We ensure a frictionless transition from seller to buyer without unexpected legal bottlenecks.",
      },
    ],
  },
  {
    path: "/guides",
    title: "Real Estate Guidance | Kolkata Buyer, WBRERA & Location Hubs",
    rawTitle: "Kolkata Real Estate Guides | Buyer, WBRERA & Location Hubs",
    description: "Explore curated Kolkata real estate guides covering EM Bypass, New Town, Rajarhat, New Alipore, WBRERA checks, West Bengal stamp duty, and homebuyer checklists.",
    h1: "Kolkata Real Estate Guides",
    lead: "Practical micro-market handbooks, WBRERA verification steps, West Bengal stamp duty breakdowns, and buyer checklists curated for informed property decisions.",
    sections: [
      {
        h2: "Kolkata Location Hubs & Advisory",
        content: "Explore residential corridors across EM Bypass, New Town, Rajarhat, New Alipore, and Salt Lake with verified connectivity and price benchmarks.",
      },
      {
        h2: "Legal, WBRERA & Stamp Duty Checklists",
        content: "Verify WBRERA project registration, calculate West Bengal stamp duty and registration charges, and review essential property purchase documents.",
      },
    ],
  },
  {
    path: "/calculators",
    rawTitle: "Real Estate Financial Calculators",
    description: "Free real estate and home loan calculators by Astittva Marketing. Calculate EMI, affordability, property ROI, rental yield, and West Bengal stamp duty.",
    h1: "Real Estate Financial Calculators: Planning Tools for Kolkata Buyers",
    lead: "Plan your Kolkata property purchase with analytical accuracy using Astittva Marketing's comprehensive suite of real estate financial calculators. Model your home loan EMIs, evaluate rental yields in New Town, calculate West Bengal stamp duty and registration charges, and assess long-term capital appreciation.",
    sections: [
      {
        h2: "Home Loan EMI & Affordability Modelling",
        content: "Understand your true monthly commitment before committing to a property purchase. Our Home Loan EMI and Affordability calculators incorporate prevailing lending rates across top Indian banks (SBI, HDFC, ICICI, Axis), factoring in loan tenures up to 30 years and healthy Debt-to-Income (DTI) ratios.",
      },
      {
        h2: "West Bengal Stamp Duty & Registration Computation",
        content: "Calculate government acquisition costs accurately. In West Bengal, stamp duty rates differ between Kolkata Municipal Corporation (KMC) jurisdiction and panchayat/municipality areas, alongside progressive rate slabs based on property valuation thresholds (above or below Rs 40 Lakhs). Our dedicated calculator delivers instant cost breakdowns.",
      },
      {
        h2: "Investment ROI, Rental Yield & Capital Appreciation",
        content: "For property investors evaluating residential or commercial assets in Rajarhat, New Town, and EM Bypass, our Rental Yield and ROI calculators project gross and net yields after property maintenance, municipal taxes, and vacancy allowances, helping you benchmark against other asset classes.",
      },
      {
        h2: "Rent vs Buy & Land Area Unit Conversion",
        content: "Compare the long-term wealth creation of homeownership versus renting in Kolkata, taking into account inflation, rental escalations, and equity accumulation. In addition, convert regional land units such as Cottah, Bigha, and Chatak into standard square feet and square meters effortlessly.",
      },
    ],
  },
  {
    path: "/blogs",
    rawTitle: "Real Estate Journal & Market Insights",
    description: "Read real estate insights, market analyses, and Kolkata property buying guides from the editorial team at Astittva Marketing.",
    h1: "Astittva Real Estate Journal: Kolkata Property Insights & Market Analysis",
    lead: "The Astittva Real Estate Journal delivers independent market intelligence, homebuyer guides, regulatory updates, and micro-market analyses for property buyers and investors across Kolkata, New Town, Rajarhat, and EM Bypass.",
    sections: [
      {
        h2: "Authoritative Micro-Market Analyses",
        content: "Our editorial team tracks pricing dynamics, absorption patterns, and infrastructure milestones across Kolkata's most sought-after corridors. Gain data-driven insights into New Town Action Areas I, II & III, the rapid development along Rajarhat Main Road, and emerging luxury enclaves along EM Bypass.",
      },
      {
        h2: "WBRERA Guidance & Legal Compliance Checklists",
        content: "Navigating real estate regulations requires clear, practical guidance. We break down the West Bengal Real Estate Regulatory Authority (WBRERA) rules, model agreement clauses, statutory builder obligations, and essential legal document checklists for both primary and secondary market acquisitions.",
      },
      {
        h2: "Infrastructure Watch: Metro Expansions & Smart City Growth",
        content: "Stay ahead of urban transformations shaping Kolkata property valuations. Read in-depth coverage of the Kolkata Metro Orange Line, Purple Line, Green Line underground expansion, Silicon Valley IT hub progress, and East Kolkata connectivity enhancements.",
      },
      {
        h2: "Homebuyer Education & Investment Strategies",
        content: "From choosing between under-construction and ready-to-move residences to optimizing tax exemptions under Section 54 of the Income Tax Act, our articles equip buyers, NRI investors, and first-time homeowners with actionable knowledge.",
      },
    ],
  },
  {
    path: "/news",
    rawTitle: "Kolkata Real Estate Market Intelligence",
    description: "Latest Kolkata real estate news, infrastructure developments, metro corridor expansions, and property market updates curated by Astittva Marketing.",
    h1: "Kolkata Real Estate Market Intelligence: Infrastructure & Industry Updates",
    lead: "Stay informed with curated real estate market intelligence, urban development updates, and macroeconomic trends impacting property valuations and residential demand across Greater Kolkata, New Town, and Rajarhat.",
    sections: [
      {
        h2: "Kolkata Infrastructure & Transit Growth Drivers",
        content: "Tracking the transformative urban infrastructure reshaping Kolkata's property landscape. From the Orange Line Metro linking New Town directly with Netaji Subhash Chandra Bose International Airport to the completed Maa Flyover ramps and EM Bypass widening, transit accessibility continues to drive residential capital appreciation.",
      },
      {
        h2: "Commercial IT SEZ Developments & Commercial Demand",
        content: "The continuous expansion of Salt Lake Sector V and the New Town Silicon Valley IT Hub attracts national and multinational technology enterprises. Commercial leasing velocity directly fuels residential rental yields and luxury housing absorption across surrounding action areas.",
      },
      {
        h2: "Regulatory Policy & Housing Finance Shifts",
        content: "Monitor government policy shifts, West Bengal stamp duty circulars, municipal building rule amendments, and RBI monetary policy interest rate adjustments. Our market intelligence desk synthesizes complex policy announcements into strategic takeaways for property buyers and investors.",
      },
      {
        h2: "Quarterly Market Trends & Supply-Demand Dynamics",
        content: "We analyze quarterly launch trends, inventory overhang levels, and absorption patterns across Kolkata's mid-income, premium, and ultra-luxury residential segments, providing investors with forward-looking clarity.",
      },
    ],
  },
  {
    path: "/reviews",
    title: REVIEWS_SEO_PARSED.title || "Astittva Marketing Reviews: Verified Kolkata Buyer Stories",
    rawTitle: "Reviews",
    breadcrumbName: "Reviews",
    description:
      REVIEWS_SEO_PARSED.description ||
      "Read verified Kolkata homebuyer reviews & site-visit stories for Astittva Marketing (WBRERA/A/NOR/2026/001132). 0% buyer brokerage & RERA-checked flats.",
    h1: "Client Reviews & Verified Kolkata Buyer Stories",
    lead: "Independent buyer advisory across New Town, Rajarhat, EM Bypass, Salt Lake, and South Kolkata backed by 0% primary buyer brokerage, 30-year EC & title scrutiny, and official WBRERA registration (WBRERA/A/NOR/2026/001132).",
    sections: [
      ...REVIEWS_TRUST_HIGHLIGHTS.map((item) => ({
        h2: `${item.badge}: ${item.title} (${item.value})`,
        content: item.detail,
      })),
      ...REVIEWS_WORKFLOWS.map((story) => ({
        h2: `${story.corridor}: ${story.headline}`,
        content: `${story.summary} Verified checkpoints: ${story.highlights.join(", ")}.`,
      })),
    ],
  },
  {
    path: "/for-developers",
    title: FOR_DEVELOPERS_SEO_PARSED.title || "Real Estate Marketing Agency in Kolkata | Developer Mandates",
    rawTitle: "For Developers",
    breadcrumbName: "For Developers",
    description:
      FOR_DEVELOPERS_SEO_PARSED.description ||
      "Partner with Astittva Marketing (WBRERA/A/NOR/2026/001132) for Kolkata real estate mandates, exclusive sales, digital marketing & NRI buyer outreach.",
    h1: FOR_DEVELOPERS_DATA_PARSED.h1 || "Real Estate Marketing Agency & Project Mandate Partner in Kolkata",
    lead: FOR_DEVELOPERS_DATA_PARSED.lead || "",
    faqs: Array.isArray(FOR_DEVELOPERS_DATA_PARSED.faqs) ? FOR_DEVELOPERS_DATA_PARSED.faqs : [],
    sections: [
      ...(FOR_DEVELOPERS_DATA_PARSED.services || []).map((svc) => ({
        h2: svc.title,
        content: svc.detail,
      })),
      {
        h2: "Active Buyer Pipelines Across Kolkata Growth Corridors",
        content: `Active corridors covered: ${(FOR_DEVELOPERS_DATA_PARSED.corridors || []).join(", ")}. Headquartered at PS IXL Building, Biswa Bangla Sarani, New Town, Kolkata (WBRERA/A/NOR/2026/001132). Contact +91 92303 74700 or admin@astittva.in for developer mandates and project marketing partnerships.`,
      },
    ],
  },
  {
    path: "/about",
    rawTitle: "About Astittva Marketing",
    description: "Learn about Astittva Marketing, trusted real estate advisory in Kolkata. Expert guidance for residential purchases and investments across New Town and Rajarhat.",
    h1: "About Astittva Marketing: Kolkata Luxury Real Estate Advisory Practice",
    lead: "Astittva Marketing is a premier real estate advisory firm headquartered in New Town, Kolkata. Founded on the principles of institutional integrity, architectural discernment, and client advocacy, we guide discerning buyers, investors, and developers through high-value real estate transactions.",
    sections: [
      {
        h2: "Our Philosophy: Find Your Astittva, Build Your Legacy",
        content: "A home is more than an asset; it is the cornerstone of a family's legacy and personal identity. At Astittva, we approach every mandate with the gravity it deserves. We reject aggressive sales tactics, choosing instead to serve as trusted advisors who evaluate structural quality, developer integrity, and long-term livability.",
      },
      {
        h2: "Uncompromising Due Diligence & Developer Vetting",
        content: "Every project in our portfolio undergoes exhaustive scrutiny before representation. We verify land titles, WBRERA compliance, environmental sanctions, and past delivery records of developer partners. Our clients commit capital with total confidence, knowing every risk factor has been identified and mitigated.",
      },
      {
        h2: "Regional Expertise Across Kolkata's Prime Corridors",
        content: "Our senior consultants specialize in Kolkata's high-growth residential corridors: New Town Action Areas I, II, and III, Rajarhat, Salt Lake, EM Bypass, and South Kolkata. Our intimate understanding of neighborhood zoning, civic master plans, and upcoming transit links ensures our clients secure prime positioning.",
      },
      {
        h2: "Leadership & Advisory Headquarters",
        content: "Headquartered at PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata 700136. Our multidisciplinary team combines decades of experience in real estate transactions, architectural planning, financial modelling, and legal advisory.",
      },
    ],
  },
  {
    path: "/contact",
    rawTitle: "Contact Astittva Marketing",
    description: "Contact Astittva Marketing in New Town, Kolkata. Get verified project price sheets, 30-year EC checks & free site visits across RERA flats.",
    h1: "Contact Astittva Marketing: Kolkata Real Estate Consultants & Advisory",
    lead: "Reach our New Town real estate consultants for verified Kolkata flat shortlists, WBRERA and 30-year EC checks, direct builder price sheets, and free accompanied site visits across New Town, Rajarhat, EM Bypass, Salt Lake, and South Kolkata.",
    sections: [
      {
        h2: "Direct Advisory Channels & Rapid Response",
        content: "Our advisory desk is accessible by telephone at +91 92303 74700, via WhatsApp, and by email at admin@astittva.in. Most inquiries receive a dedicated consultant response within 30 minutes during business hours. We coordinate private property walkthroughs, floor plan reviews, and personalized portfolio discussions at your convenience.",
      },
      {
        h2: "Corporate Office Location in New Town, Kolkata",
        content: "Visit our consultation suites located at PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata, West Bengal 700136. Our office is conveniently situated on the Major Arterial Road, minutes from Kolkata International Airport and Salt Lake Sector V, offering dedicated parking and modern meeting facilities.",
      },
      {
        h2: "Consultation Services & Tailored Advisory",
        content: "We provide comprehensive advisory services including primary homebuyer representation, secondary market title diligence, investment portfolio structuring, home loan eligibility evaluation, and West Bengal stamp duty calculations. Every consultation is strictly confidential and tailored to your timeline.",
      },
      {
        h2: "Advisory Hours & Appointment Booking",
        content: "Our corporate office and site inspection teams operate Monday through Saturday from 10:00 AM to 7:00 PM IST. Sunday private inspections are available upon prior appointment. Connect with us today to begin your real estate journey.",
      },
    ],
  },
  {
    path: "/career",
    rawTitle: "Careers at Astittva Marketing",
    description: "Join the Astittva Marketing advisory team in Kolkata. Explore career opportunities in luxury real estate consulting, marketing, and client relations.",
    h1: "Careers at Astittva Marketing: Luxury Real Estate Advisory Practice",
    lead: "Build an exceptional career with Astittva Marketing, Kolkata's premier luxury real estate advisory firm. We are expanding our professional practice and seeking passionate, high-integrity professionals across private client advisory, real estate marketing, secondary market consulting, and investment analysis.",
    sections: [
      {
        h2: "A Culture of Meritocracy, Ethics & Professional Excellence",
        content: "At Astittva Marketing, we believe that an advisory firm is defined by the quality and integrity of its people. We have built an empowering corporate culture where analytical rigor, client-first ethics, and entrepreneurial ambition are recognized and rewarded. Our team members work with Kolkata's leading developers and advise high-net-worth individuals.",
      },
      {
        h2: "Core Advisory Practice Areas",
        content: "Our practice encompasses diverse disciplines: Private Client Advisory (guiding premium homebuyers), Developer Representation (managing project launches and marketing strategies), Resale & Secondary Market Desk (managing title diligence and transactions), and Market Intelligence (researching pricing dynamics and micro-market trends).",
      },
      {
        h2: "Structured Mentorship & Professional Development",
        content: "We invest in the continuous growth of our team. New associates receive direct mentorship from seasoned real estate strategists, in-depth training on WBRERA regulatory frameworks, architectural blueprint analysis, and advanced negotiation practices. We foster long-term career trajectories with clear advancement milestones.",
      },
      {
        h2: "Industry-Leading Compensation & Incentives",
        content: "We offer competitive base compensation paired with industry-leading, transparent performance incentives. Team members enjoy a modern, collaborative workplace at our New Town headquarters, equipped with enterprise CRM tools and dedicated marketing resources.",
      },
    ],
  },
  {
    path: "/careers/jobs",
    rawTitle: "Job Openings & Vacancies in Kolkata",
    description: "Explore published career opportunities at Astittva Marketing. Join Kolkata's premier luxury real estate advisory team in New Town and Salt Lake.",
    h1: "Career Opportunities & Job Vacancies at Astittva Marketing Kolkata",
    lead: "Explore current career opportunities and job vacancies at Astittva Marketing in Kolkata. We are hiring talented professionals for our Private Client Advisory, Capital Markets, Digital Growth, and Secondary Market teams in New Town, Rajarhat, and Salt Lake.",
    sections: [
      {
        h2: "Active Career Opportunities in Kolkata Real Estate",
        content: "Astittva Marketing is actively recruiting for key roles including Senior Luxury Property Consultant, Relationship Manager (Private Wealth), Real Estate Content & Digital Strategist, and Resale Documentation Specialist. Each role offers direct exposure to high-profile developers, premium residential inventory, and discerning property buyers across West Bengal.",
      },
      {
        h2: "What We Look for in Prospective Candidates",
        content: "We value integrity, intellectual curiosity, articulate communication skills, and a genuine passion for real estate advisory. Whether you have years of experience in luxury property consulting or a proven track record in financial advisory and corporate sales, we look for individuals who take ownership of client outcomes.",
      },
      {
        h2: "Comprehensive Benefits & Career Progression",
        content: "Successful candidates receive competitive salary packages, transparent performance bonuses, corporate health benefits, and continuous professional development. Our fast-growing footprint in New Town provides rapid pathways to team leadership and practice management.",
      },
      {
        h2: "Application Process & Interview Stages",
        content: "To apply for open job vacancies, review the specific position requirements on this portal and submit your updated resume alongside a brief statement of purpose. Our recruitment committee conducts structured initial screenings followed by in-depth panel discussions at our New Town corporate office.",
      },
    ],
  },
  {
    path: "/locations/em-bypass",
    title:
      (LOCATIONS_DATA_PARSED["em-bypass"] && LOCATIONS_DATA_PARSED["em-bypass"].seoTitle) ||
      "Flats in EM Bypass Kolkata (2026): Prices, Projects & Metro",
    rawTitle: "Flats & Properties in EM Bypass Kolkata",
    description:
      (LOCATIONS_DATA_PARSED["em-bypass"] && LOCATIONS_DATA_PARSED["em-bypass"].seoDescription) ||
      "Explore top luxury 3 & 4 BHK flats near EM Bypass & Orange Line Metro. Compare floor plans, possession dates & book a free site visit.",
    h1: "Luxury Properties & Flats on EM Bypass, Kolkata",
    lead: "The Eastern Metropolitan (EM) Bypass is Kolkata's premier high-velocity growth artery, connecting North, South, and Salt Lake with luxury high-rises, Orange Line Metro connectivity, and world-class healthcare corridors.",
    sections: [
      {
        h2: "Locality Overview & Transit Advantage",
        content: "Spanning 21+ km from Ultadanga to Garia, EM Bypass offers panoramic views of the East Kolkata Wetlands, Orange Line metro connectivity to the Airport and Ruby Hospital, and signal-free access via Maa Flyover and AJC Bose Road Flyover. The corridor connects seamlessly with Park Circus, Ballygunge, and Salt Lake Sector V.",
      },
      {
        h2: "Featured Residential Developments on EM Bypass",
        content: "Showcasing premier residences including Ambuja Utpalaa (near Ruby), Niyasa, and luxury condominiums with 100% WBRERA compliance. These developments offer sky-residences, infinity pools, double-height terraces, and multi-tier clubhouses designed by international architectural practices.",
      },
      {
        h2: "Super-Specialty Healthcare & Social Infrastructure",
        content: "EM Bypass is Eastern India's healthcare capital, home to Apollo Gleneagles, Ruby General Hospital, Fortis Healthcare, Medica Superspecialty, and RN Tagore Hospital. Families also benefit from elite educational institutions including Calcutta International School, Heritage School, and top-tier retail hubs like Acropolis Mall.",
      },
      {
        h2: "Investment Potential & Rental Appreciation",
        content: "With the progressive operationalization of the Orange Line Metro line and continuous commercial expansion around Science City and Silver Spring, residential properties along EM Bypass command steady capital appreciation and premium rental yields from corporate executives and medical professionals.",
      },
    ],
  },
  {
    path: "/locations/new-alipore",
    rawTitle: "Properties in New Alipore Kolkata",
    description: "Discover luxury residences & flats in New Alipore Kolkata. Expert advisory, RERA-verified developments & South Kolkata property insights with Astittva.",
    h1: "Luxury Real Estate & Residences in New Alipore, Kolkata",
    lead: "New Alipore is South Kolkata's distinguished, green, affluent residential enclave planned with serene tree-lined avenues, boutique luxury condominiums, and Purple Line Majerhat metro connectivity.",
    sections: [
      {
        h2: "South Kolkata's Distinguished Enclave",
        content: "Minutes from Alipore, Chetla, and Taratala, New Alipore represents unparalleled capital preservation, quiet residential blocks A through O, and high-prestige living. It is one of Kolkata's most sought-after addresses for multi-generational families and prominent industrialists.",
      },
      {
        h2: "Connectivity & Purple Line Metro Infrastructure",
        content: "Benefiting from the newly commissioned Purple Line Metro station at Majerhat, Taratala Flyover, and Durgapur Bridge, New Alipore provides swift transit to Central Kolkata, Park Street, and the Vidyasagar Setu (Second Hooghly Bridge) connecting to Howrah.",
      },
      {
        h2: "Healthcare, Education & Elite Lifestyle Hubs",
        content: "Surrounded by leading medical institutions including The Calcutta Medical Research Institute (CMRI), BM Birla Heart Research Centre, and Kothari Medical Centre. Top educational schools such as Sri Sri Academy, Lakshmipat Singhania Academy, and South City International are minutes away, alongside South City Mall and Royal Calcutta Golf Club.",
      },
      {
        h2: "Boutique Residential Projects & Heritage Value",
        content: "Unlike the high-density developments of newer suburbs, New Alipore features low-density, high-privacy boutique developments offering 3 BHK, 4 BHK, and bespoke duplex penthouses. Land scarcity ensures exceptional resale value and steady capital appreciation.",
      },
    ],
  },
  {
    path: "/locations/new-town-rajarhat",
    title:
      (LOCATIONS_DATA_PARSED["new-town-rajarhat"] && LOCATIONS_DATA_PARSED["new-town-rajarhat"].seoTitle) ||
      "Flats in New Town & Rajarhat (₹55L–₹4.8Cr) | RERA Verified",
    rawTitle: "Properties in New Town & Rajarhat",
    description:
      (LOCATIONS_DATA_PARSED["new-town-rajarhat"] && LOCATIONS_DATA_PARSED["new-town-rajarhat"].seoDescription) ||
      "Browse WBRERA-verified 2, 3 & 4 BHK flats in New Town & Rajarhat. Direct builder pricing, 0% buyer brokerage & free accompanied site visits.",
    h1: "Luxury Properties & Real Estate in New Town & Rajarhat, Kolkata",
    lead: "India's award-winning planned smart city and Eastern India's largest technology corridor, spanning Action Areas I, II, III and Rajarhat with Silicon Valley IT parks, 480-acre Eco Park, and Orange Line Metro connectivity.",
    sections: [
      {
        h2: "Smart City Master Planning & Infrastructure",
        content: "Featuring underground utility tunnels, wide 6-lane expressways, dedicated cycling tracks, automated water supply systems, and solar street lighting. The Major Arterial Road and Orange Line Metro provide direct high-speed transit to Kolkata International Airport and Salt Lake Sector V.",
      },
      {
        h2: "Landmark Developments & Town Square Highlights",
        content: "Home to Town Square by Srijan Realty in Action Area I, Vinayak Amara, Vaanya, Sattvik Gateway, Newtown Villa, and premier corporate office complexes including PS New Town Square. Developments offer resort-style clubhouses, sports amenities, and high-efficiency green building certifications.",
      },
      {
        h2: "Thriving Commercial & Educational Ecosystem",
        content: "New Town hosts global technology campuses (TCS Gitanjali Park, Wipro, Cognizant, Infosys, Capgemini) and prestigious educational institutions including Presidency University Second Campus, St. Xavier's University, and Delhi Public School Megacity. World-class healthcare is provided by Tata Medical Center and Ohio Hospital.",
      },
      {
        h2: "Residential Demand & Long-Term Investment Dynamics",
        content: "Rajarhat and New Town continue to lead Kolkata in capital appreciation and rental yield velocity. With commercial tech hiring continuing at scale, residential demand for 2, 3, and 4 BHK luxury residences remains exceptionally robust.",
      },
    ],
  },
  ...["salt-lake", "howrah", "joka", "south-kolkata", "bt-road-madhyamgram"]
    .map((locSlug) => LOCATIONS_DATA_PARSED[locSlug])
    .filter(Boolean)
    .map((loc) => ({
      path: `/locations/${loc.slug}`,
      title: loc.seoTitle,
      rawTitle: loc.seoTitle,
      description: loc.seoDescription,
      h1: loc.headline,
      lead: `${loc.tagline}. ${(loc.overview || [])[0] || ""}`,
      sections: [],
    })),
];

const CALCULATOR_PAGES = [
  {
    path: "/calculators/home-loan-emi",
    rawTitle: "Home Loan EMI Calculator",
    description: "Calculate your monthly home loan EMI, total interest, and complete loan amortization schedule for Kolkata property purchases.",
    h1: "Home Loan EMI Calculator for Kolkata Property Buyers",
    lead: "Estimate your monthly loan payments, total interest payable, and amortization schedule with precision. Our Home Loan EMI Calculator is tailored for Kolkata property buyers evaluating financing across leading banks including SBI, HDFC, ICICI, and Axis Bank.",
    sections: [
      {
        h2: "Understanding Home Loan EMI Calculation",
        content: "Your Equated Monthly Installment (EMI) consists of both principal repayment and interest components. In the initial years of a long-term mortgage, interest represents the majority of your payment. Our calculator uses the standard reducing balance formula to give you a transparent year-by-year amortization breakdown.",
      },
      {
        h2: "Optimizing Your Home Loan Strategy in Kolkata",
        content: "When purchasing an apartment in New Town, Rajarhat, or EM Bypass, structuring your loan tenure (typically 15 to 25 years) significantly impacts overall interest outflow. We advise maintaining an overall debt-to-income (DTI) ratio below 40% and exploring prepayments to curtail interest costs over the life of the loan.",
      },
      {
        h2: "Bank Partnerships & Advisory Support",
        content: "Astittva Marketing works closely with premier mortgage lenders in Kolkata to secure preferential interest rates, expedited processing, and pre-approved project clearances for our clients. Connect with our advisory desk for personalized financial assessment.",
      },
    ],
  },
  {
    path: "/calculators/property-affordability",
    title:
      (SEO_OVERRIDES_CALCS["property-affordability"] && SEO_OVERRIDES_CALCS["property-affordability"].title) ||
      "How Much House Can I Afford? India Calculator (₹) | Astittva",
    rawTitle: "Affordability Calculator",
    description:
      (SEO_OVERRIDES_CALCS["property-affordability"] && SEO_OVERRIDES_CALCS["property-affordability"].description) ||
      "Enter your monthly salary & savings to see your exact home budget in India (2026). Check safe EMI limits + matching Kolkata flats instantly.",
    h1: "Property Affordability Calculator for Kolkata Real Estate",
    lead: "Determine the maximum property price and comfortable budget you can afford in Kolkata based on your monthly household income, existing loan obligations, and available upfront down payment.",
    sections: [
      {
        h2: "How Property Affordability is Computed",
        content: "Affordability assessment calculates your disposable income after accounting for statutory deductions and existing liabilities. Financial institutions generally permit an EMI outflow of 40% to 50% of your net monthly income (Fixed Obligation to Income Ratio or FOIR).",
      },
      {
        h2: "Budgeting for Kolkata Property Acquisitions",
        content: "Beyond the base property agreement value, prospective buyers in Kolkata must budget approximately 7% to 8% for statutory charges, including West Bengal stamp duty, registration fees, maintenance deposits, and electricity connection charges. Our tool factors in these auxiliary costs.",
      },
      {
        h2: "Advisory Guidance on Sustainable Ownership",
        content: "Our property advisors assist families in finding the optimal balance between lifestyle aspirations and financial prudence across New Town, Rajarhat, and EM Bypass developments.",
      },
    ],
  },
  {
    path: "/calculators/property-roi",
    rawTitle: "Property ROI Calculator",
    description: "Calculate return on investment (ROI) and annualized IRR for residential and commercial property investments in Kolkata.",
    h1: "Property ROI Calculator: Real Estate Investment Returns",
    lead: "Calculate overall Return on Investment (ROI) and annualized internal rate of return (IRR) for residential and commercial property investments across New Town, Rajarhat, and Kolkata.",
    sections: [
      {
        h2: "Measuring Real Estate Returns Accurately",
        content: "Total property ROI blends recurring net rental yields with capital appreciation over your holding horizon. Factoring in acquisition expenses, holding costs, and exit taxes ensures realistic financial modeling.",
      },
      {
        h2: "High-ROI Micro-Markets in Greater Kolkata",
        content: "Corridors with impending metro transit links, such as New Town Action Area II & III and the EM Bypass arterial stretch, have historically demonstrated annualized capital appreciation between 7% and 11%, outperforming conventional fixed-income assets.",
      },
      {
        h2: "Strategic Portfolio Advisory",
        content: "Astittva Marketing provides institutional-grade portfolio advisory for domestic investors and Non-Resident Indians (NRIs) seeking wealth preservation and growth in Eastern India.",
      },
    ],
  },
  {
    path: "/calculators/rental-yield",
    rawTitle: "Rental Yield Calculator",
    description: "Calculate gross and net rental yield for residential flats in New Town, Rajarhat, and Kolkata.",
    h1: "Rental Yield Calculator for Kolkata Property Investors",
    lead: "Evaluate gross and net rental yield percentages for residential apartments and commercial properties across Kolkata, New Town, Rajarhat, and Salt Lake.",
    sections: [
      {
        h2: "Gross vs. Net Rental Yield Explained",
        content: "Gross yield simply divides annual rental earnings by total property cost. Net rental yield provides the true picture by deducting society maintenance fees, municipal property taxes, tenant management expenses, and vacancy allowances.",
      },
      {
        h2: "Rental Yield Benchmarks Across Kolkata Corridors",
        content: "In IT hubs like New Town Action Area I and Salt Lake Sector V, residential rental yields typically range between 3.5% and 4.8%, driven by sustained corporate housing demand. Fully furnished luxury units and co-living residences frequently command even higher yields.",
      },
      {
        h2: "Maximizing Your Rental Asset Performance",
        content: "Our asset management specialists guide property owners on optimal furnishing standards, corporate tenant leasing, and legal tenancy agreements to secure steady cash flow.",
      },
    ],
  },
  {
    path: "/calculators/rent-vs-buy",
    rawTitle: "Rent vs Buy Calculator",
    description: "Compare the total long-term financial cost of renting versus buying a home in Kolkata over 5 to 25 years.",
    h1: "Rent vs Buy Comparison Calculator for Kolkata",
    lead: "Analyze the long-term wealth impact of renting versus buying a residential flat in Kolkata. Model property appreciation, rental inflation, tax deductions, and home equity accumulation over a 5 to 25 year horizon.",
    sections: [
      {
        h2: "The True Economics of Renting vs Owning",
        content: "While renting preserves short-term liquidity, homeownership builds permanent tangible equity and protects against rental inflation. Over a 10 to 15 year window, capital appreciation combined with mortgage amortization consistently surpasses long-term rental expenditure.",
      },
      {
        h2: "Tax Advantages & Net Wealth Creation",
        content: "Under Indian Income Tax provisions (Section 24(b) for interest and Section 80C for principal), homeowner deductions lower effective mortgage borrowing costs, accelerating long-term net worth creation.",
      },
      {
        h2: "Personalized Advisory for Aspiring Homebuyers",
        content: "Our consultants assist young professionals and expanding families in evaluating transition timing from rented accommodations to verified homes in Kolkata.",
      },
    ],
  },
  {
    path: "/calculators/property-appreciation",
    rawTitle: "Appreciation Calculator",
    description: "Project future property value based on historical Kolkata real estate annual appreciation rates.",
    h1: "Property Capital Appreciation Calculator Kolkata",
    lead: "Forecast the compounding future valuation of your property across New Town, Rajarhat, EM Bypass, and Greater Kolkata based on historical compound annual growth rates (CAGR).",
    sections: [
      {
        h2: "How Real Estate Capital Appreciation Compounds",
        content: "Property appreciation is driven by infrastructural catalysts, municipal enhancements, transit expansion, and commercial job creation. Compounding over a 7 to 10 year cycle produces substantial equity multiples.",
      },
      {
        h2: "Historical Appreciation Trends in Kolkata",
        content: "Planned smart city regions like New Town and major arterial stretches along EM Bypass have delivered steady 6% to 10% annual valuation gains, reflecting disciplined master planning and sustained civic investment.",
      },
      {
        h2: "Exit Planning & Wealth Realization",
        content: "Astittva Marketing advises investors on optimal market cycles, secondary resale timing, and reinvestment strategies under Section 54 of the Income Tax Act.",
      },
    ],
  },
  {
    path: "/calculators/area-conversion",
    rawTitle: "Area Conversion Calculator",
    description: "Convert land and apartment area between Cottah, Sq Ft, Sq Yards, Bigha, Acres, and Sq Meters in West Bengal.",
    h1: "Real Estate Land & Area Conversion Calculator West Bengal",
    lead: "Convert traditional West Bengal land measurement units including Cottah (Katha), Bigha, and Chatak into standard modern units like Square Feet, Square Meters, Acres, and Square Yards instantly.",
    sections: [
      {
        h2: "Standard West Bengal Land Measurement Benchmarks",
        content: "In West Bengal real estate, 1 Cottah (Katha) equals exactly 720 Square Feet (or 16 Chataks). 20 Cottahs make 1 Bigha (14,400 Square Feet). Approximately 3 Bighas constitute 1 Acre (43,560 Square Feet).",
      },
      {
        h2: "Avoiding Unit Confusion in Property Deeds",
        content: "Legal deed documents, land revenue records (Porcha), and KMC/NKDA municipal sanction plans frequently alternate between imperial, metric, and regional units. Our conversion tool ensures error-free documentation checks.",
      },
      {
        h2: "Carpet vs Super Built-up Area Verification",
        content: "Beyond plot measurements, our advisory desk verifies actual RERA carpet area ratios for apartment buyers, ensuring complete transparency before deed execution.",
      },
    ],
  },
  {
    path: "/calculators/price-per-sqft",
    title:
      (SEO_OVERRIDES_CALCS["price-per-sqft"] && SEO_OVERRIDES_CALCS["price-per-sqft"].title) ||
      "Price Per Sq Ft Calculator: Carpet vs Super Built-Up Rate",
    rawTitle: "Price Per Sq Ft Calculator",
    description:
      (SEO_OVERRIDES_CALCS["price-per-sqft"] && SEO_OVERRIDES_CALCS["price-per-sqft"].description) ||
      "Calculate true price per sq.ft. & hidden builder loading % in seconds. Compare Carpet vs Super Built-up rates before booking any flat.",
    h1: "Price Per Square Foot Calculator: Kolkata Real Estate",
    lead: "Quickly determine the effective rate per square foot based on total property price and super built-up or carpet area for transparent comparison across residential developments in Kolkata.",
    sections: [
      {
        h2: "Carpet Area vs Super Built-up Rate Comparison",
        content: "Developers often quote rates on super built-up area (including common lobbies, elevators, and clubhouse amenities). Computing the effective price per square foot of usable carpet area allows honest project-to-project comparisons.",
      },
      {
        h2: "Current Square Foot Rates Across Kolkata Corridors",
        content: "Average residential prices range from Rs 4,500 – Rs 7,500 per sq ft in Rajarhat, Rs 6,500 – Rs 11,000 per sq ft in New Town, and Rs 9,000 – Rs 16,000+ per sq ft along EM Bypass and South Kolkata luxury enclaves.",
      },
      {
        h2: "Transparent Price Negotiation Advisory",
        content: "Astittva Marketing empowers buyers with granular price benchmarks, ensuring you secure fair market rates without unexpected add-on premiums.",
      },
    ],
  },
  {
    path: "/calculators/stamp-duty-registration",
    rawTitle: "Stamp Duty Calculator",
    description: "Calculate West Bengal stamp duty and registration fees for property purchases in Kolkata and New Town.",
    h1: "West Bengal Stamp Duty & Registration Charges Calculator",
    lead: "Compute exact government stamp duty and statutory registration fees applicable for property conveyances and sale deeds across Kolkata Municipal Corporation (KMC), NKDA, and Panchayat jurisdictions in West Bengal.",
    sections: [
      {
        h2: "Current West Bengal Stamp Duty Slabs & Structure",
        content: "In West Bengal, stamp duty rates depend on property market value (or circle rate, whichever is higher) and municipal classification. Standard rates are 6% for properties valued above Rs 40 Lakhs in municipal corporation areas (5% in panchayat areas), plus a statutory 1% registration fee.",
      },
      {
        h2: "Registration Process & E-Deed Stamping",
        content: "Property deeds in Kolkata are processed through the Directorate of Registration and Stamp Revenue (e-Nathikaran system). Timely calculation and e-payment prevent penalties during deed presentation at registry offices.",
      },
      {
        h2: "End-to-End Legal & Registration Desk",
        content: "Astittva Marketing's legal desk assists clients with title search reports, draft conveyance review, stamp duty token generation, and registry appointment coordination.",
      },
    ],
  },
  {
    path: "/calculators/registration-cost",
    rawTitle: "Stamp Duty & Registration Calculator",
    description: "Calculate West Bengal stamp duty and registration fees for property purchases in Kolkata and New Town.",
    h1: "West Bengal Stamp Duty & Registration Charges Calculator",
    lead: "Compute exact government stamp duty and statutory registration fees applicable for property conveyances and sale deeds across Kolkata Municipal Corporation (KMC), NKDA, and Panchayat jurisdictions in West Bengal.",
    sections: [
      {
        h2: "Current West Bengal Stamp Duty Slabs & Structure",
        content: "In West Bengal, stamp duty rates depend on property market value (or circle rate, whichever is higher) and municipal classification. Standard rates are 6% for properties valued above Rs 40 Lakhs in municipal corporation areas (5% in panchayat areas), plus a statutory 1% registration fee.",
      },
      {
        h2: "Registration Process & E-Deed Stamping",
        content: "Property deeds in Kolkata are processed through the Directorate of Registration and Stamp Revenue (e-Nathikaran system). Timely calculation and e-payment prevent penalties during deed presentation at registry offices.",
      },
      {
        h2: "End-to-End Legal & Registration Desk",
        content: "Astittva Marketing's legal desk assists clients with title search reports, draft conveyance review, stamp duty token generation, and registry appointment coordination.",
      },
    ],
  },
  {
    path: "/calculators/construction-cost",
    rawTitle: "Construction Cost Calculator",
    description: "Estimate house and villa construction costs in Kolkata based on built-up area and construction quality grade.",
    h1: "House Construction Cost Calculator: Kolkata & Bengal",
    lead: "Estimate residential bungalow, villa, and house construction costs across Kolkata and West Bengal based on total built-up area, architectural specifications, and quality grade finish.",
    sections: [
      {
        h2: "Construction Cost Parameters in Greater Kolkata",
        content: "Civil construction costs vary from Rs 1,600 to Rs 2,200 per sq ft for standard quality, Rs 2,300 to Rs 3,200 per sq ft for premium specifications, and Rs 3,500+ per sq ft for luxury architectural finishes including Italian marble, VRV air-conditioning, and automation.",
      },
      {
        h2: "Cost Distribution: Civil, Electrical, Plumbing & Finishes",
        content: "Typically, RCC structural works account for 45% to 50% of the total budget, while internal MEP (mechanical, electrical, plumbing), flooring, joinery, and facade finishes account for the remaining 50% to 55%.",
      },
      {
        h2: "Architectural Planning & Contractor Vetting",
        content: "Our team collaborates with leading architectural consultants and structural engineers to ensure cost-efficient, structurally resilient residential construction.",
      },
    ],
  },
  {
    path: "/calculators/down-payment",
    rawTitle: "Down Payment Calculator",
    description: "Calculate required down payment, initial upfront cash, and loan financing balance for buying property in Kolkata.",
    h1: "Property Down Payment & Initial Cash Requirement Calculator",
    lead: "Calculate the exact upfront savings and down payment needed to purchase a home in Kolkata, factoring in RBI loan-to-value (LTV) limits, stamp duty, registration, and initial milestone payments.",
    sections: [
      {
        h2: "RBI Loan-to-Value (LTV) Guidelines Explained",
        content: "Under Reserve Bank of India mandates, banks finance up to 90% for property loans up to Rs 30 Lakhs, up to 80% for loans between Rs 30 Lakhs and Rs 75 Lakhs, and up to 75% for loans exceeding Rs 75 Lakhs. The remaining balance represents your mandatory own-contribution down payment.",
      },
      {
        h2: "Upfront Cash Reserve Planning for Homebuyers",
        content: "In addition to the 10% to 25% down payment, buyers must set aside liquidity for booking tokens, legal consultation fees, stamp duty, registration charges, and initial fit-out expenses.",
      },
      {
        h2: "Structured Payment Plan Advisory",
        content: "Astittva Marketing guides clients through construction-linked payment plans (CLP) and subvention schemes offered by premier Kolkata developers to ease upfront financial requirements.",
      },
    ],
  },
  {
    path: "/calculators/capital-gains-tax",
    rawTitle: "Capital Gains Tax Calculator",
    description: "Calculate short-term and long-term capital gains tax (LTCG / STCG) on real estate property sales in India.",
    h1: "Capital Gains Tax Calculator: Real Estate Sales in India",
    lead: "Calculate Long-Term Capital Gains (LTCG) and Short-Term Capital Gains (STCG) on real estate property transactions in India. Identify potential tax liabilities and evaluate reinvestment exemptions under Section 54 and 54EC.",
    sections: [
      {
        h2: "Understanding Real Estate Capital Gains Rules",
        content: "Properties held for more than 24 months are classified as long-term capital assets. Post-Union Budget amendments, LTCG on immovable property is taxed at 12.5% without indexation (or under grandfathered provisions for assets acquired prior to the cutoff date). STCG is taxed at applicable slab rates.",
      },
      {
        h2: "Tax Exemption Strategies Under Section 54 & 54EC",
        content: "Property sellers can legally minimize or eliminate capital gains liabilities by reinvesting net capital proceeds into another residential house property within statutory timelines under Section 54, or by investing in designated capital gains bonds under Section 54EC.",
      },
      {
        h2: "Secondary Market Resale & Tax Advisory",
        content: "Our resale advisory desk works closely with chartered accountants to help property sellers in Kolkata structure smooth, legally compliant transactions while optimizing net proceeds.",
      },
    ],
  },
  {
    path: "/calculators/brokerage",
    rawTitle: "Real Estate Brokerage Calculator",
    description: "Calculate real estate brokerage fees and GST applicable on property buy, sell, and rent transactions in Kolkata.",
    h1: "Real Estate Brokerage & Commission Calculator for Kolkata",
    lead: "Calculate standard real estate brokerage commissions and applicable 18% GST for residential property purchases, sales, and rental leases in Kolkata and New Town.",
    sections: [
      {
        h2: "Standard Real Estate Brokerage Rates in Kolkata",
        content: "In Kolkata, residential primary purchases often feature zero brokerage when representing developer inventory. For secondary market resales, standard commissions range between 1% and 2% plus 18% GST. For rental leasing, standard brokerage is typically equivalent to one month's rent.",
      },
      {
        h2: "Transparent Fee Structure & Scope of Services",
        content: "A reputable real estate consultant manages title search due diligence, site visits, price negotiations, sale deed drafting, bank home loan coordination, and registration desk liaison. All statutory taxes such as GST are transparently disclosed.",
      },
      {
        h2: "Why Consult Astittva Marketing Advisory",
        content: "Astittva Marketing offers institutional-grade advisory with transparent documentation, ensuring zero surprise fees or hidden transaction charges.",
      },
    ],
  },
];

const ENRICHED_CALCULATOR_PAGES = CALCULATOR_PAGES.map((page) => {
  const calcSlug = String(page.path || "")
    .replace(/^\/calculators\//, "")
    .replace(/\/+$/, "");
  const entry = CALCULATOR_GUIDES_PARSED[calcSlug];
  if (!entry) return page;
  return {
    ...page,
    guide: entry.heading ? entry : entry.guide || null,
    faqs: Array.isArray(entry.faqs) ? entry.faqs : [],
  };
});

function buildCalculatorGuideAndFaqHtml(page) {
  let html = "";
  if (page.guide) {
    const g = page.guide;
    const guideSections = (g.sections || [])
      .map((sec) => {
        const paras = (sec.paragraphs || [])
          .map(
            (p) =>
              `<p style="font-family:'Manrope',sans-serif;font-size:15px;line-height:1.75;color:#3A3A3A;margin:10px 0;">${escapeHtml(p)}</p>`
          )
          .join("\n");

        const bullets =
          Array.isArray(sec.bullets) && sec.bullets.length > 0
            ? `<ul style="margin:12px 0;padding-left:20px;font-family:'Manrope',sans-serif;font-size:15px;line-height:1.75;color:#3A3A3A;">${sec.bullets
                .map((b) => `<li style="margin:6px 0;">${escapeHtml(b)}</li>`)
                .join("")}</ul>`
            : "";

        let tableHtml = "";
        if (sec.table && Array.isArray(sec.table.headers) && Array.isArray(sec.table.rows)) {
          const ths = sec.table.headers
            .map(
              (h) =>
                `<th style="padding:10px 12px;border-bottom:1px solid #DAC1BF;text-align:left;background:#FAF3EC;color:#201B15;">${escapeHtml(h)}</th>`
            )
            .join("");
          const trs = sec.table.rows
            .map(
              (row) =>
                `<tr>${row
                  .map(
                    (cell) =>
                      `<td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#3A3A3A;">${escapeHtml(cell)}</td>`
                  )
                  .join("")}</tr>`
            )
            .join("");
          tableHtml = `<div style="overflow-x:auto;margin:16px 0;"><table style="width:100%;border-collapse:collapse;border:1px solid #DAC1BF;font-size:14px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
        }

        return `
        <section style="margin:24px 0;padding-top:20px;border-top:1px solid #EAE0D5;">
          <h3 style="font-family:'Cinzel',serif;font-size:20px;color:#3B0A11;margin:0 0 10px;">${escapeHtml(sec.subheading)}</h3>
          ${paras}
          ${bullets}
          ${tableHtml}
        </section>`;
      })
      .join("\n");

    html += `
      <article style="margin:28px 0;padding:28px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;">
        ${g.eyebrow ? `<div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#8A501C;margin-bottom:8px;">${escapeHtml(g.eyebrow)}</div>` : ""}
        <h2 style="font-family:'Cinzel',serif;font-size:24px;color:#3B0A11;margin:0 0 12px;">${escapeHtml(g.heading)}</h2>
        <p style="font-family:'Manrope',sans-serif;font-size:16px;line-height:1.75;color:#3A3A3A;margin:0 0 14px;">${escapeHtml(g.intro)}</p>
        ${guideSections}
      </article>`;
  }

  if (Array.isArray(page.faqs) && page.faqs.length > 0) {
    const faqItems = page.faqs
      .map(
        (faq) => `
        <div style="margin:14px 0;padding:16px 18px;background:#FFF8F4;border:1px solid #EAE0D5;border-radius:6px;">
          <h3 style="font-family:'Manrope',sans-serif;font-size:16px;font-weight:700;color:#201B15;margin:0 0 8px;">${escapeHtml(faq.q)}</h3>
          <p style="font-family:'Manrope',sans-serif;font-size:15px;line-height:1.7;color:#4A4A4A;margin:0;">${escapeHtml(faq.a)}</p>
        </div>`
      )
      .join("\n");

    html += `
      <section style="margin:28px 0;padding:28px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;">
        <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 14px;">Frequently Asked Questions</h2>
        ${faqItems}
      </section>`;
  }

  return html;
}

function buildCrawlableBody(page, context = {}) {
  const { topProperties = [], recentBlogs = [] } = context;

  const isEnrichedCalc = Boolean(page.guide || (page.path && page.path.startsWith("/calculators/") && Array.isArray(page.faqs) && page.faqs.length > 0));
  let sectionsHtml = "";
  if (isEnrichedCalc) {
    sectionsHtml = buildCalculatorGuideAndFaqHtml(page);
  } else if (page.type === "blog") {
    const blogObj = page.blog || { slug: (page.path || "").replace(/^\/blogs\//, ""), title: page.h1, short_description: page.lead, body: "" };
    const blogSlug = String(blogObj.slug || (page.path || "").replace(/^\/blogs\//, "")).replace(/\/+$/, "");
    const { faqs: blogFaqs, hasInlineFaqSection } = BLOG_FAQS.extractOrBuildBlogFaqs(blogObj);
    const rawBody = blogObj.body ? sanitizeStaticBlogBody(blogObj.body) : "";
    let topInjectionHtml = "";
    if (blogSlug === WB_REGISTRATION_BLOG_SLUG && WB_STAMP_DUTY_SUMMARY_2026) {
      const ths = WB_STAMP_DUTY_SUMMARY_2026.columns
        .map((c) => `<th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;color:#2C0002;">${escapeHtml(c)}</th>`)
        .join("");
      const trs = WB_STAMP_DUTY_SUMMARY_2026.rows
        .map((row) => `<tr>${row.map((cell) => `<td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#201B15;">${escapeHtml(cell)}</td>`).join("")}</tr>`)
        .join("");
      topInjectionHtml += `
        <section style="margin:0 0 24px;padding:24px;background:#FFFFFF;border:2px solid #C9854C;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 10px;">${escapeHtml(WB_STAMP_DUTY_SUMMARY_2026.heading)}</h2>
          <p style="font-size:15px;color:#3A3A3A;line-height:1.7;margin:0 0 14px;">${escapeHtml(WB_STAMP_DUTY_SUMMARY_2026.intro)}</p>
          <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DAC1BF;font-size:14px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>
          <p style="font-size:12.5px;color:#544341;margin:10px 0 14px;">${escapeHtml(WB_STAMP_DUTY_SUMMARY_2026.footnote)}</p>
          <a href="${WB_STAMP_DUTY_SUMMARY_2026.calculatorPath}" style="display:inline-block;padding:12px 20px;background:#4B0F0F;color:#FFFFFF;font-weight:700;font-size:13px;border-radius:6px;text-decoration:none;">${escapeHtml(WB_STAMP_DUTY_SUMMARY_2026.calculatorLabel)}</a>
        </section>`;
    }
    if (WBRERA_PAIR_SLUGS && (blogSlug === WBRERA_PAIR_SLUGS.primary || blogSlug === WBRERA_PAIR_SLUGS.approvedVsRejected)) {
      const targetSlug = blogSlug === WBRERA_PAIR_SLUGS.primary ? WBRERA_PAIR_SLUGS.approvedVsRejected : WBRERA_PAIR_SLUGS.primary;
      const targetLabel = blogSlug === WBRERA_PAIR_SLUGS.primary
        ? "Open Official Approved vs Rejected WBRERA Portal Guide →"
        : "Open Complete Pre-Booking WBRERA & 30-Year EC Checklist →";
      topInjectionHtml += `
        <section style="margin:0 0 22px;padding:18px 20px;background:#FDF2E7;border:1px solid #D9B36C;border-radius:8px;">
          <p style="margin:0 0 8px;font-size:14px;font-weight:600;color:#2C0002;">Companion West Bengal RERA Resource:</p>
          <a href="/blogs/${escapeHtml(targetSlug)}" style="color:#4B0F0F;font-weight:700;text-decoration:underline;">${escapeHtml(targetLabel)}</a>
        </section>`;
    }
    let chinarParkHtml = "";
    if (blogSlug === CHINAR_PARK_BLOG_SLUG && Array.isArray(CHINAR_PARK_CURATED_FLATS) && CHINAR_PARK_CURATED_FLATS.length > 0) {
      const chRows = CHINAR_PARK_CURATED_FLATS.map((item) => {
        const liveMatch = topProperties.find((p) => PROPERTY_SEO.buildPropertySlug(p) === item.slug);
        const bhk = liveMatch?.bedrooms || item.bhk;
        const price = liveMatch ? PROPERTY_SEO.formatPropertyPriceDisplay(liveMatch) : item.price;
        return `<tr>
          <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;"><a href="/properties/${escapeHtml(item.slug)}" style="color:#4B0F0F;font-weight:700;text-decoration:underline;">${escapeHtml(item.name)}</a></td>
          <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#3A3A3A;">${escapeHtml(item.distance)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#201B15;">${escapeHtml(bhk)}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;font-weight:700;color:#2C0002;">${escapeHtml(price)}</td>
        </tr>`;
      }).join("");
      chinarParkHtml = `
        <section style="margin:24px 0;padding:24px;background:#FFFFFF;border:1px solid #DAC1BF;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 10px;">Top 5 Flats Near Chinar Park Metro (2026)</h2>
          <p style="font-size:14px;color:#3A3A3A;margin:0 0 12px;">WBRERA-verified residential developments within 6–10 minutes of Chinar Park Crossing and New Town smart corridors:</p>
          <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DAC1BF;font-size:14px;"><thead><tr><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Project Name</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Distance / Corridor</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">BHK</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Starting Price</th></tr></thead><tbody>${chRows}</tbody></table></div>
        </section>`;
    }
    const extraFaqHtml =
      !hasInlineFaqSection && blogFaqs.length > 0
        ? `
      <section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;">
        <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 14px;">Frequently Asked Questions</h2>
        ${blogFaqs
          .map(
            (f) =>
              `<div style="margin:12px 0;padding:14px;background:#FFF8F4;border:1px solid #EAE0D5;border-radius:6px;"><h3 style="margin:0 0 6px;font-size:16px;color:#201B15;">${escapeHtml(f.q)}</h3><p style="margin:0;font-size:14px;color:#4A4A4A;line-height:1.65;">${escapeHtml(f.a)}</p></div>`
          )
          .join("\n")}
      </section>`
        : "";
    if (rawBody) {
      sectionsHtml = `
      ${topInjectionHtml}
      <article class="blog-prose" style="margin:28px 0;padding:28px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;font-family:'Manrope',sans-serif;font-size:16px;line-height:1.8;color:#201B15;">
        ${rawBody}
      </article>
      ${chinarParkHtml}
      ${extraFaqHtml}
    `;
    } else {
      const fallbackSections = (page.sections || [])
        .map(
          (sec) => `
          <section style="margin:20px 0;">
            <h2 style="font-family:'Cinzel',serif;font-size:20px;color:#3B0A11;margin-bottom:8px;">${escapeHtml(sec.h2)}</h2>
            <p style="margin:0;color:#3A3A3A;">${escapeHtml(sec.content)}</p>
          </section>`
        )
        .join("\n");
      sectionsHtml = `
      ${topInjectionHtml}
      <article class="blog-prose" style="margin:28px 0;padding:28px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;font-family:'Manrope',sans-serif;font-size:16px;line-height:1.8;color:#201B15;">
        <p style="margin:0 0 14px;">${escapeHtml(page.lead || "")}</p>
        ${fallbackSections}
      </article>
      ${chinarParkHtml}
      ${extraFaqHtml}
    `;
    }
  } else if (page.type === "property") {
    const propSlug = String((page.path || "").replace(/^\/properties\//, "")).replace(/\/+$/, "");
    const propEnrich = PROJECT_ENRICHMENTS_PARSED[propSlug];
    const baseSectionsHtml = (page.sections || [])
      .map(
        (sec) => `
      <section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:6px;">
        <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin-bottom:12px;">${sec.h2}${/[.!?]$/.test(sec.h2) ? "" : "."}</h2>
        <p style="font-family:'Manrope',sans-serif;font-size:16px;line-height:1.75;color:#3A3A3A;">${sec.content}</p>
      </section>`
      )
      .join("\n");
    let enrichHtml = "";
    if (propEnrich) {
      const paras = (propEnrich.overviewParagraphs || [])
        .map((para) => `<p style="font-size:16px;line-height:1.75;color:#3A3A3A;margin:10px 0;">${escapeHtml(para)}</p>`)
        .join("\n");
      let tableHtml = "";
      if (Array.isArray(propEnrich.tableColumns) && Array.isArray(propEnrich.tableRows) && propEnrich.tableRows.length > 0) {
        const ths = propEnrich.tableColumns
          .map((c) => `<th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;color:#2C0002;">${escapeHtml(c)}</th>`)
          .join("");
        const trs = propEnrich.tableRows
          .map((r) => `<tr>${r.map((cell) => `<td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#201B15;">${escapeHtml(cell)}</td>`).join("")}</tr>`)
          .join("");
        tableHtml = `<section style="margin:28px 0;padding:24px;background:#FFFFFF;border:1px solid #DAC1BF;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">${escapeHtml(propEnrich.tableHeading)}</h2>
          <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DAC1BF;font-size:14px;"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>
          ${propEnrich.tableFootnote ? `<p style="font-size:12.5px;color:#544341;margin:10px 0 0;">${escapeHtml(propEnrich.tableFootnote)}</p>` : ""}
        </section>`;
      }
      const highlightsList = (propEnrich.highlights || [])
        .map((h) => `<li style="margin:6px 0;color:#3A3A3A;line-height:1.7;">${escapeHtml(h)}</li>`)
        .join("");
      const faqsList = (propEnrich.faqs || [])
        .map(
          (f) =>
            `<div style="margin:12px 0;padding:14px;background:#FFF8F4;border:1px solid #EAE0D5;border-radius:6px;"><h3 style="margin:0 0 6px;font-size:16px;color:#201B15;">${escapeHtml(f.q)}</h3><p style="margin:0;font-size:14px;color:#4A4A4A;line-height:1.65;">${escapeHtml(f.a)}</p></div>`
        )
        .join("\n");
      enrichHtml = `
        <section style="margin:28px 0;padding:26px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">${escapeHtml(propEnrich.overviewHeading)}</h2>
          ${paras}
        </section>
        ${tableHtml}
        ${highlightsList ? `<section style="margin:28px 0;padding:24px;background:#FDF2E7;border:1px solid #EAE0D5;border-radius:8px;"><h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">${escapeHtml(propEnrich.connectivityHeading)}</h2><ul style="padding-left:20px;margin:0;">${highlightsList}</ul></section>` : ""}
        ${faqsList ? `<section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;"><h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">Frequently Asked Questions: ${escapeHtml(propEnrich.projectName)}</h2>${faqsList}</section>` : ""}
      `;
    }
    sectionsHtml = `${baseSectionsHtml}\n${enrichHtml}`;
  } else if (page.path && page.path.startsWith("/locations/")) {
    const locSlug = page.path.replace(/^\/locations\//, "").replace(/\/+$/, "");
    const locObj = LOCATIONS_DATA_PARSED[locSlug];
    if (locObj) {
      const overviewParas = (locObj.overview || [])
        .map((p) => `<p style="font-size:16px;line-height:1.75;color:#3A3A3A;margin:10px 0;">${escapeHtml(p)}</p>`)
        .join("\n");
      const featuredIds = locObj.featuredPropertyIds || [];
      const featuredMatches = featuredIds
        .map((fid) => topProperties.find((p) => String(p.id || p._id) === String(fid)))
        .filter(Boolean);
      const keywords = locObj.propertyFilterKeywords || [];
      const excluded = locObj.excludedPropertyKeywords || [];
      const keywordMatches = topProperties.filter((p) => {
        if (featuredMatches.some((f) => String(f.id || f._id) === String(p.id || p._id))) return false;
        const strictHaystack = `${p.location || ""} ${p.locality || ""} ${p.city || ""} ${p.project_name || ""} ${p.slug || ""}`.toLowerCase();
        if (excluded.some((ex) => strictHaystack.includes(ex.toLowerCase()))) return false;
        const haystack = locObj.strictLocationFilter ? strictHaystack : `${strictHaystack} ${p.description || ""}`;
        return keywords.some((kw) => haystack.includes(kw.toLowerCase()));
      });
      const locMatchedProps = [...featuredMatches, ...keywordMatches].slice(0, 6);
      const locPropsHtml = locMatchedProps
        .map(
          (p) => `
          <a href="/properties/${PROPERTY_SEO.buildPropertySlug(p)}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:6px 12px;background:#FFFFFF;border:1px solid #DAC1BF;border-radius:6px;text-decoration:none;margin:4px 8px 4px 0;font-size:13px;">
            ${escapeHtml(PROPERTY_SEO.formatPropertyTitleName(p.project_name))} (${escapeHtml(PROPERTY_SEO.formatPropertyPriceDisplay(p))})
          </a>`
        )
        .join("");
      const buyerNotesHtml =
        locObj.buyerNotes && Array.isArray(locObj.buyerNotes.paragraphs)
          ? `<section style="margin:28px 0;padding:24px;background:#FFFFFF;border:1px solid #DAC1BF;border-radius:8px;">
              <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">${escapeHtml(locObj.buyerNotes.heading)}</h2>
              ${locObj.buyerNotes.paragraphs
                .map((para) => `<p style="font-size:15.5px;line-height:1.75;color:#3A3A3A;margin:10px 0;">${escapeHtml(para)}</p>`)
                .join("\n")}
            </section>`
          : "";
      const connHtml = (locObj.connectivity || [])
        .map((c) => `<li><strong>${escapeHtml(c.title)}:</strong> ${escapeHtml(c.desc)}</li>`)
        .join("");
      const faqHtml = (locObj.faqs || [])
        .map((f) => `<div style="margin:12px 0;padding:14px;background:#FFF8F4;border:1px solid #EAE0D5;border-radius:6px;"><h3 style="margin:0 0 6px;font-size:16px;color:#201B15;">${escapeHtml(f.q)}</h3><p style="margin:0;font-size:14px;color:#4A4A4A;line-height:1.65;">${escapeHtml(f.a)}</p></div>`)
        .join("");

      let corridorComparisonTableHtml = "";
      if (locSlug === "em-bypass" && Array.isArray(EM_BYPASS_COMPARISON_SNAPSHOT) && EM_BYPASS_COMPARISON_SNAPSHOT.length > 0) {
        const emRows = EM_BYPASS_COMPARISON_SNAPSHOT.map((row) => {
          const liveMatch = topProperties.find((p) => PROPERTY_SEO.buildPropertySlug(p) === row.slug);
          const price = liveMatch ? PROPERTY_SEO.formatPropertyPriceDisplay(liveMatch) : row.price;
          return `<tr>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;"><a href="/properties/${escapeHtml(row.slug)}" style="color:#4B0F0F;font-weight:700;text-decoration:underline;">${escapeHtml(row.name)}</a></td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#3A3A3A;">${escapeHtml(row.locality)}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#201B15;">${escapeHtml(liveMatch?.bedrooms || row.bhk)}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#3A3A3A;">${escapeHtml(row.area)}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;font-weight:700;color:#2C0002;">${escapeHtml(price)}</td>
          </tr>`;
        }).join("");
        corridorComparisonTableHtml = `<section style="margin:28px 0;padding:24px;background:#FFFFFF;border:1px solid #DAC1BF;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">Top EM Bypass Projects (2026 Prices)</h2>
          <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DAC1BF;font-size:14px;"><thead><tr><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Project Name</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Stretch / Node</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Configurations</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Super Built-up Area</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Starting Price</th></tr></thead><tbody>${emRows}</tbody></table></div>
        </section>`;
      } else if (locObj.showComparisonTable && locMatchedProps.length > 0) {
        const dynRows = locMatchedProps.map((p) => {
          const propSlug = PROPERTY_SEO.buildPropertySlug(p);
          return `<tr>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;"><a href="/properties/${escapeHtml(propSlug)}" style="color:#4B0F0F;font-weight:700;text-decoration:underline;">${escapeHtml(PROPERTY_SEO.formatPropertyTitleName(p.project_name))}</a></td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#3A3A3A;">${escapeHtml(PROPERTY_SEO.formatPropertyLocationDisplay(p))}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#201B15;">${escapeHtml(PROPERTY_SEO.formatBhkSummary(p.bedrooms) || p.property_type || "Apartment / Plot")}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;color:#3A3A3A;">${escapeHtml(PROPERTY_SEO.formatPropertyAreaDisplay(p.area_sqft))}</td>
            <td style="padding:10px 12px;border-bottom:1px solid #EAE0D5;font-weight:700;color:#2C0002;">${escapeHtml(PROPERTY_SEO.formatPropertyPriceDisplay(p))}</td>
          </tr>`;
        }).join("");
        corridorComparisonTableHtml = `<section style="margin:28px 0;padding:24px;background:#FFFFFF;border:1px solid #DAC1BF;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">Verified Projects in ${escapeHtml(locObj.name)} (2026 Prices)</h2>
          <div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;border:1px solid #DAC1BF;font-size:14px;"><thead><tr><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Project Name</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Locality</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Configurations</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Area / Size</th><th style="padding:10px 12px;text-align:left;background:#FDF2E7;border-bottom:2px solid #DAC1BF;">Starting Price</th></tr></thead><tbody>${dynRows}</tbody></table></div>
        </section>`;
      }

      sectionsHtml = `
        <section style="margin:28px 0;padding:26px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;">
          <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">${escapeHtml(locObj.name)} Real Estate Overview &amp; Price Benchmarks</h2>
          ${overviewParas}
          <p style="margin:14px 0 0;font-size:14px;color:#3B0A11;font-weight:600;">Starting Capital: ${escapeHtml(locObj.startingPrice)} | Avg Rate: ${escapeHtml(locObj.avgSqftRate)} | Rental Yield: ${escapeHtml(locObj.rentalYield)}</p>
          <p style="margin:6px 0 0;font-size:12.5px;color:#544341;">Indicative 2026 ranges; exact rates vary by tower, floor rise &amp; RERA phase.</p>
        </section>
        ${buyerNotesHtml}
        ${connHtml ? `<section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;"><h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">Connectivity &amp; Infrastructure</h2><ul style="padding-left:20px;line-height:1.75;color:#3A3A3A;">${connHtml}</ul></section>` : ""}
        ${locPropsHtml ? `<section style="margin:28px 0;padding:24px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:8px;"><h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">Verified Projects in ${escapeHtml(locObj.name)}</h2><div>${locPropsHtml}</div></section>` : ""}
        ${corridorComparisonTableHtml}
        ${faqHtml ? `<section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;"><h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 12px;">Frequently Asked Questions: ${escapeHtml(locObj.name)}</h2>${faqHtml}</section>` : ""}
      `;
    }
  }
  if (!sectionsHtml) {
    sectionsHtml = (page.sections || [])
      .map(
        (sec) => `
      <section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:6px;">
        <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin-bottom:12px;">${sec.h2}${/[.!?]$/.test(sec.h2) ? "" : "."}</h2>
        <p style="font-family:'Manrope',sans-serif;font-size:16px;line-height:1.75;color:#3A3A3A;">${sec.content}</p>
      </section>`
      )
      .join("\n");

    const visibleFaqSource = page.path === "/" ? HOMEPAGE_FAQS : Array.isArray(page.faqs) ? page.faqs : [];
    if (visibleFaqSource.length > 0) {
      sectionsHtml += `
      <section style="margin:28px 0;padding:24px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:8px;">
        <h2 style="font-family:'Cinzel',serif;font-size:22px;color:#3B0A11;margin:0 0 14px;">Frequently Asked Questions</h2>
        ${visibleFaqSource
          .map(
            (faq) =>
              `<div style="margin:12px 0;padding:14px;background:#FFF8F4;border:1px solid #EAE0D5;border-radius:6px;"><h3 style="margin:0 0 6px;font-size:16px;color:#201B15;">${escapeHtml(faq.q)}</h3><p style="margin:0;font-size:14px;color:#4A4A4A;line-height:1.65;">${escapeHtml(faq.a)}</p></div>`
          )
          .join("\n")}
      </section>`;
    }
  }

  let contextualLinksHtml = "";

  if (page.type === "property") {
    // Pick 3-4 other properties for cross-linking
    const otherProps = topProperties.filter(p => !page.path.includes(p.slug || p.id)).slice(0, 4);
    const otherPropsHtml = otherProps.map(p => `
      <a href="/properties/${PROPERTY_SEO.buildPropertySlug(p)}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:5px 10px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;margin:4px 6px 4px 0;">
        ${PROPERTY_SEO.formatPropertyTitleName(p.project_name)} (${PROPERTY_SEO.formatPropertyLocationDisplay(p)})
      </a>
    `).join("");

    const locBc = PROPERTY_SEO.getLocalityBreadcrumbTarget(page.property || {});
    const corridorHubLinkHtml =
      locBc && locBc.path && locBc.path.startsWith("/locations/")
        ? `<a href="${escapeHtml(locBc.path)}" style="color:#4B0F0F;text-decoration:underline;">Explore ${escapeHtml(locBc.name)} Corridor Hub &rarr;</a><span style="color:#CCC;">•</span>`
        : "";
    contextualLinksHtml = `
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Buyer Advisory &amp; Related Kolkata Portals</h3>
        <p style="font-size:14px;color:#555;margin-bottom:12px;">Planning to purchase or evaluate this luxury development? Use our verified advisory resources:</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;margin-bottom:14px;">
          ${corridorHubLinkHtml}
          <a href="/properties" style="color:#B4773F;text-decoration:none;">← Browse All Kolkata Properties</a>
          <span style="color:#CCC;">•</span>
          <a href="/calculators/home-loan-emi" style="color:#B4773F;text-decoration:none;">Calculate Home Loan EMI</a>
          <span style="color:#CCC;">•</span>
          <a href="/calculators/registration-cost" style="color:#B4773F;text-decoration:none;">Stamp Duty &amp; Registration Cost</a>
          <span style="color:#CCC;">•</span>
          <a href="/resale" style="color:#B4773F;text-decoration:none;">Curated Resale Portfolio</a>
          <span style="color:#CCC;">•</span>
          <a href="/contact" style="color:#B4773F;text-decoration:none;">Schedule Private Site Visit</a>
        </div>
        ${otherPropsHtml ? `
        <div style="padding-top:12px;border-top:1px solid #E8DED2;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#737373;letter-spacing:0.05em;margin-bottom:8px;">Other Verified Developments in Kolkata</div>
          <div>${otherPropsHtml}</div>
        </div>` : ""}
      </section>
    `;
  } else if (page.type === "blog") {
    // Pick 5 other blogs for cross-linking
    const otherBlogs = recentBlogs.filter(b => !page.path.includes(b.slug)).slice(0, 6);
    const otherBlogsHtml = otherBlogs.map(b => `
      <a href="/blogs/${b.slug}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:5px 10px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;margin:4px 6px 4px 0;font-size:12.5px;">
        ${b.title}
      </a>
    `).join("");

    const slugClean = String(page.path || "").replace(/^\/blogs\//, "").replace(/\/+$/, "");
    let blogCorridorBannerHtml = "";
    if (
      slugClean === "real-estate-in-salt-lake-city-kolkata-property-prices-investment-returns-financial-guide" ||
      slugClean === "orange-line-metro-to-sector-v-what-it-means-for-kolkata-property-buyers" ||
      slugClean === "buying-flat-near-sector-v-it-professionals-guide"
    ) {
      blogCorridorBannerHtml = `<section style="margin:20px 0 0;padding:18px 20px;background:#FDF2E7;border:1px solid #D9B36C;border-radius:8px;">
        <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#2C0002;">Explore Salt Lake &amp; Sector V 2026 Property Guide:</p>
        <a href="/locations/salt-lake" style="color:#4B0F0F;font-weight:700;text-decoration:underline;">Open Salt Lake &amp; Sector V Location Hub →</a>
      </section>`;
    } else if (slugClean === "new-alipore-vs-south-kolkata-heritage-addresses-property-guide") {
      blogCorridorBannerHtml = `<section style="margin:20px 0 0;padding:18px 20px;background:#FDF2E7;border:1px solid #D9B36C;border-radius:8px;">
        <p style="margin:0 0 8px;font-size:14px;font-weight:700;color:#2C0002;">Compare Verified South Kolkata &amp; New Alipore Corridors:</p>
        <a href="/locations/south-kolkata" style="color:#4B0F0F;font-weight:700;text-decoration:underline;margin-right:16px;">South Kolkata Hub →</a>
        <a href="/locations/new-alipore" style="color:#4B0F0F;font-weight:700;text-decoration:underline;">New Alipore Hub →</a>
      </section>`;
    }

    contextualLinksHtml = `
      ${blogCorridorBannerHtml}
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Editorial Resources &amp; Related Analysis</h3>
        <p style="font-size:14px;color:#555;margin-bottom:12px;">Explore verified property developments and financial modeling related to this analysis:</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;margin-bottom:14px;">
          <a href="/blogs" style="color:#B4773F;text-decoration:none;">← All Real Estate Articles</a>
          <span style="color:#CCC;">•</span>
          <a href="/properties" style="color:#B4773F;text-decoration:none;">Explore Luxury Properties in Kolkata</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/new-town-rajarhat" style="color:#B4773F;text-decoration:none;">New Town &amp; Rajarhat Insights</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/em-bypass" style="color:#B4773F;text-decoration:none;">EM Bypass Developments</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/salt-lake" style="color:#B4773F;text-decoration:none;">Salt Lake &amp; Sector V Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/howrah" style="color:#B4773F;text-decoration:none;">Howrah Waterfront Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/joka" style="color:#B4773F;text-decoration:none;">Joka &amp; DH Road Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/south-kolkata" style="color:#B4773F;text-decoration:none;">South Kolkata Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/bt-road-madhyamgram" style="color:#B4773F;text-decoration:none;">BT Road &amp; Madhyamgram Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/properties/ps-sansara-howrah" style="color:#B4773F;text-decoration:none;">PS Sansara Howrah (Ganga-View)</a>
          <span style="color:#CCC;">•</span>
          <a href="/properties/sattvik-gateway-new-town" style="color:#B4773F;text-decoration:none;">Sattvik Gateway New Town</a>
          <span style="color:#CCC;">•</span>
          <a href="/calculators/property-roi" style="color:#B4773F;text-decoration:none;">Property ROI &amp; Yield Calculator</a>
        </div>
        ${otherBlogsHtml ? `
        <div style="padding-top:12px;border-top:1px solid #E8DED2;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#737373;letter-spacing:0.05em;margin-bottom:8px;">Related Market Reports &amp; Analyses</div>
          <div>${otherBlogsHtml}</div>
        </div>` : ""}
      </section>
    `;
  } else if (page.path === "/properties") {
    const propLinks = topProperties.map(p => `
      <a href="/properties/${PROPERTY_SEO.buildPropertySlug(p)}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:5px 10px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;margin:4px 6px 4px 0;font-size:12.5px;">
        ${PROPERTY_SEO.formatPropertyTitleName(p.project_name)} (${PROPERTY_SEO.formatPropertyLocationDisplay(p)})
      </a>
    `).join("");

    contextualLinksHtml = `
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Verified Luxury Projects Directory</h3>
        <div style="margin-bottom:14px;">${propLinks}</div>
        <div style="font-size:13px;font-weight:600;display:flex;gap:12px;flex-wrap:wrap;">
          <a href="/locations/new-town-rajarhat" style="color:#B4773F;text-decoration:none;">New Town &amp; Rajarhat Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/em-bypass" style="color:#B4773F;text-decoration:none;">EM Bypass Corridor</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/new-alipore" style="color:#B4773F;text-decoration:none;">New Alipore Hub</a>
          <span style="color:#CCC;">•</span>
          <a href="/resale" style="color:#B4773F;text-decoration:none;">Resale Properties</a>
        </div>
      </section>
    `;
  } else if (page.path === "/blogs") {
    // List ALL published blogs on the /blogs hub page so every single blog post has an internal link!
    const blogLinks = recentBlogs.map(b => `
      <a href="/blogs/${b.slug}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:5px 10px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;margin:4px 6px 4px 0;font-size:12px;">
        ${b.title}
      </a>
    `).join("");

    contextualLinksHtml = `
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Complete Astittva Journal Index</h3>
        <div style="margin-bottom:14px;max-height:400px;overflow-y:auto;padding-right:6px;">${blogLinks}</div>
        <div style="font-size:13px;font-weight:600;display:flex;gap:12px;flex-wrap:wrap;padding-top:10px;border-top:1px solid #E8DED2;">
          <a href="/properties" style="color:#B4773F;text-decoration:none;">Explore Properties</a>
          <span style="color:#CCC;">•</span>
          <a href="/calculators" style="color:#B4773F;text-decoration:none;">Financial Calculators</a>
          <span style="color:#CCC;">•</span>
          <a href="/news" style="color:#B4773F;text-decoration:none;">Market News</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/new-town-rajarhat" style="color:#B4773F;text-decoration:none;">New Town &amp; Rajarhat Insights</a>
        </div>
      </section>
    `;
  } else if (page.path.startsWith("/calculators")) {
    contextualLinksHtml = `
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Real Estate Financial &amp; Planning Suite</h3>
        <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:13px;font-weight:600;">
          <a href="/calculators/home-loan-emi" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Home Loan EMI</a>
          <a href="/calculators/property-affordability" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Affordability</a>
          <a href="/calculators/registration-cost" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">WB Stamp Duty &amp; Registration</a>
          <a href="/calculators/stamp-duty-registration" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Stamp Duty Calculator</a>
          <a href="/calculators/capital-gains-tax" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Capital Gains Tax</a>
          <a href="/calculators/property-roi" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Property ROI</a>
          <a href="/calculators/rental-yield" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Rental Yield</a>
          <a href="/calculators/rent-vs-buy" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Rent vs Buy</a>
          <a href="/calculators/down-payment" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Down Payment</a>
          <a href="/calculators/brokerage" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Brokerage</a>
          <a href="/calculators/area-conversion" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Area Unit Conversion</a>
          <a href="/calculators/price-per-sqft" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Price Per Sq Ft</a>
          <a href="/calculators/construction-cost" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Construction Cost</a>
          <a href="/calculators/property-appreciation" style="color:#3B0A11;background:#FAF8F5;padding:4px 8px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Property Appreciation</a>
        </div>
      </section>
    `;
  } else if (page.path === "/career") {
    contextualLinksHtml = `
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Current Openings</h3>
        <p style="font-size:14px;color:#555;margin-bottom:12px;">Explore active job openings and career opportunities across our advisory practice:</p>
        <div style="font-size:13px;font-weight:600;">
          <a href="/careers/jobs" style="color:#B4773F;text-decoration:none;">→ View All Active Job Openings &amp; Apply Online</a>
        </div>
      </section>
    `;
  } else if (page.path.startsWith("/locations")) {
    contextualLinksHtml = `
      <section style="margin:28px 0;padding:20px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Explore Other Kolkata Micro-Markets</h3>
        <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;">
          <a href="/locations/new-town-rajarhat" style="color:#B4773F;text-decoration:none;">New Town &amp; Rajarhat</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/em-bypass" style="color:#B4773F;text-decoration:none;">EM Bypass Kolkata</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/new-alipore" style="color:#B4773F;text-decoration:none;">New Alipore Kolkata</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/salt-lake" style="color:#B4773F;text-decoration:none;">Salt Lake &amp; Sector V</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/howrah" style="color:#B4773F;text-decoration:none;">Howrah Waterfront</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/joka" style="color:#B4773F;text-decoration:none;">Joka &amp; DH Road</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/south-kolkata" style="color:#B4773F;text-decoration:none;">South Kolkata</a>
          <span style="color:#CCC;">•</span>
          <a href="/locations/bt-road-madhyamgram" style="color:#B4773F;text-decoration:none;">BT Road &amp; Madhyamgram</a>
          <span style="color:#CCC;">•</span>
          <a href="/properties" style="color:#B4773F;text-decoration:none;">All Kolkata Listings</a>
          <span style="color:#CCC;">•</span>
          <a href="/resale" style="color:#B4773F;text-decoration:none;">Resale Apartments</a>
        </div>
      </section>
    `;
  } else if (page.path === "/") {
    const prioritySlugs = ["ps-sansara-howrah", "sattvik-gateway-new-town"];
    const priorityHomeProps = prioritySlugs
      .map((s) => topProperties.find((p) => PROPERTY_SEO.buildPropertySlug(p) === s))
      .filter(Boolean);
    const mergedHomeProps = [
      ...priorityHomeProps,
      ...topProperties.filter((p) => !prioritySlugs.includes(PROPERTY_SEO.buildPropertySlug(p))),
    ].slice(0, 6);
    const featuredProps = mergedHomeProps.map(p => `
      <a href="/properties/${PROPERTY_SEO.buildPropertySlug(p)}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:5px 10px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;margin:4px 6px 4px 0;font-size:12.5px;">
        ${PROPERTY_SEO.formatPropertyTitleName(p.project_name)} (${PROPERTY_SEO.formatPropertyLocationDisplay(p)}).
      </a>
    `).join("");

    const topBlogs = recentBlogs.slice(0, 4).map(b => `
      <a href="/blogs/${b.slug}" style="color:#3B0A11;font-weight:600;display:inline-block;padding:5px 10px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;margin:4px 6px 4px 0;font-size:12.5px;">
        ${b.title}.
      </a>
    `).join("");

    contextualLinksHtml = `
      <section style="margin:28px 0;padding:24px;background:#F9F6F0;border:1px solid #E8DED2;border-radius:6px;">
        <h3 style="font-family:'Cinzel',serif;font-size:18px;color:#3B0A11;margin:0 0 10px;">Official West Bengal Statutory Resources &amp; Due Diligence</h3>
        <p style="font-size:14px;color:#555;margin-bottom:12px;">Verify legal registrations, circle rates, and master plans via official government departments:</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;margin-bottom:16px;">
          <a href="https://rera.wb.gov.in" target="_blank" rel="noopener noreferrer" style="color:#B4773F;text-decoration:none;">West Bengal RERA (WBRERA).</a>
          <span style="color:#CCC;">•</span>
          <a href="https://wbregistration.gov.in" target="_blank" rel="noopener noreferrer" style="color:#B4773F;text-decoration:none;">WB Land Registration &amp; Stamps (e-Nathikaran).</a>
          <span style="color:#CCC;">•</span>
          <a href="https://nkdamar.org" target="_blank" rel="noopener noreferrer" style="color:#B4773F;text-decoration:none;">New Town Kolkata Dev. Authority (NKDA).</a>
          <span style="color:#CCC;">•</span>
          <a href="https://kmda.wb.gov.in" target="_blank" rel="noopener noreferrer" style="color:#B4773F;text-decoration:none;">Kolkata Metropolitan Dev. Authority (KMDA).</a>
        </div>

        <div style="padding-top:14px;border-top:1px solid #E8DED2;">
          <div style="font-family:'Cinzel',serif;font-size:15px;color:#3B0A11;margin-bottom:8px;font-weight:700;">Share Astittva Marketing &amp; Connect On Social Media.</div>
          <p style="font-size:13px;color:#666;margin-bottom:10px;">Share our verified Kolkata real estate portfolio with your network. Connect directly with our senior advisory desks.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:12.5px;font-weight:600;margin-bottom:12px;">
            <a href="https://api.whatsapp.com/send?text=Astittva%20Marketing%20-%20Premier%20Real%20Estate%20Company%20in%20Kolkata%3A%20https%3A%2F%2Fastittva.in" target="_blank" rel="noopener noreferrer" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Share via WhatsApp.</a>
            <a href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fastittva.in" target="_blank" rel="noopener noreferrer" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Share on Facebook.</a>
            <a href="https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fastittva.in" target="_blank" rel="noopener noreferrer" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Share on LinkedIn.</a>
            <a href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fastittva.in&text=Astittva%20Marketing%20-%20Real%20Estate%20Company%20in%20Kolkata" target="_blank" rel="noopener noreferrer" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Share on X (Twitter).</a>
            <a href="https://t.me/share/url?url=https%3A%2F%2Fastittva.in&text=Astittva%20Marketing%20Kolkata" target="_blank" rel="noopener noreferrer" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Share on Telegram.</a>
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:12.5px;font-weight:600;color:#666;">
            <span>Follow Us:</span>
            <a href="https://www.instagram.com/astittvamarketing" target="_blank" rel="noopener noreferrer me" style="color:#B4773F;text-decoration:none;">Instagram</a>
            <span style="color:#CCC;">•</span>
            <a href="https://www.facebook.com/people/Astittva-Marketing/61589787526878/" target="_blank" rel="noopener noreferrer me" style="color:#B4773F;text-decoration:none;">Facebook</a>
            <span style="color:#CCC;">•</span>
            <a href="https://www.linkedin.com/company/astittva-marketing/" target="_blank" rel="noopener noreferrer me" style="color:#B4773F;text-decoration:none;">LinkedIn</a>
          </div>
        </div>

        ${featuredProps ? `
        <div style="padding-top:14px;border-top:1px solid #E8DED2;margin-top:14px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#737373;letter-spacing:0.05em;margin-bottom:8px;">Explore Kolkata Property Corridors</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:12.5px;font-weight:600;">
            <a href="/locations/new-town-rajarhat" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">New Town &amp; Rajarhat</a>
            <a href="/locations/em-bypass" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">EM Bypass</a>
            <a href="/locations/new-alipore" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">New Alipore</a>
            <a href="/locations/salt-lake" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Salt Lake &amp; Sector V</a>
            <a href="/locations/howrah" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Howrah Waterfront</a>
            <a href="/locations/joka" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">Joka &amp; DH Road</a>
            <a href="/locations/south-kolkata" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">South Kolkata</a>
            <a href="/locations/bt-road-madhyamgram" style="color:#3B0A11;background:#FAF8F5;padding:4px 10px;border:1px solid #EAE0D5;border-radius:4px;text-decoration:none;">BT Road &amp; Madhyamgram</a>
          </div>
        </div>
        <div style="padding-top:14px;border-top:1px solid #E8DED2;margin-top:14px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#737373;letter-spacing:0.05em;margin-bottom:8px;">Featured Kolkata Luxury Projects</div>
          <div>${featuredProps}</div>
        </div>` : ""}

        ${topBlogs ? `
        <div style="padding-top:14px;border-top:1px solid #E8DED2;margin-top:14px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#737373;letter-spacing:0.05em;margin-bottom:8px;">Latest Kolkata Real Estate Market Insights</div>
          <div>${topBlogs}</div>
        </div>` : ""}
      </section>
    `;
  }

  if (page.path === "/") {
    return `
      <div class="prerender-shell prerender-shell-home" style="width:100%;margin:0;padding:0;font-family:'Raleway','Manrope',sans-serif;background:#FFF8F4;color:#201B15;">
        <div style="background:linear-gradient(135deg,#31070C 0%,#450C13 60%,#260508 100%);color:#FFF8EF;">
          <header data-nosnippet style="max-width:1440px;margin:0 auto;padding:14px 20px 0;">
            <div style="background:linear-gradient(135deg,#3B0A11 0%,#5B1119 100%);border:1px solid rgba(217,179,108,0.45);border-radius:14px;padding:12px 20px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;">
              <a href="/" style="text-decoration:none;font-family:'Cinzel',serif;font-size:18px;font-weight:700;letter-spacing:0.16em;color:#FFF8EF;">
                ASTITTVA MARKETING
              </a>
              <nav data-nosnippet aria-label="Main Navigation" style="display:flex;gap:14px;flex-wrap:wrap;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;">
                <a href="/" style="color:#F2D49A;text-decoration:none;">Home.</a>
                <a href="/properties" style="color:#FFF8EF;text-decoration:none;">Properties.</a>
                <a href="/resale" style="color:#FFF8EF;text-decoration:none;">Resale.</a>
                <a href="/calculators" style="color:#FFF8EF;text-decoration:none;">Calculators.</a>
                <a href="/blogs" style="color:#FFF8EF;text-decoration:none;">Journal.</a>
                <a href="/news" style="color:#FFF8EF;text-decoration:none;">News.</a>
                <a href="/reviews" style="color:#FFF8EF;text-decoration:none;">Reviews.</a>
                <a href="/career" style="color:#FFF8EF;text-decoration:none;">Careers.</a>
                <a href="/about" style="color:#FFF8EF;text-decoration:none;">About.</a>
                <a href="/contact" style="color:#FFF8EF;text-decoration:none;">Contact.</a>
              </nav>
            </div>
          </header>

          <section style="max-width:1280px;margin:0 auto;padding:34px 24px 44px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:28px;">
            <div style="flex:1 1 460px;max-width:600px;">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#F2D49A;margin-bottom:12px;">
                WBRERA-Registered Real Estate Consultant · Est. 2026
              </div>
              <h1 style="font-family:'Playfair Display','Cinzel',serif;font-size:38px;color:#FFF8EF;line-height:1.12;margin:0 0 16px;">
                ${page.h1}
              </h1>
              <p style="font-size:16px;line-height:1.68;color:#FAEFE5;margin:0;">
                ${page.lead}
              </p>
            </div>
            <div style="flex:1 1 320px;max-width:560px;border-radius:14px;overflow:hidden;border:1px solid rgba(217,179,108,0.45);background:#260508;">
              <picture>
                <source type="image/webp" media="(max-width: 768px)" srcset="/images/luxe/biswa_bangla_gate-mobile.webp" />
                <source type="image/webp" srcset="/images/luxe/biswa_bangla_gate.webp" />
                <img src="/images/luxe/biswa_bangla_gate.webp" alt="Biswa Bangla Gate · New Town, Kolkata" width="1200" height="760" loading="eager" fetchpriority="high" decoding="sync" style="display:block;width:100%;height:auto;max-height:360px;object-fit:cover;" />
              </picture>
            </div>
          </section>
        </div>

        <div style="max-width:1140px;margin:0 auto;padding:32px 24px 60px;">
          <main>
            ${sectionsHtml}
            ${contextualLinksHtml}
          </main>

          <footer data-nosnippet style="margin-top:50px;padding-top:28px;border-top:1px solid #EAE0D5;font-size:13px;color:#555;line-height:1.8;">
            <div style="margin-bottom:20px;padding:16px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:6px;">
              <div style="font-family:'Cinzel',serif;font-size:15px;color:#3B0A11;margin-bottom:8px;font-weight:700;">
                Kolkata Real Estate Micro-Markets &amp; Advisory Portals
              </div>
              <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;">
                <a href="/new-town-real-estate-agent" style="color:#B4773F;text-decoration:none;">New Town Consultant.</a>
                <span style="color:#CCC;">•</span>
                <a href="/rajarhat-property-consultant" style="color:#B4773F;text-decoration:none;">Rajarhat Consultant.</a>
                <span style="color:#CCC;">•</span>
                <a href="/salt-lake-real-estate-agent" style="color:#B4773F;text-decoration:none;">Salt Lake Consultant.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/new-town-rajarhat" style="color:#B4773F;text-decoration:none;">New Town &amp; Rajarhat.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/em-bypass" style="color:#B4773F;text-decoration:none;">EM Bypass Kolkata.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/new-alipore" style="color:#B4773F;text-decoration:none;">New Alipore Kolkata.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/salt-lake" style="color:#B4773F;text-decoration:none;">Salt Lake &amp; Sector V.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/howrah" style="color:#B4773F;text-decoration:none;">Howrah Waterfront.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/joka" style="color:#B4773F;text-decoration:none;">Joka &amp; DH Road.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/south-kolkata" style="color:#B4773F;text-decoration:none;">South Kolkata.</a>
                <span style="color:#CCC;">•</span>
                <a href="/locations/bt-road-madhyamgram" style="color:#B4773F;text-decoration:none;">BT Road &amp; Madhyamgram.</a>
                <span style="color:#CCC;">•</span>
                <a href="/properties" style="color:#B4773F;text-decoration:none;">Luxury Properties.</a>
                <span style="color:#CCC;">•</span>
                <a href="/resale" style="color:#B4773F;text-decoration:none;">Resale Portfolio.</a>
                <span style="color:#CCC;">•</span>
                <a href="/calculators" style="color:#B4773F;text-decoration:none;">Financial Calculators.</a>
                <span style="color:#CCC;">•</span>
                <a href="/blogs" style="color:#B4773F;text-decoration:none;">Market Insights.</a>
                <span style="color:#CCC;">•</span>
                <a href="/reviews" style="color:#B4773F;text-decoration:none;">Client Reviews.</a>
                <span style="color:#CCC;">•</span>
                <a href="/for-developers" style="color:#B4773F;text-decoration:none;">For Developers.</a>
              </div>
            </div>
            <p><strong>Astittva Marketing Private Limited</strong> — Real Estate Consultants &amp; Advisory.</p>
            <p>Office: PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata 700136.</p>
            <p>Direct Advisory: +91 92303 74700. Email: admin@astittva.in.</p>
            <p style="color:#B4773F;font-weight:600;margin-top:6px;">WBRERA Reg. No: WBRERA/A/NOR/2026/001132</p>
          </footer>
        </div>
      </div>
    `;
  }

  return `
    <div class="prerender-shell" style="max-width:1140px;margin:0 auto;padding:40px 24px 60px;font-family:'Manrope',sans-serif;color:#1C1C1C;">
      <header data-nosnippet style="margin-bottom:32px;border-bottom:1px solid #EAE0D5;padding-bottom:20px;">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
          <a href="/" style="text-decoration:none;font-family:'Cinzel',serif;font-size:22px;font-weight:700;letter-spacing:0.14em;color:#3B0A11;">
            ASTITTVA MARKETING
          </a>
          <span style="font-size:11px;letter-spacing:0.25em;text-transform:uppercase;color:#B4773F;font-weight:600;">
            Kolkata Luxury Real Estate Advisory
          </span>
        </div>
        <nav data-nosnippet aria-label="Main Navigation" style="display:flex;gap:16px;flex-wrap:wrap;font-size:13px;font-weight:600;text-transform:uppercase;letter-spacing:0.06em;padding-top:12px;border-top:1px solid #F0E8DF;">
          <a href="/" style="color:#3B0A11;text-decoration:none;">Home.</a>
          <a href="/properties" style="color:#3B0A11;text-decoration:none;">Properties.</a>
          <a href="/resale" style="color:#3B0A11;text-decoration:none;">Resale.</a>
          <a href="/calculators" style="color:#3B0A11;text-decoration:none;">Calculators.</a>
          <a href="/blogs" style="color:#3B0A11;text-decoration:none;">Journal.</a>
          <a href="/news" style="color:#3B0A11;text-decoration:none;">News.</a>
          <a href="/reviews" style="color:#3B0A11;text-decoration:none;">Reviews.</a>
          <a href="/career" style="color:#3B0A11;text-decoration:none;">Careers.</a>
          <a href="/about" style="color:#3B0A11;text-decoration:none;">About.</a>
          <a href="/contact" style="color:#3B0A11;text-decoration:none;">Contact.</a>
        </nav>
      </header>

      <div style="margin-bottom:32px;">
        <h1 style="font-family:'Cinzel',serif;font-size:32px;color:#3B0A11;line-height:1.25;margin:0 0 16px;">
          ${page.h1}
        </h1>
        <p style="font-size:17px;line-height:1.75;color:#4A4A4A;max-width:880px;margin:0;">
          ${page.lead}
        </p>
      </div>

      <main>
        ${sectionsHtml}
        ${contextualLinksHtml}
      </main>

      <footer data-nosnippet style="margin-top:50px;padding-top:28px;border-top:1px solid #EAE0D5;font-size:13px;color:#555;line-height:1.8;">
        <div style="margin-bottom:20px;padding:16px;background:#FAF8F5;border:1px solid #EAE0D5;border-radius:6px;">
          <div style="font-family:'Cinzel',serif;font-size:15px;color:#3B0A11;margin-bottom:8px;font-weight:700;">
            Kolkata Real Estate Micro-Markets &amp; Advisory Portals
          </div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;">
            <a href="/new-town-real-estate-agent" style="color:#B4773F;text-decoration:none;">New Town Consultant.</a>
            <span style="color:#CCC;">•</span>
            <a href="/rajarhat-property-consultant" style="color:#B4773F;text-decoration:none;">Rajarhat Consultant.</a>
            <span style="color:#CCC;">•</span>
            <a href="/salt-lake-real-estate-agent" style="color:#B4773F;text-decoration:none;">Salt Lake Consultant.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/new-town-rajarhat" style="color:#B4773F;text-decoration:none;">New Town &amp; Rajarhat.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/em-bypass" style="color:#B4773F;text-decoration:none;">EM Bypass Kolkata.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/new-alipore" style="color:#B4773F;text-decoration:none;">New Alipore Kolkata.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/salt-lake" style="color:#B4773F;text-decoration:none;">Salt Lake &amp; Sector V.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/howrah" style="color:#B4773F;text-decoration:none;">Howrah Waterfront.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/joka" style="color:#B4773F;text-decoration:none;">Joka &amp; DH Road.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/south-kolkata" style="color:#B4773F;text-decoration:none;">South Kolkata.</a>
            <span style="color:#CCC;">•</span>
            <a href="/locations/bt-road-madhyamgram" style="color:#B4773F;text-decoration:none;">BT Road &amp; Madhyamgram.</a>
            <span style="color:#CCC;">•</span>
            <a href="/properties" style="color:#B4773F;text-decoration:none;">Luxury Properties.</a>
            <span style="color:#CCC;">•</span>
            <a href="/resale" style="color:#B4773F;text-decoration:none;">Resale Portfolio.</a>
            <span style="color:#CCC;">•</span>
            <a href="/calculators" style="color:#B4773F;text-decoration:none;">Financial Calculators.</a>
            <span style="color:#CCC;">•</span>
            <a href="/blogs" style="color:#B4773F;text-decoration:none;">Market Insights.</a>
            <span style="color:#CCC;">•</span>
            <a href="/reviews" style="color:#B4773F;text-decoration:none;">Client Reviews.</a>
            <span style="color:#CCC;">•</span>
            <a href="/for-developers" style="color:#B4773F;text-decoration:none;">For Developers.</a>
          </div>
        </div>
        <p><strong>Astittva Marketing Private Limited</strong> — Real Estate Consultants &amp; Advisory.</p>
        <p>Office: PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara, New Town, Kolkata 700136.</p>
        <p>Direct Advisory: +91 92303 74700. Email: admin@astittva.in.</p>
        <p style="color:#B4773F;font-weight:600;margin-top:6px;">WBRERA Reg. No: WBRERA/A/NOR/2026/001132</p>
      </footer>
    </div>
  `;
}

function renderHtml(templateHtml, page, context = {}) {
  const finalTitle = page.title || clampTitle(page.rawTitle);
  const finalDesc = clampDescription(page.description);
  const cleanRel = (page.path || "/").replace(/^\/+|\/+$/g, "");
  const normalizedPath = cleanRel ? `/${cleanRel}` : "/";
  const canonicalUrl = `${SITE_DOMAIN}${normalizedPath}`;
  const crawlableBody = buildCrawlableBody(page, context);

  let html = templateHtml;

  // Sanitize any phantom <h1> or <h2> inside <noscript> from older templates to avoid duplicate H1 warnings
  html = html.replace(/<noscript>[\s\S]*?<\/noscript>/gi, (match) => {
    return match
      .replace(/<h1(\s[^>]*)?>([\s\S]*?)<\/h1>/gi, '<div style="font-size:24px;font-weight:700;margin-bottom:12px;color:#3B0A11;">$2</div>')
      .replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, '<div style="font-size:18px;font-weight:600;margin:16px 0 8px;color:#3B0A11;">$2</div>');
  });

  // Only preload the homepage hero image on / (non-home routes shouldn't download homepage hero asset)
  if (normalizedPath !== "/") {
    html = html.replace(/<link\s+rel="preload"\s+as="image"\s+href="\/images\/luxe\/biswa_bangla_gate(?:-mobile)?\.webp"[^>]*>\s*/gi, "");
  }

  // Replace Title
  html = html.replace(/<title>.*?<\/title>/i, `<title>${finalTitle}</title>`);

  // Replace Meta Description
  html = html.replace(
    /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
    `<meta name="description" content="${finalDesc}" />`
  );

  // Replace Canonical Link
  html = html.replace(
    /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i,
    `<link rel="canonical" href="${canonicalUrl}" />`
  );

  // Replace Open Graph Tags
  html = html.replace(
    /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:title" content="${finalTitle}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:description" content="${finalDesc}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:url" content="${canonicalUrl}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:image" content="${OG_IMAGE}" />`
  );

  // Replace Twitter Tags
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
    `<meta name="twitter:title" content="${finalTitle}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
    `<meta name="twitter:description" content="${finalDesc}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content=".*?"\s*\/?>/i,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`
  );

  // Inject JSON-LD structured data blocks matching Seo component / seoConfig.js
  const schemas = buildSchemasForPage(page, canonicalUrl, finalDesc);
  const schemaTags = schemas
    .map((s) => `<script type="application/ld+json" data-prerender-ld="true">${JSON.stringify(s)}</script>`)
    .join("\n    ");
  html = html.replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi, "");
  if (schemaTags) {
    html = html.replace(/<\/head>/i, `    ${schemaTags}\n  </head>`);
  }

  // Inject crawlable content inside <div id="root">
  if (html.includes('<div id="root"></div>')) {
    html = html.replace('<div id="root"></div>', `<div id="root">${crawlableBody}</div>`);
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>(?=\s*(?:<script|<\/body>))/i,
      `<div id="root">${crawlableBody}</div>`
    );
  }

  return html;
}

async function fetchRenderJsonWithRetry(url) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const data = await fetchJson(url, 25000);
    if (Array.isArray(data) && data.length > 0) return data;
    if (attempt === 1) {
      await fetchJson("https://astittva-backend.onrender.com/healthz", 25000);
    }
    if (attempt < 3) await new Promise((r) => setTimeout(r, 1500));
  }
  return null;
}

function syncSitemapWithPrerenderedRoutes(baseBuildDir, allPages) {
  const buildSitemap = path.join(baseBuildDir, "sitemap.xml");
  const publicSitemap = path.resolve(__dirname, "../public/sitemap.xml");
  const sourcePath = fs.existsSync(buildSitemap) ? buildSitemap : publicSitemap;
  if (!fs.existsSync(sourcePath)) return;

  const rawXml = fs.readFileSync(sourcePath, "utf8");
  // Remove any legacy 24-char ObjectID property URLs and consolidated/redirected blog URLs
  let xml = rawXml
    .replace(
      /\s*<url>\s*<loc>https:\/\/astittva\.in\/properties\/[a-f0-9]{24}\/?<\/loc>[\s\S]*?<\/url>/gi,
      ""
    )
    .replace(
      /\s*<url>\s*<loc>https:\/\/astittva\.in\/blogs\/how-to-check-wbrera-registration-before-booking-a-flat\/?<\/loc>[\s\S]*?<\/url>/gi,
      ""
    );
  const existing = new Set(
    [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].trim())
  );
  const today = new Date().toISOString().split("T")[0];
  const additions = [];

  for (const page of allPages) {
    const cleanRel = (page.path || "/").replace(/^\/+|\/+$/g, "");
    const normPath = cleanRel ? `/${cleanRel}` : "/";
    const fullUrl = `${SITE_DOMAIN}${normPath}`;
    if (!existing.has(fullUrl)) {
      existing.add(fullUrl);
      const priority = page.type === "property" ? "0.85" : page.type === "blog" ? "0.75" : "0.8";
      additions.push(`  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`);
    }
  }

  if (additions.length > 0 || xml !== rawXml) {
    if (additions.length > 0) {
      xml = xml.replace(/<\/urlset>\s*$/i, `${additions.join("\n")}\n</urlset>`);
    }
    for (const dest of [buildSitemap, publicSitemap]) {
      if (fs.existsSync(path.dirname(dest))) {
        fs.writeFileSync(dest, xml, "utf8");
      }
    }
    if (additions.length > 0) {
      console.log(`✓ Added ${additions.length} prerendered route(s) to sitemap.xml`);
    }
  }
}

function updateHtaccessPropertyIdRedirects(baseBuildDir, idRedirects = []) {
  const publicHtaccess = path.resolve(__dirname, "../public/.htaccess");
  const buildHtaccess = path.join(baseBuildDir, ".htaccess");
  if (!fs.existsSync(publicHtaccess)) {
    console.warn(`⚠️ Missing .htaccess at ${publicHtaccess}`);
    return 0;
  }

  const dedupedMap = new Map();
  for (const entry of idRedirects) {
    if (entry && PROPERTY_SEO.isObjectIdHex(entry.id) && entry.slug && !PROPERTY_SEO.isObjectIdHex(entry.slug)) {
      dedupedMap.set(entry.id.toLowerCase(), entry.slug);
    }
  }
  const sortedEntries = [...dedupedMap.entries()].sort((a, b) => a[0].localeCompare(b[0]));

  const lines = [
    "  # BEGIN AUTO-GENERATED PROPERTY ID REDIRECTS",
    ...sortedEntries.map(
      ([id, slug]) => `  RewriteRule ^properties/${id}/?$ https://astittva.in/properties/${slug} [R=301,L]`
    ),
    "  # END AUTO-GENERATED PROPERTY ID REDIRECTS",
  ];
  const block = lines.join("\n");

  const original = fs.readFileSync(publicHtaccess, "utf8");
  const eol = original.includes("\r\n") ? "\r\n" : "\n";
  const blockNormalized = block.replace(/\r?\n/g, eol);

  const markerRegex = /[ \t]*# BEGIN AUTO-GENERATED PROPERTY ID REDIRECTS[\s\S]*?# END AUTO-GENERATED PROPERTY ID REDIRECTS/;
  let updated;
  if (markerRegex.test(original)) {
    updated = original.replace(markerRegex, blockNormalized);
  } else {
    const trailingAnchor = /^([ \t]*# 4\. Strip trailing slashes site-wide.*)/m;
    if (!trailingAnchor.test(original)) {
      throw new Error("Could not find '# 4. Strip trailing slashes site-wide' anchor in .htaccess");
    }
    updated = original.replace(trailingAnchor, `${blockNormalized}${eol}${eol}  # Return real HTTP 404 for deleted/unknown 24-char property ObjectIDs not matched above${eol}  RewriteRule ^properties/[a-f0-9]{24}/?$ 404.html [R=404,L,NC]${eol}${eol}$1`);
  }

  // Ensure the unknown 24-char ObjectID 404 rule exists right after END marker
  if (!/RewriteRule\s+\^properties\/\[a-f0-9\]\{24\}\/\?\$\s+404\.html\s+\[R=404,L,NC\]/i.test(updated)) {
    updated = updated.replace(
      /([ \t]*# END AUTO-GENERATED PROPERTY ID REDIRECTS)/,
      `$1${eol}${eol}  # Return real HTTP 404 for deleted/unknown 24-char property ObjectIDs not matched above${eol}  RewriteRule ^properties/[a-f0-9]{24}/?$ 404.html [R=404,L,NC]`
    );
  }

  if (updated !== original) {
    fs.writeFileSync(publicHtaccess, updated, "utf8");
  }
  if (fs.existsSync(baseBuildDir)) {
    fs.writeFileSync(buildHtaccess, updated, "utf8");
  }
  console.log(`✓ Synced ${sortedEntries.length} legacy property ID 301 redirect rule(s) into .htaccess`);
  return sortedEntries.length;
}

async function fetchAllCollectionsReadOnlyFromMongo() {
  try {
    const dbModPath = path.resolve(__dirname, "../../backend/node/db.js");
    if (!fs.existsSync(dbModPath)) return null;
    const { connectToDatabase } = require(dbModPath);
    if (!process.env.MONGODB_URI && !process.env.MONGO_URL) return null;
    const { client, db } = await connectToDatabase();
    if (!db) return null;
    const [allProps, allBlogs] = await Promise.all([
      db.collection("properties").find({}).toArray(),
      db.collection("blogs").find({}).toArray(),
    ]);
    try {
      await client.close();
    } catch {}
    return {
      properties: Array.isArray(allProps) ? allProps.map((d) => ({ ...d, id: String(d._id) })) : [],
      blogs: Array.isArray(allBlogs) ? allBlogs.map((d) => ({ ...d, id: String(d._id) })) : [],
    };
  } catch (err) {
    // Graceful fallback when running without Mongo credentials (e.g. CI verify job)
  }
  return null;
}

async function fetchDynamicPages() {
  const pages = [];

  // 1. Fetch ALL properties & blogs read-only from MongoDB so full descriptions and blog bodies are available
  const dbSnapshot = await fetchAllCollectionsReadOnlyFromMongo();
  const dbAllProperties = dbSnapshot?.properties || null;
  let apiProperties = await fetchJson("http://localhost:8000/api/properties?limit=500", 1500);
  if (!apiProperties || !Array.isArray(apiProperties) || apiProperties.length === 0) {
    apiProperties = await fetchRenderJsonWithRetry("https://astittva-backend.onrender.com/api/properties?limit=500");
  }

  let seedProps = [];
  try {
    const seedPropsPath = path.resolve(__dirname, "../src/data/seedProperties.json");
    if (fs.existsSync(seedPropsPath)) {
      seedProps = JSON.parse(fs.readFileSync(seedPropsPath, "utf8"));
    }
  } catch (e) {
    console.warn("[Pre-renderer] Could not read seedProperties:", e.message);
  }

  let properties = [];
  if (Array.isArray(dbAllProperties) && dbAllProperties.length > 0) {
    properties = dbAllProperties;
    console.log(`[Pre-renderer] Loaded ${properties.length} property doc(s) read-only from MongoDB (all statuses)`);
  } else if (Array.isArray(apiProperties) && apiProperties.length > 0) {
    properties = apiProperties;
  } else {
    properties = seedProps;
    if (properties.length > 0) {
      console.log(`[Pre-renderer] Using local seedProperties.json (${properties.length} properties)`);
    }
  }

  // Resolve clean deterministic slugs once across the entire dataset (published + inactive/archived)
  properties = PROPERTY_SEO.assignDeterministicPropertySlugs(properties || []);
  const idRedirects = [];
  const publishedProperties = [];

  for (const p of properties) {
    const rawId = String(p.id || p._id || "").trim();
    const slug = p.slug;
    if (PROPERTY_SEO.isObjectIdHex(rawId) && slug && !PROPERTY_SEO.isObjectIdHex(slug)) {
      idRedirects.push({ id: rawId, slug });
    }
    if ((p.id || p._id) && (p.status === "published" || !p.status)) {
      publishedProperties.push(p);
      const displayName = PROPERTY_SEO.formatPropertyTitleName(p.project_name);
      const displayLoc = PROPERTY_SEO.formatPropertyLocationDisplay(p);
      const displayPrice = PROPERTY_SEO.formatPropertyPriceDisplay(p);
      const displayArea = PROPERTY_SEO.formatPropertyAreaDisplay(p.area_sqft);
      const title = PROPERTY_SEO.formatPropertySeoTitle(p);
      const description = PROPERTY_SEO.formatPropertySeoDescription(p);

      pages.push({
        type: "property",
        property: p,
        path: `/properties/${slug}`,
        title,
        rawTitle: title,
        description,
        h1: `${displayName} in ${displayLoc}`,
        lead: p.description || `Luxury residential project in ${displayLoc} represented by ${p.builder || "Astittva Marketing"}. Features verified architectural master planning and premier lifestyle amenities.`,
        sections: [
          {
            h2: "Property Specifications & Configuration",
            content: `Builder: ${p.builder || "Verified Developer"} | Bedrooms: ${p.bedrooms || "Luxury configurations"} | Area: ${displayArea} | Price: ${displayPrice} | Status: ${p.availability || "Available"} | Possession: ${p.possession_date || "Contact Advisor"} | WBRERA Registration: ${p.rera_number || "Verified"}.${Array.isArray(p.amenities) && p.amenities.length > 0 ? ` Key Amenities: ${p.amenities.slice(0, 12).join(", ")}.` : ""}`,
          },
          {
            h2: "Prime Location & Transit Connectivity",
            content: `Strategically positioned in ${displayLoc}, offering rapid connectivity to major arterial corridors, Kolkata Metro networks, premier IT SEZ parks in Salt Lake Sector V and New Town, and Netaji Subhash Chandra Bose International Airport.`,
          },
          {
            h2: "Regulatory Compliance & Advisory Representation",
            content: "Every residence represented by Astittva Marketing undergoes comprehensive West Bengal Real Estate Regulatory Authority (WBRERA) compliance verification, title deed scrutiny, and developer delivery analysis to ensure complete buyer security.",
          },
        ],
      });
    }
  }

  // 2. Fetch full blogs read-only (MongoDB first for complete body HTML, then API/seed fallback)
  let blogs = dbSnapshot?.blogs || null;
  let blogDetailApiBase = null;
  if (Array.isArray(blogs) && blogs.length > 0) {
    console.log(`[Pre-renderer] Loaded ${blogs.length} blog doc(s) read-only from MongoDB (with full article bodies)`);
  }
  if (!blogs || !Array.isArray(blogs) || blogs.length === 0) {
    blogs = await fetchJson("http://localhost:8000/api/blogs?limit=100", 1500);
    if (Array.isArray(blogs) && blogs.length > 0) {
      blogDetailApiBase = "http://localhost:8000/api";
    } else {
      blogs = await fetchRenderJsonWithRetry("https://astittva-backend.onrender.com/api/blogs?limit=100");
      if (Array.isArray(blogs) && blogs.length > 0) {
        blogDetailApiBase = "https://astittva-backend.onrender.com/api";
      }
    }
  }

  // Ensure any API-fetched summary blogs without `.body` get hydrated from `/api/blogs/:slug` or seedBlogs
  let seedBlogsFallbackMap = null;
  const getSeedBlogBody = (slug) => {
    if (!seedBlogsFallbackMap) {
      seedBlogsFallbackMap = new Map();
      try {
        const seedBlogsPath = path.resolve(__dirname, "../src/data/seedBlogs.json");
        if (fs.existsSync(seedBlogsPath)) {
          const arr = JSON.parse(fs.readFileSync(seedBlogsPath, "utf8"));
          for (const sb of arr) {
            if (sb?.slug && sb?.body) seedBlogsFallbackMap.set(sb.slug, sb.body);
          }
        }
      } catch {}
    }
    return seedBlogsFallbackMap.get(slug) || "";
  };

  if (Array.isArray(blogs)) {
    const missingBody = blogs.filter((b) => b && b.slug && !b.body);
    if (missingBody.length > 0) {
      if (blogDetailApiBase) {
        console.log(`[Pre-renderer] Hydrating body for ${missingBody.length} blog(s) from ${blogDetailApiBase}...`);
        const CONCURRENCY = 8;
        for (let i = 0; i < missingBody.length; i += CONCURRENCY) {
          const batch = missingBody.slice(i, i + CONCURRENCY);
          await Promise.all(
            batch.map(async (b) => {
              const url = `${blogDetailApiBase}/blogs/${encodeURIComponent(b.slug)}`;
              let detail = await fetchJson(url, 12000);
              if (!detail?.body) {
                detail = await fetchJson(url, 15000);
              }
              if (detail?.body) {
                b.body = detail.body;
              } else {
                b.body = getSeedBlogBody(b.slug);
              }
            })
          );
        }
      } else {
        for (const b of missingBody) {
          b.body = getSeedBlogBody(b.slug);
        }
      }
    }
  }

  // Graceful fallback to bundled seed blogs for instant offline/isolated builds
  if (!blogs || !Array.isArray(blogs) || blogs.length === 0) {
    try {
      const seedBlogsPath = path.resolve(__dirname, "../src/data/seedBlogs.json");
      if (fs.existsSync(seedBlogsPath)) {
        blogs = JSON.parse(fs.readFileSync(seedBlogsPath, "utf8"));
        console.log(`[Pre-renderer] Using local seedBlogs.json (${blogs.length} blogs)`);
      }
    } catch (e) {
      console.warn("[Pre-renderer] Could not read seedBlogs:", e.message);
    }
  }
  blogs = blogs || [];

  for (const b of blogs) {
    if (b.slug && REDUNDANT_WBRERA_REDIRECTS[b.slug]) {
      continue;
    }
    if (b.slug && (b.status === "published" || !b.status)) {
      const matchedArea = ["New Town", "Rajarhat", "Salt Lake", "EM Bypass", "Kolkata"].find((a) =>
        `${b.title} ${b.short_description || ""}`.toLowerCase().includes(a.toLowerCase())
      ) || "Kolkata";

      const formattedBlogTitle = BLOG_SEO.formatBlogSeoTitle(
        b,
        SEO_OVERRIDES_BLOGS,
        BLOG_TITLE_OVERRIDES_PARSED
      );
      const seoOverride = SEO_OVERRIDES_BLOGS[b.slug];

      pages.push({
        type: "blog",
        blog: b,
        path: `/blogs/${b.slug}`,
        title: formattedBlogTitle,
        rawTitle: formattedBlogTitle,
        description:
          (seoOverride && seoOverride.description) ||
          b.seo_description ||
          b.short_description ||
          `Read ${b.title} from the real estate editorial team at Astittva Marketing Kolkata.`,
        h1: b.title,
        lead: b.short_description || `Astittva Editorial analysis for Kolkata real estate buyers and investors examining micro-market trends in ${matchedArea}.`,
        sections: [
          {
            h2: "Editorial Summary & Key Insights",
            content: `Published by ${b.author || "Astittva Editorial"} focusing on ${matchedArea}, Greater Kolkata. This analysis evaluates emerging price trends, buyer sentiment, and regulatory benchmarks for prospective property purchasers.`,
          },
          {
            h2: "Micro-Market Real Estate Implications",
            content: "Understanding localized supply-demand dynamics, upcoming infrastructure developments, and connectivity improvements helps buyers and investors timing their entry or capital deployment in Kolkata's prime corridors.",
          },
          {
            h2: "Advisory Consultation & Legal Due Diligence",
            content: "For detailed project-specific due diligence, WBRERA registration verification, 30-year title checks, stamp duty estimation, floor plan analysis, or accompanied site inspections related to this topic, connect with our senior property advisory consultants at Astittva Marketing in New Town, Kolkata.",
          },
        ],
      });
    }
  }

  return { pages, rawProperties: publishedProperties, rawBlogs: blogs, idRedirects };
}

async function main() {
  console.log("==========================================================");
  console.log("🚀 Starting Astittva Static Pre-Renderer (Task 4)");
  console.log("==========================================================");

  const baseBuildDir = path.resolve(__dirname, "../build");
  const templatePath = path.join(baseBuildDir, "index.html");

  if (!fs.existsSync(templatePath)) {
    console.error(`❌ Template not found at: ${templatePath}. Run 'craco build' first.`);
    return;
  }

  let templateHtml = fs.readFileSync(templatePath, "utf8");

  // Sanitize template immediately so old build noscript H1 is removed
  templateHtml = templateHtml.replace(/<noscript>[\s\S]*?<\/noscript>/gi, (match) => {
    return match
      .replace(/<h1(\s[^>]*)?>([\s\S]*?)<\/h1>/gi, '<div style="font-size:24px;font-weight:700;margin-bottom:12px;color:#3B0A11;">$2</div>')
      .replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/gi, '<div style="font-size:18px;font-weight:600;margin:16px 0 8px;color:#3B0A11;">$2</div>');
  });

  // Empty out #root so every route gets a clean, dedicated single body
  templateHtml = templateHtml.replace(
    /<div id="root">[\s\S]*?<\/div>(?=\s*(?:<script|<\/body>))/i,
    '<div id="root"></div>'
  );

  console.log(`✓ Loaded and sanitized base template (${templateHtml.length} bytes)`);

  const { pages: dynamicPages, rawProperties, rawBlogs, idRedirects } = await fetchDynamicPages();
  console.log(`✓ Loaded ${dynamicPages.length} dynamic property & blog pages`);

  const agentStaticPages = AGENT_PAGES_PARSED.map((ap) => ({
    type: "agent",
    path: ap.path,
    areaName: ap.areaName,
    title: ap.title,
    rawTitle: ap.title,
    description: ap.description,
    h1: ap.h1,
    lead: ap.heroLead,
    faqs: ap.faqs || [],
    sections: [
      ...(ap.sections || []).map((s) => ({
        h2: s.heading,
        content: (s.paragraphs || []).join(" "),
      })),
      {
        h2: "How we work — from enquiry to registration",
        content: (ap.howWeWork || []).map((st) => `Step ${st.step}: ${st.title} — ${st.detail}`).join(" "),
      },
    ],
  }));

  const allPages = [...STATIC_PAGES, ...agentStaticPages, ...ENRICHED_CALCULATOR_PAGES, ...dynamicPages];
  console.log(`✓ Pre-rendering total of ${allPages.length} public routes`);

  const sharedContext = {
    topProperties: rawProperties,
    recentBlogs: (rawBlogs || []).filter(
      (b) => b && b.slug && (b.status === "published" || !b.status) && !REDUNDANT_WBRERA_REDIRECTS[b.slug]
    ),
  };

  const targetDirs = [baseBuildDir];

  // Remove any stale flat `<route>.html` files and outdated property/blog folders
  const activeRouteSet = new Set(allPages.map((p) => p.path.replace(/^\/+|\/+$/g, "")));
  for (const buildDir of targetDirs) {
    if (!fs.existsSync(buildDir)) continue;
    const removedFlat = cleanupStaleHtml(buildDir);
    if (removedFlat > 0) {
      console.log(`✓ Cleaned ${removedFlat} stale flat .html file(s) in ${buildDir}`);
    }
    for (const sub of ["blogs", "properties"]) {
      const subDir = path.join(buildDir, sub);
      if (!fs.existsSync(subDir)) continue;
      for (const entry of fs.readdirSync(subDir, { withFileTypes: true })) {
        const relRoute = `${sub}/${entry.name.replace(/\.html$/i, "")}`;
        if (!activeRouteSet.has(relRoute)) {
          fs.rmSync(path.join(subDir, entry.name), { recursive: true, force: true });
        }
      }
    }
  }

  let generatedCount = 0;

  for (const page of allPages) {
    const renderedHtml = renderHtml(templateHtml, page, sharedContext);
    const cleanPath = page.path.replace(/^\/+|\/+$/g, "");

    for (const buildDir of targetDirs) {
      if (!fs.existsSync(buildDir)) continue;

      if (cleanPath === "") {
        // Root index.html
        fs.writeFileSync(path.join(buildDir, "index.html"), renderedHtml, "utf8");
      } else {
        // Nested route only: {buildDir}/{route}/index.html
        const routeDir = path.join(buildDir, cleanPath);
        if (!fs.existsSync(routeDir)) {
          fs.mkdirSync(routeDir, { recursive: true });
        }
        fs.writeFileSync(path.join(routeDir, "index.html"), renderedHtml, "utf8");
      }
    }

    generatedCount++;
  }

  syncSitemapWithPrerenderedRoutes(baseBuildDir, allPages);
  updateHtaccessPropertyIdRedirects(baseBuildDir, idRedirects);

  console.log(`✅ Successfully generated ${generatedCount} static pre-rendered routes.`);
  console.log("==========================================================");
}

if (require.main === module) {
  main().catch((err) => {
    console.error("❌ Pre-rendering failed:", err);
    process.exit(1);
  });
}

module.exports = { main, renderHtml };
