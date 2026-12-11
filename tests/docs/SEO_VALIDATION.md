# SEO & Structured Data Validation Report

**Date:** 10 December 2026  
**Single Source of Truth:** `frontend/src/lib/seoConfig.js` rendered via `frontend/src/components/Seo.jsx` and statically injected at build time by `frontend/scripts/prerender_routes.js`

---

## 1. Consolidation Summary

1. **Removed duplicate static JSON-LD** from `frontend/public/index.html` (`0` `<script type="application/ld+json">` tags remain in `index.html`, enforced by `scripts/check_parity.js`).
2. **Removed duplicate layout JSON-LD** (`GLOBAL_JSON_LD`) from `frontend/src/layouts/PublicLayout.jsx` (which previously emitted conflicting `RealEstateAgent` / `LocalBusiness` blocks without WBRERA credentials).
3. **Homepage (`frontend/src/pages/HomePage.jsx`)** renders `getOrganizationSchema()`, `getWebSiteSchema()`, and `buildFaqSchema(HOMEPAGE_FAQS)` via `<Seo />`, retaining the WBRERA identifier (`WBRERA/A/NOR/2026/001132`) and `hasCredential`.
4. **Blog & Location Pages (`BlogDetailPage.jsx`, `BlogsListPage.jsx`, `LocationDetailPage.jsx`)** render `BreadcrumbList` via `buildBreadcrumbSchema()` alongside `BlogPosting` (with absolute `image`, `author.url`, and `publisher.logo`) and `FAQPage` / `Place`.

---

## 2. Rendered DOM & Structural Validation Results

Inspected live rendered DOM in headless Chrome (`http://localhost:3000`) and validated all required/recommended Schema.org properties:

### 2.1 Homepage (`/`)
- **Schemas Detected (3):** `RealEstateAgent`, `WebSite`, `FAQPage` (0 duplicate `RealEstateAgent` blocks, 0 syntax/field errors)
- **WBRERA Verification:** `identifier: "WBRERA/A/NOR/2026/001132"` and `hasCredential` (`EducationalOccupationalCredential` recognized by `West Bengal Real Estate Regulatory Authority`) present.
- **FAQPage Items:** `5` valid `Question` / `Answer` pairs matching `HOMEPAGE_FAQS`.

```json
[
  {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    "@id": "https://astittva.in/#organization",
    "name": "Astittva Marketing",
    "legalName": "Astittva Marketing Private Limited",
    "url": "https://astittva.in",
    "logo": "https://astittva.in/images/brand-logo.png",
    "image": "https://astittva.in/og-image.png",
    "identifier": "WBRERA/A/NOR/2026/001132",
    "hasCredential": {
      "@type": "EducationalOccupationalCredential",
      "credentialCategory": "Real Estate Agent Registration",
      "name": "WBRERA Real Estate Agent Registration Certificate",
      "recognizedBy": {
        "@type": "GovernmentOrganization",
        "name": "West Bengal Real Estate Regulatory Authority",
        "url": "https://rera.wb.gov.in"
      },
      "validIn": {
        "@type": "AdministrativeArea",
        "name": "West Bengal"
      }
    },
    "telephone": "+91 92303 74700",
    "email": "admin@astittva.in",
    "priceRange": "₹₹₹₹",
    "currenciesAccepted": "INR",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "PS IXL Building, 5th Floor, Room 511, Biswa Bangla Sarani, Atghara",
      "addressLocality": "New Town, Kolkata",
      "addressRegion": "West Bengal",
      "postalCode": "700136",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 22.6214,
      "longitude": 88.4552
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "10:00",
        "closes": "19:00"
      }
    ],
    "sameAs": [
      "https://www.instagram.com/astittvamarketing",
      "https://www.facebook.com/people/Astittva-Marketing/61589787526878/",
      "https://www.linkedin.com/company/astittva-marketing/"
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://astittva.in/#website",
    "url": "https://astittva.in",
    "name": "Astittva Marketing",
    "description": "Luxury Real Estate Advisory & Property Consultants in Kolkata",
    "publisher": { "@id": "https://astittva.in/#organization" },
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": "https://astittva.in/properties?location={search_term_string}"
      },
      "query-input": "required name=search_term_string"
    },
    "inLanguage": "en-IN"
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What makes Astittva Marketing a leading real estate company in Kolkata?"
      },
      {
        "@type": "Question",
        "name": "How does Astittva verify property legal title and WBRERA compliance?"
      },
      {
        "@type": "Question",
        "name": "What are the prevailing stamp duty and property registration rates in West Bengal?"
      },
      {
        "@type": "Question",
        "name": "Which Kolkata micro-markets offer the best capital appreciation and rental yield?"
      },
      {
        "@type": "Question",
        "name": "Does Astittva Marketing handle secondary market resale properties in Kolkata?"
      }
    ]
  }
]
```

