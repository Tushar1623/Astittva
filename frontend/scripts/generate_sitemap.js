/**
 * Purpose: Generate `sitemap.xml` from static routes plus live/seed properties and published blogs.
 * Inputs: `http://localhost:8000/sitemap.xml`, fallback `https://astittva-backend.onrender.com/sitemap.xml`, or `seedProperties.json` / `seedBlogs.json`.
 * Writes to source: Yes (writes `frontend/public/sitemap.xml` and `frontend/build/sitemap.xml`).
 * Writes to DB: No.
 */

const fs = require("fs");
const path = require("path");
const http = require("http");
const https = require("https");
const vm = require("vm");

const SITE_DOMAIN = "https://astittva.in";

function loadPropertySeoHelpers() {
  const abs = path.resolve(__dirname, "../src/lib/propertySeo.js");
  const raw = fs
    .readFileSync(abs, "utf8")
    .replace(/^\s*export\s+function\s+/gm, "function ")
    .replace(/^\s*export\s+const\s+/gm, "const ");
  const sandbox = { module: { exports: {} }, exports: {} };
  vm.runInNewContext(
    `${raw}\nmodule.exports = { isObjectIdHex, isCleanPropertySlug, buildPropertySlug, assignDeterministicPropertySlugs };`,
    sandbox
  );
  return sandbox.module.exports;
}

const PROPERTY_SEO = loadPropertySeoHelpers();

const STATIC_URLS = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/properties", changefreq: "daily", priority: "0.9" },
  { path: "/resale", changefreq: "daily", priority: "0.9" },
  { path: "/guides", changefreq: "weekly", priority: "0.85" },
  { path: "/calculators", changefreq: "weekly", priority: "0.85" },
  { path: "/blogs", changefreq: "daily", priority: "0.8" },
  { path: "/news", changefreq: "daily", priority: "0.8" },
  { path: "/reviews", changefreq: "weekly", priority: "0.85" },
  { path: "/for-developers", changefreq: "weekly", priority: "0.85" },
  { path: "/about", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.7" },
  { path: "/career", changefreq: "monthly", priority: "0.6" },
  { path: "/careers/jobs", changefreq: "daily", priority: "0.85" },
  // Location Landing Pages
  { path: "/locations/em-bypass", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/new-alipore", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/new-town-rajarhat", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/salt-lake", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/howrah", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/joka", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/south-kolkata", changefreq: "weekly", priority: "0.9" },
  { path: "/locations/bt-road-madhyamgram", changefreq: "weekly", priority: "0.9" },
  // Agent-Intent Landing Pages
  { path: "/new-town-real-estate-agent", changefreq: "weekly", priority: "0.9" },
  { path: "/rajarhat-property-consultant", changefreq: "weekly", priority: "0.9" },
  { path: "/salt-lake-real-estate-agent", changefreq: "weekly", priority: "0.9" },
  // Calculators
  { path: "/calculators/home-loan-emi", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/property-affordability", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/property-roi", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/rental-yield", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/rent-vs-buy", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/property-appreciation", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/area-conversion", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/price-per-sqft", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/stamp-duty-registration", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/registration-cost", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/construction-cost", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/down-payment", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/capital-gains-tax", changefreq: "weekly", priority: "0.8" },
  { path: "/calculators/brokerage", changefreq: "weekly", priority: "0.8" },
];

