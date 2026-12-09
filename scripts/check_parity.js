/**
 * Purpose: CI single-source-of-truth & parity check ensuring no duplicate api/ or web/ mirrors exist and SEO/backend contracts align.
 * Inputs: frontend/, backend/, and (if built) frontend/build/.
 * Writes to source: No.
 * Writes to DB: No.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
let failures = 0;

function pass(msg) {
  console.log(`[PASS] ${msg}`);
}

function fail(msg) {
  console.error(`[FAIL] ${msg}`);
  failures++;
}

function walkFiles(dir, skipSet = new Set(["node_modules", "build", ".git"])) {
  const map = new Map();
  if (!fs.existsSync(dir)) return map;
  function walk(cur) {
    for (const entry of fs.readdirSync(cur, { withFileTypes: true })) {
      if (skipSet.has(entry.name)) continue;
      const full = path.join(cur, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else {
        const rel = path.relative(dir, full).replace(/\\/g, "/");
        map.set(rel, full);
      }
    }
  }
  walk(dir);
  return map;
}

function compareDirectories(sourceDir, mirrorDir, label) {
  if (!fs.existsSync(mirrorDir)) {
    pass(`No duplicate ${label}/ directory exists (single source of truth active).`);
    return;
  }

  fail(`Duplicate directory '${label}/' still exists; expected single consolidated tree.`);
  const srcFiles = walkFiles(sourceDir);
  const mirFiles = walkFiles(mirrorDir);

  for (const [rel, srcPath] of srcFiles.entries()) {
    const mirPath = mirFiles.get(rel);
    if (!mirPath) {
      fail(`Missing in ${label}/: ${rel}`);
      continue;
    }
    const a = fs.readFileSync(srcPath);
    const b = fs.readFileSync(mirPath);
    if (!a.equals(b)) {
      fail(`Content differs between source and ${label}/: ${rel}`);
    }
  }
  for (const rel of mirFiles.keys()) {
    if (!srcFiles.has(rel)) {
      fail(`Extra un-synced file in ${label}/: ${rel}`);
    }
  }
}

// 1. Ensure no duplicate api/ or web/ trees exist or drift
compareDirectories(path.join(ROOT, "backend/node"), path.join(ROOT, "api"), "api");
compareDirectories(path.join(ROOT, "frontend"), path.join(ROOT, "web"), "web");

// 2. Verify active source trees exist
const nodeServerPath = path.join(ROOT, "backend/node/server.js");
const pyServerPath = path.join(ROOT, "backend/server.py");
const frontendAppPath = path.join(ROOT, "frontend/src/App.js");

for (const [label, p] of [
  ["backend/node/server.js", nodeServerPath],
  ["backend/server.py", pyServerPath],
  ["frontend/src/App.js", frontendAppPath],
]) {
  if (fs.existsSync(p)) pass(`Authoritative file exists: ${label}`);
  else fail(`Missing authoritative file: ${label}`);
}

// 3. Cross-file brand/SEO constant parity (site.js <-> seoConfig.js <-> public/index.html)
const siteJs = fs.readFileSync(path.join(ROOT, "frontend/src/lib/site.js"), "utf8");
const seoJs = fs.readFileSync(path.join(ROOT, "frontend/src/lib/seoConfig.js"), "utf8");
const indexHtml = fs.readFileSync(path.join(ROOT, "frontend/public/index.html"), "utf8");

const siteEmail = (siteJs.match(/export const EMAIL\s*=\s*"([^"]+)"/) || [])[1];
const seoEmail = (seoJs.match(/email:\s*"([^"]+)"/) || [])[1];

if (siteEmail && siteEmail === seoEmail) {
  pass(`Contact email parity verified (${siteEmail})`);
} else {
  fail(`Contact email mismatch: site.js=${siteEmail}, seoConfig.js=${seoEmail}`);
}

if (!indexHtml.includes("application/ld+json")) {
  pass("frontend/public/index.html contains no duplicate static JSON-LD.");
} else {
  fail("frontend/public/index.html still contains static JSON-LD.");
}

const siteRera = (siteJs.match(/number:\s*"([^"]+)"/) || [])[1];
const seoRera = (seoJs.match(/reraNumber:\s*"([^"]+)"/) || [])[1];
if (siteRera && siteRera === seoRera) {
  pass(`WBRERA registration parity verified (${siteRera})`);
} else {
  fail(`WBRERA mismatch: site.js=${siteRera}, seoConfig.js=${seoRera}`);
}

// 4. Node & Python backend API parity checks (blog slug validation + property slug field)
const nodeSrv = fs.readFileSync(nodeServerPath, "utf8");
const pySrv = fs.readFileSync(pyServerPath, "utf8");

if (nodeSrv.includes("validateBlogSlug") && nodeSrv.includes("status(422)") && pySrv.includes("validate_blog_slug") && pySrv.includes("status_code=422")) {
  pass("Blog slug 422 validation parity verified across Node and Python backends.");
} else {
  fail("Blog slug 422 validation missing in Node or Python backend.");
}

if (nodeSrv.includes("buildPropertyBaseSlug") && pySrv.includes("build_property_base_slug")) {
  pass("Property slug generation parity verified across Node and Python backends.");
} else {
  fail("Property slug generation missing in Node or Python backend.");
}

// 5. Build artifact parity (if frontend/build exists)
const pubSitemap = path.join(ROOT, "frontend/public/sitemap.xml");
const buildDir = path.join(ROOT, "frontend/build");
const buildSitemap = path.join(buildDir, "sitemap.xml");

if (fs.existsSync(buildDir)) {
  if (fs.existsSync(pubSitemap) && fs.existsSync(buildSitemap)) {
    const a = fs.readFileSync(pubSitemap, "utf8").trim();
    const b = fs.readFileSync(buildSitemap, "utf8").trim();
    if (a === b) {
      pass("frontend/public/sitemap.xml and frontend/build/sitemap.xml match.");
    } else {
      fail("frontend/public/sitemap.xml and frontend/build/sitemap.xml differ.");
    }
  }

  let duplicateFlat = 0;
  function scanBuild(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) scanBuild(full);
      else if (
        ent.name.endsWith(".html") &&
        ent.name !== "index.html" &&
        ent.name !== "404.html" &&
        ent.name !== "admin_auth_bridge.html"
      ) {
        const folder = full.slice(0, -5);
        if (fs.existsSync(folder) && fs.statSync(folder).isDirectory()) {
          duplicateFlat++;
          fail(`Duplicate prerendered flat HTML found alongside folder: ${path.relative(buildDir, full)}`);
        }
      }
    }
  }
  scanBuild(buildDir);
  if (duplicateFlat === 0) {
    pass("Zero duplicate prerendered flat HTML files in frontend/build.");
  }
}

if (failures > 0) {
  console.error(`\nPARITY CHECK FAILED (${failures} issue(s)).`);
  process.exit(1);
}

console.log("\nSUCCESS: All single-source-of-truth and parity checks passed.");