### 2.2 Blog Post (`/blogs/plots-in-kolkata-aramya-greens-hatisala`)
- **Schemas Detected (2):** `BlogPosting`, `BreadcrumbList` (0 syntax/field errors)
- **BreadcrumbList Items (3):** `Home` (`https://astittva.in/`) &rarr; `Blog` (`https://astittva.in/blogs`) &rarr; `Plots in Kolkata: A Growing Opportunity in the Real Estate Market` (`https://astittva.in/blogs/plots-in-kolkata-aramya-greens-hatisala`)

```json
[
  {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": "Plots in Kolkata: A Growing Opportunity in the Real Estate Market",
    "description": "Explore plots in Kolkata, including residential land in New Town, Rajarhat, Joka and Madhyamgram, and discover emerging real estate opportunities.",
    "image": "https://astittva.in/images/luxe/property_heritage_estate.webp",
    "datePublished": "2026-08-08",
    "dateModified": "2026-12-09T10:26:12.038Z",
    "author": {
      "@type": "Organization",
      "name": "Astittva Editorial",
      "url": "https://astittva.in/about"
    },
    "publisher": {
      "@type": "Organization",
      "name": "Astittva Marketing",
      "url": "https://astittva.in",
      "logo": {
        "@type": "ImageObject",
        "url": "https://astittva.in/images/brand-logo.png"
      }
    },
    "mainEntityOfPage": "https://astittva.in/blogs/plots-in-kolkata-aramya-greens-hatisala"
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://astittva.in/" },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://astittva.in/blogs" },
      {
        "@type": "ListItem",
        "position": 3,
        "name": "Plots in Kolkata: A Growing Opportunity in the Real Estate Market",
        "item": "https://astittva.in/blogs/plots-in-kolkata-aramya-greens-hatisala"
      }
    ]
  }
]
```

### 2.3 Location Page (`/locations/em-bypass`)
- **Schemas Detected (3):** `BreadcrumbList` (3 items: `Home` &rarr; `Locations` &rarr; `EM Bypass`), `FAQPage` (5 items), `Place`.

### 2.4 Static Built HTML JSON-LD Verification (`frontend/build/`)
After updating `frontend/scripts/prerender_routes.js` to inject `<script type="application/ld+json">` into compiled HTML snapshots and adding the homepage `RealEstateAgent` enforcement check in `frontend/scripts/seo_check.js`, all `137` built HTML files and `141` sitemap URLs passed:

| Built HTML File | Parsed JSON-LD `@type` Blocks | Status |
| :--- | :--- | :--- |
| `frontend/build/index.html` | `RealEstateAgent` (includes `identifier: "WBRERA/A/NOR/2026/001132"`), `WebSite`, `FAQPage` | Pass |
| `frontend/build/blogs/plots-in-kolkata-aramya-greens-hatisala/index.html` | `BlogPosting`, `BreadcrumbList` | Pass |
| `frontend/build/locations/em-bypass/index.html` | `BreadcrumbList`, `FAQPage`, `Place` | Pass |
| `frontend/build/calculators/stamp-duty-registration/index.html` | `WebApplication`, `BreadcrumbList` | Pass |
| `frontend/build/new-town-real-estate-agent/index.html` | `RealEstateAgent`, `BreadcrumbList`, `FAQPage` | Pass |
| `frontend/build/rajarhat-property-consultant/index.html` | `RealEstateAgent`, `BreadcrumbList`, `FAQPage` | Pass |
| `frontend/build/salt-lake-real-estate-agent/index.html` | `RealEstateAgent`, `BreadcrumbList`, `FAQPage` | Pass |

---

## 3. Google Rich Results Test Status (External Tool Gate)

- **Observation:** When probing `https://search.google.com/test/rich-results`, Google served an anti-bot reCAPTCHA gate (`iframe[src*="recaptcha"]`), and the local Chrome DevTools MCP bridge was not attached (`DevToolsActivePort` unavailable). Automated submission was stopped at the reCAPTCHA gate.
- **How to run the interactive UI check after deploying `frontend/build`:**
  1. Open `https://search.google.com/test/rich-results` in an interactive browser.
  2. Test `https://astittva.in/` (or paste the rendered HTML via the **CODE** tab) &rarr; verify **Local business / RealEstateAgent**, **Sitelinks searchbox (WebSite)**, and **FAQ** pass with 0 errors.
  3. Test `https://astittva.in/blogs/plots-in-kolkata-aramya-greens-hatisala` &rarr; verify **Articles (BlogPosting)** and **Breadcrumbs (BreadcrumbList)** pass with 0 errors.