function fetchUrl(targetUrl, timeoutMs = 2500) {
  return new Promise((resolve) => {
    let settled = false;
    const client = targetUrl.startsWith("https") ? https : http;
    let hardTimer;

    const finish = (val) => {
      if (!settled) {
        settled = true;
        clearTimeout(hardTimer);
        resolve(val);
      }
    };

    const req = client.get(targetUrl, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        return finish(null);
      }
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => finish(data));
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

function ensureStaticUrlsInSitemap(xml) {
  // Strip any legacy 24-char hex ObjectID property URLs and redirected WBRERA cannibal blog URL
  const sanitizedXml = xml
    .replace(
      /\s*<url>\s*<loc>https:\/\/astittva\.in\/properties\/[a-f0-9]{24}\/?<\/loc>[\s\S]*?<\/url>/gi,
      ""
    )
    .replace(
      /\s*<url>\s*<loc>https:\/\/astittva\.in\/blogs\/how-to-check-wbrera-registration-before-booking-a-flat\/?<\/loc>[\s\S]*?<\/url>/gi,
      ""
    );
  const existingLocs = new Set(
    [...sanitizedXml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => m[1].trim())
  );
  const today = new Date().toISOString().split("T")[0];
  const missingEntries = [];

  for (const entry of STATIC_URLS) {
    const fullUrl = `${SITE_DOMAIN}${entry.path}`;
    if (!existingLocs.has(fullUrl)) {
      missingEntries.push(`  <url>
    <loc>${fullUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`);
    }
  }

  if (missingEntries.length === 0) return sanitizedXml;
  return sanitizedXml.replace(/<\/urlset>\s*$/i, `${missingEntries.join("\n")}\n</urlset>`);
}

async function getSitemapXml() {
  // Strategy 1: Attempt from local running Node backend (1.5s max)
  try {
    const localXml = await fetchUrl("http://localhost:8000/sitemap.xml", 1500);
    if (localXml && localXml.includes("<urlset")) {
      console.log("[Sitemap Generator] Successfully fetched dynamic XML from local backend");
      return ensureStaticUrlsInSitemap(localXml);
    }
  } catch (err) {
    // Continue to next strategy
  }

  // Strategy 2: Attempt from live Render backend (allow cold-start wakeup, up to 25s + retry)
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const remoteXml = await fetchUrl("https://astittva-backend.onrender.com/sitemap.xml", 25000);
      if (remoteXml && remoteXml.includes("<urlset")) {
        console.log(`[Sitemap Generator] Successfully fetched dynamic XML from Render backend (attempt ${attempt})`);
        return ensureStaticUrlsInSitemap(remoteXml);
      }
    } catch (err) {
      // Retry if Render was waking up
    }
    if (attempt === 1) {
      await fetchUrl("https://astittva-backend.onrender.com/healthz", 25000);
    }
    if (attempt < 3) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  // Strategy 3: Built-in catalog fallback (Static + Local Seed Properties & Blogs)
  console.log("[Sitemap Generator] Using static fallback catalogue with local seed data");
  const today = new Date().toISOString().split("T")[0];
  const urlEntries = STATIC_URLS.map(
    (entry) => `  <url>
    <loc>${SITE_DOMAIN}${entry.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  );

  // Add seed properties (using deterministic slugs, never ObjectIDs)
  try {
    const seedPropsPath = path.resolve(__dirname, "../src/data/seedProperties.json");
    if (fs.existsSync(seedPropsPath)) {
      const properties = PROPERTY_SEO.assignDeterministicPropertySlugs(
        JSON.parse(fs.readFileSync(seedPropsPath, "utf8"))
      );
      for (const p of properties) {
        const propSlug = p.slug;
        if (propSlug && !PROPERTY_SEO.isObjectIdHex(propSlug)) {
          urlEntries.push(`  <url>
    <loc>${SITE_DOMAIN}/properties/${propSlug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.85</priority>
  </url>`);
        }
      }
    }
  } catch (e) {
    console.warn("[Sitemap Generator] Could not read seedProperties:", e.message);
  }

  // Add seed blogs
  try {
    const seedBlogsPath = path.resolve(__dirname, "../src/data/seedBlogs.json");
    if (fs.existsSync(seedBlogsPath)) {
      const blogs = JSON.parse(fs.readFileSync(seedBlogsPath, "utf8"));
      for (const b of blogs) {
        if (b.slug === "how-to-check-wbrera-registration-before-booking-a-flat") continue;
        if (b.slug && b.status === "published") {
          urlEntries.push(`  <url>
    <loc>${SITE_DOMAIN}/blogs/${b.slug}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.75</priority>
  </url>`);
        }
      }
    }
  } catch (e) {
    console.warn("[Sitemap Generator] Could not read seedBlogs:", e.message);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries.join("\n")}
</urlset>`;
}

async function main() {
  const xml = await getSitemapXml();

  const destinations = [
    path.resolve(__dirname, "../public/sitemap.xml"),
    path.resolve(__dirname, "../build/sitemap.xml"),
  ];

  for (const dest of destinations) {
    try {
      const dir = path.dirname(dest);
      if (fs.existsSync(dir)) {
        fs.writeFileSync(dest, xml, "utf8");
        console.log(`[Sitemap Generator] Wrote ${dest} (${xml.length} bytes)`);
      }
    } catch (e) {
      console.error(`[Sitemap Generator] Failed writing to ${dest}:`, e.message);
    }
  }
}

main().catch(console.error);
