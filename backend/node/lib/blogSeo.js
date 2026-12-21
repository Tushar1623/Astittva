/**
 * Node.js CommonJS bridge for Blog SEO Title Formatting (Zero Ellipsis Truncation).
 * Reads directly from the frontend source-of-truth modules when present in the monorepo,
 * with pure non-ellipsis compression fallback.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

function loadFrontendJs(relPath, exportNames) {
  try {
    const abs = path.resolve(__dirname, "../../..", "frontend", relPath);
    if (!fs.existsSync(abs)) return null;
    const raw = fs
      .readFileSync(abs, "utf8")
      .replace(/^\s*export\s+function\s+/gm, "function ")
      .replace(/^\s*export\s+const\s+/gm, "const ")
      .replace(/^\s*export\s+default\s+/gm, "const __default__ = ");
    const sandbox = { module: { exports: {} }, exports: {} };
    vm.runInNewContext(`${raw}\nmodule.exports = { ${exportNames.join(", ")} };`, sandbox);
    return sandbox.module.exports;
  } catch {
    return null;
  }
}

const seoOverridesMod = loadFrontendJs("src/data/seoOverrides.js", ["BLOG_SEO_OVERRIDES"]);
const blogTitlesMod = loadFrontendJs("src/data/blogTitleOverrides.js", ["BLOG_TITLE_OVERRIDES"]);
const blogSeoMod = loadFrontendJs("src/lib/blogSeo.js", [
  "compressSeoTitleWithoutEllipsis",
  "formatBlogSeoTitle",
]);

const BLOG_SEO_OVERRIDES = seoOverridesMod?.BLOG_SEO_OVERRIDES || {};
const BLOG_TITLE_OVERRIDES = blogTitlesMod?.BLOG_TITLE_OVERRIDES || {};

function fallbackCompressTitle(rawTitle, brandSuffix = " | Astittva") {
  let clean = String(rawTitle || "")
    .replace(/\.\.\.|…/g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*\|\s*Astittva.*$/i, "")
    .trim();
  if (!clean) return `Real Estate Journal${brandSuffix}`;
  if (`${clean}${brandSuffix}`.length <= 60) return `${clean}${brandSuffix}`;
  if (clean.length <= 64) return clean;
  for (const sep of [": ", " - ", " – ", "? "]) {
    const idx = clean.indexOf(sep);
    if (idx > 12) {
      const candidate = clean.slice(0, idx).replace(/[:,\-–\s]+$/g, "").trim() + (sep === "? " ? "?" : "");
      if (candidate.length >= 18 && candidate.length <= 62) return candidate;
    }
  }
  const words = clean.split(/\s+/);
  const kept = [];
  for (const w of words) {
    if ((kept.length ? `${kept.join(" ")} ${w}` : w).length <= 62) kept.push(w);
    else break;
  }
  return kept.join(" ").replace(/[:,\-–\s]+$/g, "").trim() || clean.slice(0, 62).trim();
}

function formatBlogSeoTitle(blog = {}) {
  if (typeof blogSeoMod?.formatBlogSeoTitle === "function") {
    return blogSeoMod.formatBlogSeoTitle(blog, BLOG_SEO_OVERRIDES, BLOG_TITLE_OVERRIDES);
  }
  const slug = String(blog?.slug || "").trim();
  if (slug && BLOG_SEO_OVERRIDES[slug]?.title) return BLOG_SEO_OVERRIDES[slug].title;
  if (slug && BLOG_TITLE_OVERRIDES[slug]) return BLOG_TITLE_OVERRIDES[slug];
  return fallbackCompressTitle(blog?.seo_title || blog?.title || "Real Estate Journal");
}

function formatBlogSeoDescription(blog = {}) {
  const slug = String(blog?.slug || "").trim();
  if (slug && BLOG_SEO_OVERRIDES[slug]?.description) {
    return BLOG_SEO_OVERRIDES[slug].description;
  }
  return (
    blog?.seo_description ||
    blog?.short_description ||
    "Read this real estate editorial on Astittva Marketing."
  );
}

module.exports = {
  BLOG_SEO_OVERRIDES,
  BLOG_TITLE_OVERRIDES,
  compressSeoTitleWithoutEllipsis: blogSeoMod?.compressSeoTitleWithoutEllipsis || fallbackCompressTitle,
  formatBlogSeoTitle,
  formatBlogSeoDescription,
};
