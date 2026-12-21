/**
 * Blog Mid-Article Contextual Lead Box Rules + Safe HTML Midpoint Splitter.
 * Zero side effects on FAQ extraction or structured schemas.
 */

const CHINAR_METRO_PATTERN =
  /\b(?:chinar-park|chinar\s+park|metro|connectivity)\b|rajarhat[- ]new[- ]town|rajarhat\s+&\s+new\s+town/i;

const WBRERA_DOCS_PATTERN =
  /\b(?:wbrera|rera|documents?|checklists?|title|ec|legal|scam|registration|khatian)\b/i;

export function resolveBlogMidCtaConfig(blog = {}) {
  const slug = String(blog.slug || "");
  const title = String(blog.title || "");
  const haystack = `${slug} ${title}`;

  if (CHINAR_METRO_PATTERN.test(haystack)) {
    return {
      rule: "chinar_park_metro",
      badge: "Chinar Park & Metro Corridor Shortlist",
      headline: "Want a 2 or 3 BHK Flat Within 10 Mins of Chinar Park Metro?",
      copy: "Get Our Handpicked List (₹55L – ₹1.5 Cr) on WhatsApp — WBRERA checked, 0% buyer brokerage.",
      buttonLabel: "Get Handpicked List on WhatsApp →",
      formCtaLabel: "Get Handpicked List (WhatsApp)",
      whatsappText:
        "Hi Astittva, please send your handpicked 2/3 BHK flat list (₹55L–₹1.5Cr) within 10 mins of Chinar Park Metro.",
      ctaSource: "blog_mid_chinar_park_metro",
      area: "Chinar Park & New Town",
    };
  }

  if (WBRERA_DOCS_PATTERN.test(haystack)) {
    return {
      rule: "wbrera_legal_checklist",
      badge: "Free WBRERA & 30-Year EC Check",
      headline: "Shortlisted a Flat in Kolkata?",
      copy: "Send Us the Project Name on WhatsApp for a FREE WBRERA & 30-Year Title Red-Flag Check.",
      buttonLabel: "Check My Project Free on WhatsApp →",
      formCtaLabel: "Request Free WBRERA & EC Check",
      whatsappText:
        "Hi Astittva, I've shortlisted a flat in Kolkata and want a FREE WBRERA & 30-Year Title Red-Flag Check. Project name: ",
      ctaSource: "blog_mid_wbrera_legal_check",
      area: "Kolkata",
    };
  }

  const area =
    ["New Town", "Rajarhat", "Salt Lake", "EM Bypass", "New Alipore", "Kolkata"].find((loc) =>
      `${title} ${blog.short_description || ""}`.toLowerCase().includes(loc.toLowerCase())
    ) || "Kolkata";

  return {
    rule: "kolkata_general",
    badge: `${area} Verified Projects`,
    headline: `Comparing Flats in ${area}? Get Direct Builder Price Sheets & Floor Plans on WhatsApp`,
    copy: `Compare WBRERA-verified developments across ${area} with itemized cost sheets and 0% buyer brokerage.`,
    buttonLabel: "Get Price Sheets on WhatsApp →",
    formCtaLabel: "Get Direct Price Sheet",
    whatsappText: `Hi Astittva, I was reading "${title || "your guide"}" and would like direct builder price sheets & floor plans in ${area}.`,
    ctaSource: "blog_mid_general",
    area,
  };
}

function isFaqOrSpecialBoundary(el) {
  if (!el || el.nodeType !== 1) return false;
  const tag = el.tagName;
  const cls = (el.getAttribute("class") || "").toLowerCase();
  const txt = (el.textContent || "").toLowerCase();
  if (cls.includes("faq")) return true;
  if (/^H[234]$/.test(tag) && /(frequently\s+asked\s+questions|\bfaqs?\b)/i.test(txt)) {
    return true;
  }
  return false;
}

/**
 * Safely splits sanitized blog HTML halfway through top-level block sections
 * (never inside a table, list, or FAQ block) so a contextual lead CTA sits inline.
 */
export function splitSanitizedBlogHtml(sanitizedHtml) {
  if (!sanitizedHtml || typeof sanitizedHtml !== "string") {
    return { firstHalfHtml: "", secondHalfHtml: "" };
  }
  if (typeof DOMParser === "undefined") {
    return { firstHalfHtml: sanitizedHtml, secondHalfHtml: "" };
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(sanitizedHtml, "text/html");
    let container = doc.body;

    // Descend cleanly if sanitized HTML is wrapped inside a single container element
    for (let depth = 0; depth < 3; depth++) {
      const elementChildren = Array.from(container.children);
      if (
        elementChildren.length === 1 &&
        elementChildren[0].tagName === "DIV" &&
        elementChildren[0].children.length >= 2
      ) {
        container = elementChildren[0];
      } else {
        break;
      }
    }

    const children = Array.from(container.children);
    if (children.length < 4) {
      return { firstHalfHtml: sanitizedHtml, secondHalfHtml: "" };
    }

    // Never split into or past an FAQ heading / block
    let maxEligibleIndex = children.length - 1;
    const faqIdx = children.findIndex((el) => isFaqOrSpecialBoundary(el));
    if (faqIdx > 0) {
      maxEligibleIndex = Math.max(1, faqIdx);
    }

    // Locate H2 indices strictly before any FAQ block and past the very first intro element
    const h2Indices = [];
    for (let i = 1; i < maxEligibleIndex; i++) {
      if (children[i].tagName === "H2") {
        h2Indices.push(i);
      }
    }

    const targetIdx = Math.max(2, Math.floor(maxEligibleIndex * 0.48));
    let splitBeforeIdx = -1;

    if (h2Indices.length >= 2) {
      // Choose the H2 closest to the 45-55% midpoint
      splitBeforeIdx = h2Indices.reduce((best, curr) =>
        Math.abs(curr - targetIdx) < Math.abs(best - targetIdx) ? curr : best
      );
    } else {
      // Fallback: pick a safe paragraph boundary near targetIdx (never immediately inside tables/lists)
      const safeStart = Math.max(2, Math.floor(maxEligibleIndex * 0.4));
      for (let i = safeStart; i < maxEligibleIndex; i++) {
        const tag = children[i].tagName;
        if (tag !== "TABLE" && tag !== "UL" && tag !== "OL" && !isFaqOrSpecialBoundary(children[i])) {
          splitBeforeIdx = i;
          break;
        }
      }
    }

    if (splitBeforeIdx <= 0 || splitBeforeIdx >= children.length) {
      return { firstHalfHtml: sanitizedHtml, secondHalfHtml: "" };
    }

    const firstHalfHtml = children
      .slice(0, splitBeforeIdx)
      .map((el) => el.outerHTML)
      .join("\n");
    const secondHalfHtml = children
      .slice(splitBeforeIdx)
      .map((el) => el.outerHTML)
      .join("\n");

    return { firstHalfHtml, secondHalfHtml };
  } catch {
    return { firstHalfHtml: sanitizedHtml, secondHalfHtml: "" };
  }
}
