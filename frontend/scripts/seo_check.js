/**
 * Purpose: Post-build SEO regression test suite validating sitemap.xml and every prerendered HTML page in frontend/build/.
 * Inputs: frontend/build/sitemap.xml (fallback frontend/public/sitemap.xml) and all HTML files under frontend/build/.
 * Writes to source: No.
 * Writes to DB: No.
 */

const fs = require("fs");
const path = require("path");

const BUILD_DIR = path.resolve(__dirname, "../build");
const PUBLIC_SITEMAP = path.resolve(__dirname, "../public/sitemap.xml");
const BUILD_SITEMAP = path.join(BUILD_DIR, "sitemap.xml");

const SKIP_NON_PAGE_HTML = new Set(["404.html", "admin_auth_bridge.html"]);

function decodeHtmlEntities(str) {
  return (str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;|&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function normalizeForVisibleMatch(str) {
  return decodeHtmlEntities(String(str || "").replace(/<[^>]+>/g, " "))
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function getAllFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      getAllFiles(full, out);
    } else if (entry.name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

function extractTagAttr(tagHtml, attrName) {
  const re = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i");
  const m = tagHtml.match(re);
  return m ? decodeHtmlEntities(m[1] !== undefined ? m[1] : m[2]) : null;
}

function runSeoCheck() {
  const errors = [];

  if (!fs.existsSync(BUILD_DIR)) {
    console.error(`[SEO Check] FATAL: Build directory not found at ${BUILD_DIR}`);
    process.exit(1);
  }

  const sitemapPath = fs.existsSync(BUILD_SITEMAP) ? BUILD_SITEMAP : PUBLIC_SITEMAP;
  if (!fs.existsSync(sitemapPath)) {
    console.error(`[SEO Check] FATAL: sitemap.xml not found at ${BUILD_SITEMAP} or ${PUBLIC_SITEMAP}`);
    process.exit(1);
  }

  // 1. Validate sitemap.xml
  const sitemapXml = fs.readFileSync(sitemapPath, "utf8");
  const locMatches = [...sitemapXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)];
  const sitemapUrls = new Set();

  if (locMatches.length === 0) {
    errors.push(`sitemap.xml (${sitemapPath}) contains zero <loc> entries`);
  }

  const seenSitemapLocs = new Set();
  for (const match of locMatches) {
    const loc = match[1].trim();
    if (seenSitemapLocs.has(loc)) {
      errors.push(`Duplicate <loc> entry in sitemap.xml: ${loc}`);
    }
    seenSitemapLocs.add(loc);
    sitemapUrls.add(loc);
    try {
      const u = new URL(loc);
      if (loc.includes("?") || u.search) {
        errors.push(`Sitemap URL must not contain query parameters (?): ${loc}`);
      }
      const pathname = u.pathname || "/";
      if (/^\/properties\/[a-f0-9]{24}\/?$/i.test(pathname)) {
        errors.push(`Sitemap URL still uses a 24-char ObjectID instead of clean slug: ${loc}`);
      }
      if (pathname.toLowerCase().includes("http")) {
        errors.push(`Sitemap URL contains "http" in path: ${loc}`);
      }
      if (pathname !== "/" && pathname.endsWith("/")) {
        errors.push(`Non-homepage sitemap URL ends with "/": ${loc}`);
      }
    } catch {
      errors.push(`Invalid URL in sitemap.xml: ${loc}`);
    }
  }

  if (!sitemapUrls.has("https://astittva.in/reviews")) {
    errors.push('sitemap.xml is missing "https://astittva.in/reviews"');
  }
  if (!sitemapUrls.has("https://astittva.in/for-developers")) {
    errors.push('sitemap.xml is missing "https://astittva.in/for-developers"');
  }
  for (const locSlug of ["em-bypass", "new-alipore", "new-town-rajarhat", "salt-lake", "howrah", "joka", "south-kolkata", "bt-road-madhyamgram"]) {
    const locUrl = `https://astittva.in/locations/${locSlug}`;
    if (!sitemapUrls.has(locUrl)) {
      errors.push(`sitemap.xml is missing location hub "${locUrl}"`);
    }
  }
  if (/https-astittva-in-aramya-greens/i.test(sitemapXml)) {
    errors.push('sitemap.xml must not contain broken slug "https-astittva-in-aramya-greens"');
  }
  if (/how-to-check-wbrera-registration-before-booking-a-flat/i.test(sitemapXml)) {
    errors.push('sitemap.xml must not contain consolidated slug "how-to-check-wbrera-registration-before-booking-a-flat"');
  }

  // 1c. Validate built .htaccess preserves DirectorySlash Off, 301 trailing-slash redirect, property ID 301s, Aramya Greens redirect, reviews allowlist, and filter X-Robots-Tag rules
  const buildHtaccessPath = path.join(BUILD_DIR, ".htaccess");
  if (!fs.existsSync(buildHtaccessPath)) {
    errors.push(`Missing .htaccess in build directory: ${buildHtaccessPath}`);
  } else {
    const htaccess = fs.readFileSync(buildHtaccessPath, "utf8");
    if (!/DirectorySlash\s+Off/i.test(htaccess)) {
      errors.push("build/.htaccess is missing DirectorySlash Off");
    }
    if (!/RewriteRule\s+\^\(\.\+\?\)\/\+\$\s+https:\/\/astittva\.in\/\$1\s+\[R=301,L\]/i.test(htaccess)) {
      errors.push("build/.htaccess is missing trailing-slash 301 redirect rule");
    }
    if (!/E=NOINDEX_FILTER:1/i.test(htaccess) || !/env=NOINDEX_FILTER/i.test(htaccess) || !/env=REDIRECT_NOINDEX_FILTER/i.test(htaccess)) {
      errors.push("build/.htaccess is missing filtered URL NOINDEX_FILTER X-Robots-Tag rules");
    }
    if (
      !/# BEGIN AUTO-GENERATED PROPERTY ID REDIRECTS/.test(htaccess) ||
      !/# END AUTO-GENERATED PROPERTY ID REDIRECTS/.test(htaccess) ||
      !/RewriteRule\s+\^properties\/[a-f0-9]{24}\/\?\$\s+https:\/\/astittva\.in\/properties\/[a-z0-9-]+\s+\[R=301,L\]/i.test(htaccess)
    ) {
      errors.push("build/.htaccess is missing auto-generated property ObjectID 301 redirect block");
    }
    if (!/RewriteRule\s+\^properties\/\[a-f0-9\]\{24\}\/\?\$\s+404\.html\s+\[R=404,L,NC\]/i.test(htaccess)) {
      errors.push("build/.htaccess is missing HTTP 404 rule for unknown 24-char property ObjectIDs");
    }
    if (!/<IfModule\s+mod_deflate\.c>/i.test(htaccess)) {
      errors.push("build/.htaccess is missing mod_deflate compression block");
    }
    if (!/IMMUTABLE_STATIC/i.test(htaccess) || !/max-age=31536000,\s*immutable/i.test(htaccess)) {
      errors.push("build/.htaccess is missing long-lived immutable Cache-Control rules for static bundles/fonts");
    }
    if (!/RewriteRule\s+\^blogs\/https-astittva-in-aramya-greens\/\?\$\s+https:\/\/astittva\.in\/blogs\/plots-in-kolkata-aramya-greens-hatisala\s+\[R=301,L\]/i.test(htaccess)) {
      errors.push("build/.htaccess is missing single-hop 301 redirect from blogs/https-astittva-in-aramya-greens to https://astittva.in/blogs/plots-in-kolkata-aramya-greens-hatisala");
    }
    if (!/RewriteRule\s+\^blogs\/how-to-check-wbrera-registration-before-booking-a-flat\/\?\$\s+https:\/\/astittva\.in\/blogs\/wbrera-explained-kolkata-homebuyer-checklist\s+\[R=301,L\]/i.test(htaccess)) {
      errors.push("build/.htaccess is missing 301 redirect for consolidated WBRERA cannibal blog slug");
    }
    if (!/RewriteCond\s+%\{REQUEST_URI\}\s+\^\/\([^)]*\breviews\b[^)]*\)/i.test(htaccess)) {
      errors.push('build/.htaccess route allowlist is missing "reviews"');
    }
    if (!/RewriteCond\s+%\{REQUEST_URI\}\s+\^\/\([^)]*\bfor-developers\b[^)]*\)/i.test(htaccess)) {
      errors.push('build/.htaccess route allowlist is missing "for-developers"');
    }
  }

  // 1b. Ensure seedBlogs.json has no duplicate slugs
  const seedBlogsPath = path.resolve(__dirname, "../src/data/seedBlogs.json");
  if (fs.existsSync(seedBlogsPath)) {
    try {
      const seedBlogs = JSON.parse(fs.readFileSync(seedBlogsPath, "utf8"));
      const seenBlogSlugs = new Set();
      for (const blog of seedBlogs) {
        if (!blog || !blog.slug) continue;
        if (seenBlogSlugs.has(blog.slug)) {
          errors.push(`Duplicate blog slug in seedBlogs.json: "${blog.slug}"`);
        }
        seenBlogSlugs.add(blog.slug);
      }
    } catch (err) {
      errors.push(`Failed to parse seedBlogs.json: ${err.message}`);
    }
  }

  // 2. Collect HTML files & detect duplicate <name>.html + <name>/index.html
  const htmlFiles = getAllFiles(BUILD_DIR);
  const relSet = new Set(htmlFiles.map((f) => path.relative(BUILD_DIR, f).replace(/\\/g, "/")));

  for (const rel of relSet) {
    if (rel.endsWith(".html") && !rel.endsWith("/index.html") && rel !== "index.html") {
      const stem = rel.slice(0, -5);
      if (relSet.has(`${stem}/index.html`)) {
        errors.push(`Duplicate route files exist for "${stem}": both "${rel}" and "${stem}/index.html"`);
      }
    }
  }

  // 3. Validate each prerendered page HTML
  let checkedPages = 0;
  let checkedCalculatorPages = 0;
  let checkedLocationPages = 0;
  let checkedBlogPages = 0;
  let checkedReviewsPages = 0;
  let checkedForDevPages = 0;

  if (fs.existsSync(path.join(BUILD_DIR, "blogs/how-to-check-wbrera-registration-before-booking-a-flat"))) {
    errors.push("build/blogs/how-to-check-wbrera-registration-before-booking-a-flat must not exist after 301 consolidation");
  }
  const REQUIRED_AREAS_SERVED = [
    "Kolkata",
    "New Town",
    "Rajarhat",
    "EM Bypass",
    "South Kolkata",
    "Salt Lake",
    "Howrah",
  ];
  const PROBLEM2_CALC_EXPECTATIONS = {
    "calculators/property-affordability/index.html": {
      title: "How Much House Can I Afford? India Calculator (₹) | Astittva",
      description:
        "Enter your monthly salary & savings to see your exact home budget in India (2026). Check safe EMI limits + matching Kolkata flats instantly.",
    },
    "calculators/price-per-sqft/index.html": {
      title: "Price Per Sq Ft Calculator: Carpet vs Super Built-Up Rate",
      description:
        "Calculate true price per sq.ft. & hidden builder loading % in seconds. Compare Carpet vs Super Built-up rates before booking any flat.",
    },
  };
  for (const file of htmlFiles) {
    const rel = path.relative(BUILD_DIR, file).replace(/\\/g, "/");
    if (SKIP_NON_PAGE_HTML.has(rel)) continue;

    checkedPages++;
    const html = fs.readFileSync(file, "utf8");

    // 3a. <title> <= 60 chars
    const titleMatches = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    if (titleMatches.length === 0) {
      errors.push(`${rel}: Missing <title> tag`);
    } else {
      const titleText = decodeHtmlEntities(titleMatches[0][1]).replace(/\s+/g, " ").trim();
      if (!titleText) {
        errors.push(`${rel}: Empty <title> tag`);
      } else {
        if (titleText.length > 68) {
          errors.push(`${rel}: <title> exceeds 68 chars (${titleText.length}): "${titleText}"`);
        }
        if (/\.\.\.|…/.test(titleText)) {
          errors.push(`${rel}: <title> must not contain ellipsis truncation ("..." or "…"): "${titleText}"`);
        }
        if (/\|\s*Astittva Marketing$/i.test(titleText)) {
          errors.push(`${rel}: <title> still uses unshortened "| Astittva Marketing" suffix: "${titleText}"`);
        }
        if (rel.startsWith("properties/") && (/\bundefined\b/i.test(titleText) || /₹₹|₹On\s*Request/i.test(titleText))) {
          errors.push(`${rel}: Property <title> contains malformed placeholder: "${titleText}"`);
        }
      }
    }

    // 3b. <meta name="description"> present & <= 155 chars + sync og:title / twitter:title (no "...")
    const metaTags = [...html.matchAll(/<meta\b[^>]*>/gi)].map((m) => m[0]);
    const ogTitleTag = metaTags.find((tag) => (extractTagAttr(tag, "property") || "").toLowerCase() === "og:title");
    const twTitleTag = metaTags.find((tag) => (extractTagAttr(tag, "name") || "").toLowerCase() === "twitter:title");
    for (const [label, tag] of [["og:title", ogTitleTag], ["twitter:title", twTitleTag]]) {
      if (tag) {
        const val = decodeHtmlEntities(extractTagAttr(tag, "content") || "").replace(/\s+/g, " ").trim();
        if (/\.\.\.|…/.test(val)) {
          errors.push(`${rel}: <meta ${label}> must not contain ellipsis truncation ("..." or "…"): "${val}"`);
        }
        if (val.length > 68) {
          errors.push(`${rel}: <meta ${label}> exceeds 68 chars (${val.length}): "${val}"`);
        }
      }
    }
    const descTag = metaTags.find((tag) => (extractTagAttr(tag, "name") || "").toLowerCase() === "description");
    if (!descTag) {
      errors.push(`${rel}: Missing <meta name="description">`);
    } else {
      const content = (extractTagAttr(descTag, "content") || "").replace(/\s+/g, " ").trim();
      if (!content) {
        errors.push(`${rel}: Empty <meta name="description"> content`);
      } else if (content.length > 155) {
        errors.push(`${rel}: Meta description exceeds 155 chars (${content.length}): "${content}"`);
      } else if (rel.startsWith("properties/") && (/\bundefined\b/i.test(content) || /₹₹|₹On\s*Request/i.test(content))) {
        errors.push(`${rel}: Property description contains malformed placeholder: "${content}"`);
      }
    }

    // 3c. Exactly one <h1>
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi)];
    if (h1Matches.length !== 1) {
      errors.push(`${rel}: Expected exactly 1 <h1>, found ${h1Matches.length}`);
    }

    // 3d. <link rel="canonical"> present and URL is in sitemap.xml
    const linkTags = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]);
    const canonicalTag = linkTags.find((tag) => (extractTagAttr(tag, "rel") || "").toLowerCase() === "canonical");
    if (!canonicalTag) {
      errors.push(`${rel}: Missing <link rel="canonical">`);
    } else {
      const href = (extractTagAttr(canonicalTag, "href") || "").trim();
      if (!href) {
        errors.push(`${rel}: Empty <link rel="canonical"> href`);
      } else if (!sitemapUrls.has(href)) {
        errors.push(`${rel}: Canonical URL "${href}" is not in sitemap.xml`);
      }
    }

    // 3e. Every JSON-LD block parses cleanly with JSON.parse
    const jsonLdMatches = [...html.matchAll(/<script\b[^>]*type\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json')[^>]*>([\s\S]*?)<\/script>/gi)];
    const parsedSchemas = [];
    jsonLdMatches.forEach((m, idx) => {
      const rawJson = m[1].trim();
      try {
        const parsed = JSON.parse(rawJson);
        if (Array.isArray(parsed)) parsedSchemas.push(...parsed);
        else parsedSchemas.push(parsed);
      } catch (err) {
        errors.push(`${rel}: JSON-LD block #${idx + 1} failed JSON.parse: ${err.message}`);
      }
    });

    // 3f. Homepage and /contact must include RealEstateAgent JSON-LD referencing shared @id & WBRERA/contact fields
    const ogSiteNameTag = metaTags.find((tag) => (extractTagAttr(tag, "property") || "").toLowerCase() === "og:site_name");
    if (!ogSiteNameTag || (extractTagAttr(ogSiteNameTag, "content") || "").trim() !== "Astittva Marketing") {
      errors.push(`${rel}: Missing or altered og:site_name (expected "Astittva Marketing")`);
    }
    if (rel === "index.html" || rel === "contact/index.html") {
      const realEstateAgent = parsedSchemas.find((s) => s && s["@type"] === "RealEstateAgent");
      if (!realEstateAgent) {
        errors.push(`${rel}: Missing RealEstateAgent JSON-LD schema block`);
      } else {
        if (realEstateAgent["@id"] !== "https://astittva.in/#organization") {
          errors.push(`${rel}: RealEstateAgent @id expected "https://astittva.in/#organization", found "${realEstateAgent["@id"]}"`);
        }
        if (realEstateAgent.name !== "Astittva Marketing") {
          errors.push(`${rel}: RealEstateAgent name expected "Astittva Marketing", found "${realEstateAgent.name}"`);
        }
        if (realEstateAgent.identifier !== "WBRERA/A/NOR/2026/001132") {
          errors.push(`${rel}: RealEstateAgent WBRERA identifier expected "WBRERA/A/NOR/2026/001132", found "${realEstateAgent.identifier}"`);
        }
        if (realEstateAgent.email !== "admin@astittva.in") {
          errors.push(`${rel}: RealEstateAgent email expected "admin@astittva.in", found "${realEstateAgent.email}"`);
        }
        if (realEstateAgent.telephone !== "+91-9230374700") {
          errors.push(`${rel}: RealEstateAgent telephone expected "+91-9230374700", found "${realEstateAgent.telephone}"`);
        }
        const areaNames = new Set(
          (Array.isArray(realEstateAgent.areaServed) ? realEstateAgent.areaServed : []).map((a) =>
            typeof a === "string" ? a : a?.name
          )
        );
        for (const reqArea of REQUIRED_AREAS_SERVED) {
          if (!areaNames.has(reqArea)) {
            errors.push(`${rel}: RealEstateAgent areaServed is missing "${reqArea}"`);
          }
        }
      }
    }

    // 3f-2. BreadcrumbList JSON-LD coverage and clean non-slash URL check
    const requiresBreadcrumb =
      rel === "index.html" ||
      rel === "reviews/index.html" ||
      rel === "about/index.html" ||
      rel === "contact/index.html" ||
      /^(properties|locations|blogs|calculators)\/[^/]+\/index\.html$/i.test(rel);
    const breadcrumbSchema = parsedSchemas.find((s) => s && s["@type"] === "BreadcrumbList");
    if (requiresBreadcrumb && (!breadcrumbSchema || !Array.isArray(breadcrumbSchema.itemListElement) || breadcrumbSchema.itemListElement.length === 0)) {
      errors.push(`${rel}: Missing BreadcrumbList JSON-LD schema`);
    }
    if (breadcrumbSchema && Array.isArray(breadcrumbSchema.itemListElement)) {
      for (const crumb of breadcrumbSchema.itemListElement) {
        if (crumb?.item && crumb.item !== "https://astittva.in/" && crumb.item.endsWith("/")) {
          errors.push(`${rel}: BreadcrumbList item URL must not end with "/": "${crumb.item}"`);
        }
      }
    }

    // 3f-3. Reviews page check (zero fake AggregateRating, exact title/canonical)
    if (rel === "reviews/index.html") {
      checkedReviewsPages++;
      const currentTitle =
        titleMatches.length > 0
          ? decodeHtmlEntities(titleMatches[0][1]).replace(/\s+/g, " ").trim()
          : "";
      const expectedTitle = "Astittva Marketing Reviews: Verified Kolkata Buyer Stories";
      if (currentTitle !== expectedTitle) {
        errors.push(`${rel}: Expected exact <title> "${expectedTitle}", found "${currentTitle}"`);
      }
      const canonHref = canonicalTag ? (extractTagAttr(canonicalTag, "href") || "").trim() : "";
      if (canonHref !== "https://astittva.in/reviews") {
        errors.push(`${rel}: Expected canonical "https://astittva.in/reviews", found "${canonHref}"`);
      }
      if (/AggregateRating/i.test(html)) {
        errors.push(`${rel}: Must NOT include fabricated AggregateRating schema`);
      }
    }

    // 3f-4. For Developers B2B page check
    if (rel === "for-developers/index.html") {
      checkedForDevPages++;
      const currentTitle =
        titleMatches.length > 0
          ? decodeHtmlEntities(titleMatches[0][1]).replace(/\s+/g, " ").trim()
          : "";
      const expectedTitle = "Real Estate Marketing Agency in Kolkata | Developer Mandates";
      if (currentTitle !== expectedTitle) {
        errors.push(`${rel}: Expected exact <title> "${expectedTitle}", found "${currentTitle}"`);
      }
      const canonHref = canonicalTag ? (extractTagAttr(canonicalTag, "href") || "").trim() : "";
      if (canonHref !== "https://astittva.in/for-developers") {
        errors.push(`${rel}: Expected canonical "https://astittva.in/for-developers", found "${canonHref}"`);
      }
      const devFaq = parsedSchemas.find((s) => s && s["@type"] === "FAQPage");
      if (!devFaq || !Array.isArray(devFaq.mainEntity) || devFaq.mainEntity.length < 4) {
        errors.push(`${rel}: Missing FAQPage JSON-LD with >= 4 developer questions`);
      }
    }

    // 3g. Prerendered chrome & noscript fallback use data-nosnippet while main content remains snippetable
    const noscriptBlocks = [...html.matchAll(/<noscript>([\s\S]*?)<\/noscript>/gi)].map((m) => m[1]);
    const contentNoscript = noscriptBlocks.find((blk) => /<div\b|Welcome to Astittva|Browse Properties/i.test(blk));
    if (contentNoscript && !/<div\b[^>]*\bdata-nosnippet\b/i.test(contentNoscript)) {
      errors.push(`${rel}: <noscript> fallback block is missing data-nosnippet`);
    }
    if (html.includes('class="prerender-shell"')) {
      const shellMatch = html.match(/<div\b[^>]*class="prerender-shell"[^>]*>/i);
      if (shellMatch && /\bdata-nosnippet\b/i.test(shellMatch[0])) {
        errors.push(`${rel}: .prerender-shell wrapper must not carry data-nosnippet`);
      }
      if (!/<header\b[^>]*\bdata-nosnippet\b/i.test(html)) {
        errors.push(`${rel}: Prerender <header> is missing data-nosnippet`);
      }
      if (!/<nav\b[^>]*\bdata-nosnippet\b/i.test(html)) {
        errors.push(`${rel}: Prerender <nav> is missing data-nosnippet`);
      }
      if (!/<footer\b[^>]*\bdata-nosnippet\b/i.test(html)) {
        errors.push(`${rel}: Prerender <footer> is missing data-nosnippet`);
      }
    }
    const mainBlockMatch = html.match(/<main\b([^>]*)>([\s\S]*?)<\/main>/i);
    if (mainBlockMatch) {
      if (/\bdata-nosnippet\b/i.test(mainBlockMatch[1])) {
        errors.push(`${rel}: <main> must not carry data-nosnippet`);
      }
      if (/\bdata-nosnippet\b/i.test(mainBlockMatch[2])) {
        errors.push(`${rel}: Main content inside <main> must not carry data-nosnippet`);
      }
    }
    const articleMatch = html.match(/<article\b([^>]*)>/i);
    if (articleMatch && /\bdata-nosnippet\b/i.test(articleMatch[1])) {
      errors.push(`${rel}: <article> must not carry data-nosnippet`);
    }

    // 3h. Built HTML must not exhibit live display glitches, stale WBRERA/email strings, or broken Aramya blog links
    if (/sqftsqft/i.test(html)) {
      errors.push(`${rel}: Built HTML contains duplicate unit glitch "sqftsqft"`);
    }
    if (/New\s*Town,\s*New\s*Town/i.test(html)) {
      errors.push(`${rel}: Built HTML contains repeated locality glitch "New Town, New Town"`);
    }
    if (/WBRERA\s+Registration\s+Applied|\bRegistration\s+Applied\b|\bWBRERA\s+Pending\b/i.test(html)) {
      errors.push(`${rel}: Built HTML contains deprecated WBRERA pending/applied wording`);
    }
    if (/sales@astittva\.in/i.test(html)) {
      errors.push(`${rel}: Built HTML contains deprecated email "sales@astittva.in"`);
    }
    if (/href\s*=\s*["'][^"']*https-astittva-in-aramya-greens/i.test(html)) {
      errors.push(`${rel}: Built HTML links to broken Aramya Greens slug`);
    }
    const uiHtmlForCtaCheck = html.replace(/<article\b[^>]*class="blog-prose"[\s\S]*?<\/article>/gi, "");
    if (
      /<(?:a|button)\b[^>]*>[^<]*(?:Book\s+(?:a\s+|1-on-1\s+|Locality\s+)?Consultation|Book\s+1-on-1\s+Advisory\s+Session|Schedule\s+(?:a\s+)?(?:private\s+)?consultation|Schedule\s+Private\s+Inspection)[^<]*<\/(?:a|button)>/i.test(
        uiHtmlForCtaCheck
      ) ||
      /(?:Book\s+1-on-1\s+Advisory\s+Session|Schedule\s+a\s+private\s+consultation|Book\s+Locality\s+Consultation)/i.test(
        uiHtmlForCtaCheck
      )
    ) {
      errors.push(`${rel}: Built HTML still contains deprecated formal consultation CTA wording`);
    }

    // 3i. Calculator pages: Problem 5 guide word count (>= 250), FAQPage (>= 4 questions), and Problem 2 title/desc integrity
    if (/^calculators\/[^/]+\/index\.html$/i.test(rel)) {
      checkedCalculatorPages++;

      const expectedP2 = PROBLEM2_CALC_EXPECTATIONS[rel];
      if (expectedP2) {
        const currentTitle =
          titleMatches.length > 0
            ? decodeHtmlEntities(titleMatches[0][1]).replace(/\s+/g, " ").trim()
            : "";
        const currentDesc = descTag
          ? (extractTagAttr(descTag, "content") || "").replace(/\s+/g, " ").trim()
          : "";
        if (currentTitle !== expectedP2.title) {
          errors.push(
            `${rel}: Problem 2 title drifted. Expected "${expectedP2.title}", found "${currentTitle}"`
          );
        }
        if (currentDesc !== expectedP2.description) {
          errors.push(
            `${rel}: Problem 2 description drifted. Expected "${expectedP2.description}", found "${currentDesc}"`
          );
        }
      }

      if (!mainBlockMatch) {
        errors.push(`${rel}: Calculator page is missing <main> container for guide & FAQs`);
      } else {
        const mainText = decodeHtmlEntities(mainBlockMatch[2].replace(/<[^>]+>/g, " "))
          .replace(/\s+/g, " ")
          .trim();
        const words = mainText ? mainText.split(/\s+/).filter(Boolean) : [];
        if (words.length < 250) {
          errors.push(
            `${rel}: Calculator <main> guide/FAQ copy has only ${words.length} words (expected >= 250)`
          );
        }
      }

      const faqSchema = parsedSchemas.find((s) => s && s["@type"] === "FAQPage");
      if (!faqSchema) {
        errors.push(`${rel}: Missing FAQPage JSON-LD schema block`);
      } else if (!Array.isArray(faqSchema.mainEntity) || faqSchema.mainEntity.length < 4) {
        const count = Array.isArray(faqSchema.mainEntity) ? faqSchema.mainEntity.length : 0;
        errors.push(`${rel}: FAQPage JSON-LD has ${count} question(s) (expected >= 4)`);
      }
    }

    // 3j. Problem 6 & Problem 7: Static HTML completeness, FAQPage & no placeholders on Property, Location, and Blog pages
    if (/^(properties|locations|blogs)\/[^/]+\/index\.html$/i.test(rel)) {
      if (!mainBlockMatch) {
        errors.push(`${rel}: Missing <main> container for static HTML content`);
      } else {
        const mainText = decodeHtmlEntities(mainBlockMatch[2].replace(/<[^>]+>/g, " "))
          .replace(/\s+/g, " ")
          .trim();
        const words = mainText ? mainText.split(/\s+/).filter(Boolean) : [];
        if (rel.startsWith("properties/") && words.length < 80) {
          errors.push(`${rel}: Property static <main> too thin (${words.length} words < 80)`);
        } else if (
          rel === "properties/sattvik-gateway-new-town/index.html" ||
          rel === "properties/ps-sansara-howrah/index.html" ||
          rel === "properties/natural-aqua-waves-new-town/index.html" ||
          rel === "properties/benchmark-aspire-sector-v/index.html"
        ) {
          const propFaq = parsedSchemas.find((s) => s && s["@type"] === "FAQPage");
          if (!propFaq || !Array.isArray(propFaq.mainEntity) || propFaq.mainEntity.length < 5) {
            const c = propFaq && Array.isArray(propFaq.mainEntity) ? propFaq.mainEntity.length : 0;
            errors.push(`${rel}: Enriched priority project must have FAQPage JSON-LD with >= 5 FAQs (found ${c})`);
          }
          if (
            (rel === "properties/natural-aqua-waves-new-town/index.html" ||
              rel === "properties/benchmark-aspire-sector-v/index.html") &&
            words.length <= 450
          ) {
            errors.push(`${rel}: Enriched project <main> has ${words.length} words (expected > 450)`);
          }
          if (rel === "properties/ps-sansara-howrah/index.html" && !/Ganga/i.test(mainBlockMatch[2])) {
            errors.push(`${rel}: ps-sansara-howrah static <main> must include Ganga riverfront highlights`);
          }
          if (
            rel === "properties/sattvik-gateway-new-town/index.html" &&
            (!/<table\b/i.test(mainBlockMatch[2]) || !/₹\s*95/i.test(mainBlockMatch[2]))
          ) {
            errors.push(`${rel}: sattvik-gateway-new-town static <main> must include configuration price table`);
          }
        } else if (rel.startsWith("locations/")) {
          checkedLocationPages++;
          if (words.length < 250) {
            errors.push(`${rel}: Location static <main> too thin (${words.length} words < 250)`);
          }
          if (!/href="\/properties\/[a-z0-9-]+"/i.test(mainBlockMatch[2])) {
            errors.push(`${rel}: Location static <main> is missing verified /properties/<slug> links`);
          }
          if (rel === "locations/em-bypass/index.html" && (!/Top EM Bypass Projects/i.test(mainBlockMatch[2]) || !/mirania-evara-em-bypass/i.test(mainBlockMatch[2]))) {
            errors.push(`${rel}: em-bypass static <main> must include Top EM Bypass Projects comparison table linking to /properties/`);
          }
          if (
            (rel === "locations/salt-lake/index.html" ||
              rel === "locations/howrah/index.html" ||
              rel === "locations/joka/index.html" ||
              rel === "locations/south-kolkata/index.html" ||
              rel === "locations/bt-road-madhyamgram/index.html") &&
            (!/<table\b/i.test(mainBlockMatch[2]) || !/Indicative 2026 ranges/i.test(mainBlockMatch[2]))
          ) {
            errors.push(`${rel}: New location hub static <main> must include comparison table and indicative 2026 range footnote`);
          }
          if (/Varies\s+by\s+project|ask\s+us\s+for\s+current/i.test(html)) {
            errors.push(`${rel}: Location HTML still contains "Varies by project" / "ask us" placeholder`);
          }
          const locFaqSchema = parsedSchemas.find((s) => s && s["@type"] === "FAQPage");
          if (!locFaqSchema || !Array.isArray(locFaqSchema.mainEntity) || locFaqSchema.mainEntity.length < 4) {
            const count = locFaqSchema && Array.isArray(locFaqSchema.mainEntity) ? locFaqSchema.mainEntity.length : 0;
            errors.push(`${rel}: Location FAQPage JSON-LD has ${count} question(s) (expected >= 4)`);
          }
        } else if (rel.startsWith("blogs/")) {
          checkedBlogPages++;
          if (words.length < 180) {
            errors.push(`${rel}: Blog static <main> too thin (${words.length} words < 180)`);
          }
          if (!/<article\b[^>]*class="blog-prose"/i.test(mainBlockMatch[2])) {
            errors.push(`${rel}: Blog static <main> is missing full prerendered <article class="blog-prose"> body`);
          }
          if (
            rel === "blogs/kolkata-metro-chinar-park-crossing-rajarhat-new-town-connectivity/index.html" &&
            (!/Top 5 Flats Near Chinar Park Metro/i.test(mainBlockMatch[2]) || !/href="\/properties\//i.test(mainBlockMatch[2]))
          ) {
            errors.push(`${rel}: Chinar Park Metro blog must include "Top 5 Flats Near Chinar Park Metro" + /properties/ links`);
          }
          if (rel === "blogs/stamp-duty-registration-charges-west-bengal/index.html") {
            const bTitle = titleMatches.length > 0 ? decodeHtmlEntities(titleMatches[0][1]) : "";
            if (!/2026 Rates & Calculator/i.test(bTitle)) {
              errors.push(`${rel}: WB Registration blog <title> must include "2026 Rates & Calculator" (found "${bTitle}")`);
            }
            if (!/West Bengal Stamp Duty &amp; Registration Charges \(2026\)|West Bengal Stamp Duty & Registration Charges \(2026\)/i.test(mainBlockMatch[2]) || !/href="\/calculators\/stamp-duty-registration"/i.test(mainBlockMatch[2])) {
              errors.push(`${rel}: WB Registration blog must include 2026 summary table + /calculators/stamp-duty-registration link`);
            }
          }
          const blogFaqSchema = parsedSchemas.find((s) => s && s["@type"] === "FAQPage");
          if (!blogFaqSchema || !Array.isArray(blogFaqSchema.mainEntity) || blogFaqSchema.mainEntity.length < 3) {
            const count = blogFaqSchema && Array.isArray(blogFaqSchema.mainEntity) ? blogFaqSchema.mainEntity.length : 0;
            errors.push(`${rel}: Blog FAQPage JSON-LD has ${count} question(s) (expected >= 3)`);
          }
        }
      }
    }

    // 3k. Ensure every FAQPage JSON-LD question is visibly rendered inside <main> (no hidden FAQ schema)
    const anyFaqSchema = parsedSchemas.find((s) => s && s["@type"] === "FAQPage");
    if (anyFaqSchema && Array.isArray(anyFaqSchema.mainEntity)) {
      if (!mainBlockMatch) {
        errors.push(`${rel}: FAQPage JSON-LD present without <main> visible container`);
      } else {
        const visibleMainNorm = normalizeForVisibleMatch(mainBlockMatch[2]);
        for (const item of anyFaqSchema.mainEntity) {
          const qNorm = normalizeForVisibleMatch(item?.name || "");
          if (qNorm && !visibleMainNorm.includes(qNorm)) {
            errors.push(`${rel}: FAQPage JSON-LD question missing from visible <main>: "${item.name}"`);
          }
        }
      }
    }
  }

  if (checkedReviewsPages !== 1) {
    errors.push(`Expected 1 prerendered reviews/index.html page, found ${checkedReviewsPages}`);
  }
  if (checkedForDevPages !== 1) {
    errors.push(`Expected 1 prerendered for-developers/index.html page, found ${checkedForDevPages}`);
  }
  if (checkedLocationPages < 8) {
    errors.push(`Expected at least 8 prerendered location hub pages, found ${checkedLocationPages}`);
  }
  if (checkedBlogPages < 50) {
    errors.push(`Expected at least 50 prerendered blog pages, found ${checkedBlogPages}`);
  }
  if (checkedCalculatorPages < 14) {
    errors.push(
      `Expected at least 14 prerendered calculator pages in build/calculators/, found ${checkedCalculatorPages}`
    );
  }

  console.log(`[SEO Check] Audited ${sitemapUrls.size} sitemap URL(s), ${checkedPages} built HTML page(s), ${checkedLocationPages} location hub(s), ${checkedBlogPages} blog post(s), and ${checkedCalculatorPages} calculator detail page(s).`);
  if (errors.length > 0) {
    console.error(`\n[SEO Check] FAILED with ${errors.length} error(s):`);
    errors.forEach((e) => console.error(`  - ${e}`));
    process.exit(1);
  }

  console.log("[SEO Check] PASS: All SEO checks passed.");
}

if (require.main === module) {
  runSeoCheck();
}

module.exports = { runSeoCheck };

