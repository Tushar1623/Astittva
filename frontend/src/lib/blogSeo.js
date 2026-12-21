/**
 * Shared Blog & Meta Title Formatting Helpers (Zero Ellipsis Truncation).
 * Pure JS module (zero external imports) consumed by BlogDetailPage.jsx, Seo.jsx,
 * prerender_routes.js, and backend/node/lib/blogSeo.js.
 */

const TRAILING_DANGLERS = new Set([
  "in",
  "for",
  "to",
  "of",
  "and",
  "or",
  "with",
  "on",
  "at",
  "by",
  "from",
  "a",
  "an",
  "the",
  "is",
  "are",
  "how",
  "what",
  "why",
  "which",
  "who",
  "where",
  "when",
  "your",
  "their",
  "its",
  "before",
  "after",
  "near",
  "around",
  "vs",
  "about",
]);

function stripEllipsisAndSpaces(val) {
  return String(val || "")
    .replace(/\.\.\.|…/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripTrailingDanglingWords(text) {
  const words = String(text || "")
    .split(/\s+/)
    .filter(Boolean);
  while (words.length > 2) {
    const rawLast = words[words.length - 1];
    const cleanLast = rawLast.replace(/[:,\-–—?!.;]+$/g, "").trim();
    if (!cleanLast) {
      words.pop();
      continue;
    }
    if (TRAILING_DANGLERS.has(cleanLast.toLowerCase())) {
      words.pop();
      continue;
    }
    if (cleanLast !== rawLast) {
      words[words.length - 1] = cleanLast;
    }
    break;
  }
  return words.join(" ").replace(/[:,\-–—;\s]+$/g, "").trim();
}

/**
 * Compress any overly long title cleanly without ever inserting "...".
 * Used both as the fallback for un-overridden blogs and as the non-blog clampTitle guard.
 */
export function compressSeoTitleWithoutEllipsis(rawTitle, brandSuffix = " | Astittva") {
  let clean = stripEllipsisAndSpaces(rawTitle);
  clean = clean.replace(/\s*\|\s*Astittva.*$/i, "").trim();
  if (!clean) return `Real Estate Journal${brandSuffix}`;

  const withBrand = `${clean}${brandSuffix}`;
  if (withBrand.length <= 60) {
    return withBrand;
  }

  if (clean.length <= 64) {
    return clean;
  }

  // Prefer keeping the complete primary clause before ":", " - ", " – ", or "?"
  const clauseSeparators = [": ", " - ", " – ", " — ", "? "];
  for (const sep of clauseSeparators) {
    const idx = clean.indexOf(sep);
    if (idx > 12) {
      const suffixChar = sep === "? " ? "?" : "";
      const primary = clean.slice(0, idx).replace(/[:,\-–—\s]+$/g, "").trim() + suffixChar;
      if (primary.length >= 18 && primary.length <= 62) {
        if (`${primary}${brandSuffix}`.length <= 60) {
          return `${primary}${brandSuffix}`;
        }
        return primary;
      }
    }
  }

  // Trim cleanly at a whole-word boundary <= 62 chars and drop trailing prepositions/punctuation
  const words = clean.split(/\s+/).filter(Boolean);
  const kept = [];
  for (const w of words) {
    const candidate = kept.length ? `${kept.join(" ")} ${w}` : w;
    if (candidate.length <= 62) {
      kept.push(w);
    } else {
      break;
    }
  }

  const trimmed = stripTrailingDanglingWords(kept.join(" "));
  if (trimmed) return trimmed;
  return clean.slice(0, 62).trim();
}

/**
 * Build a complete, non-truncated blog <title> (and og:title / twitter:title) tag:
 *  1) Priority / SEO override map (`seoOverrides[slug]?.title`)
 *  2) Curated blog title map (`titleOverrides[slug]`)
 *  3) Dynamic clean formatting without `...`
 */
export function formatBlogSeoTitle(blog = {}, seoOverrides = {}, titleOverrides = {}) {
  const slug = String(blog?.slug || "").trim();
  if (slug && seoOverrides && seoOverrides[slug]?.title) {
    return seoOverrides[slug].title;
  }
  if (slug && titleOverrides && titleOverrides[slug]) {
    return titleOverrides[slug];
  }

  const rawTitle = stripEllipsisAndSpaces(blog?.seo_title || blog?.title || "Real Estate Journal");
  return compressSeoTitleWithoutEllipsis(rawTitle, " | Astittva");
}
