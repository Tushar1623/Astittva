# Archived One-Off Scripts (`scripts/archive/`)

These scripts were one-off migrations, batch UI/SEO source rewriters, or one-time visual/CDP verification helpers that have already been executed. They are preserved here for historical auditability only and should not be re-run blindly.

| Script | When Run | Original Purpose |
|---|---|---|
| `backfill_property_slugs.js` | 2026-12-09 | Backfilled human-readable SEO `slug` fields for all 48 existing `properties` in MongoDB and synced `frontend/src/data/seedProperties.json`. |
| `capture_rera_verification.js` | 2026-11-26 | Captured headless Chrome screenshots verifying WBRERA registration display. |
| `find_all_rera_patterns.js` | 2026-11-26 | Scanned source files for WBRERA registration pattern consistency. |
| `update_prerender_routes_seo.js` | 2026-11-26 | One-off SEO metadata update applied to `frontend/scripts/prerender_routes.js`. |
| `capture_all_admin_themes.js` | 2026-11-09 | Captured dark/light theme screenshots across Admin Console routes into `tmp/`. |
| `capture_design_system_verification.js` | 2026-11-09 | Batch screenshot verification for light/ivory design system rollout. |
| `fix_final_occurrences.js` | 2026-11-09 | One-off string/copy cleanup across `MarketIntelligencePage.jsx` and related pages. |
| `scan_admin.js` | 2026-11-09 | Inspected admin pages during theme standardization. |
| `standardize_admin_all.js` | 2026-11-09 | Standardized layout/header usage across `frontend/src/pages/admin/*.jsx`. |
| `test_bridge_screenshot.js` | 2026-11-09 | Verified `admin_auth_bridge.html` screenshot capture via headless Chrome. |
| `test_cdp_screenshot.js` | 2026-11-09 | Prototype Chrome DevTools Protocol screenshot capture script. |
| `update_blogs.js` | 2026-11-09 | One-off update to `BlogsListPage.jsx` / `BlogDetailPage.jsx`. |
| `update_components.js` | 2026-11-09 | One-off update to `ExpansionRoadmap.jsx` and shared components. |
| `update_home_about.js` | 2026-11-09 | One-off update to `HomePage.jsx` and `AboutPage.jsx`. |
| `update_location_page.js` | 2026-11-09 | One-off update to `LocationDetailPage.jsx`. |
| `update_market_intelligence.js` | 2026-11-09 | One-off update to `MarketIntelligencePage.jsx`. |
| `update_properties_page.js` | 2026-11-09 | One-off update to `PropertiesPage.jsx`. |
| `update_property_detail.js` | 2026-11-09 | One-off update to `PropertyDetailPage.jsx`. |
| `batch_capture.js` | 2026-11-08 | Captured baseline desktop screenshots across public routes. |
| `batch_capture_v2.js` | 2026-11-08 | Captured updated verification screenshots across public & admin routes. |
| `capture_screenshot.js` | 2026-11-08 | Helper module used by `batch_capture*.js` to snapshot URLs with Chrome. |
| `enhance_about.js` | 2026-11-08 | One-off UI/copy enhancement applied to `AboutPage.jsx`. |
| `enhance_admin_dashboard.js` | 2026-11-08 | One-off UI/layout enhancement applied to `AdminDashboardPage.jsx`. |
| `enhance_blogs.js` | 2026-11-08 | One-off UI enhancement applied to blog pages. |
| `enhance_careers.js` | 2026-11-08 | One-off UI enhancement applied to `CareerPage.jsx`. |
| `enhance_homepage.js` | 2026-11-08 | One-off UI enhancement applied to `HomePage.jsx`. |
| `enhance_properties_page.js` | 2026-11-08 | One-off UI enhancement applied to `PropertiesPage.jsx`. |
| `enhance_property_detail.js` | 2026-11-08 | One-off UI enhancement applied to `PropertyDetailPage.jsx`. |
| `enhance_resale.js` | 2026-11-08 | One-off UI enhancement applied to `ResalePage.jsx` / `ResaleDetailPage.jsx`. |
| `test_nav.js` | 2026-11-08 | One-off navigation drawer HTML inspection via Chrome. |
| `update_about_and_career_seo.js` | 2026-11-03 | One-off SEO tag update applied to `AboutPage.jsx` and `CareerPage.jsx`. |
| `update_blogs_list_seo.js` | 2026-11-03 | One-off SEO tag update applied to `BlogsListPage.jsx`. |
| `update_calculators_landing_seo.js` | 2026-11-03 | One-off SEO tag update applied to `CalculatorsLandingPage.jsx`. |
| `update_jobs_list_seo.js` | 2026-11-03 | One-off SEO tag update applied to `JobsListPage.jsx`. |
| `update_market_intel_seo.js` | 2026-11-03 | One-off SEO tag update applied to `MarketIntelligencePage.jsx`. |
| `update_properties_page_seo.js` | 2026-11-03 | One-off SEO tag update applied to `PropertiesPage.jsx`. |
| `update_resale_page_seo.js` | 2026-11-03 | One-off SEO tag update applied to `ResalePage.jsx`. |
| `inspect_prerendered.js` | 2026-11-02 | One-off inspection of prerendered HTML files in `frontend/build/`. |
| `update_blog_detail_links.js` | 2026-11-02 | One-off internal linking update in `BlogDetailPage.jsx`. |
| `update_footer_links.js` | 2026-11-02 | One-off internal linking update in `Footer.jsx`. |
| `update_homepage_seo.js` | 2026-11-02 | One-off SEO update in `HomePage.jsx`. |
| `update_prerender_routes.js` | 2026-11-02 | One-off update to `frontend/scripts/prerender_routes.js`. |
| `inspect_blog_card.js` | 2026-10-18 | One-off CDP inspection of blog card rendering. |
| `inspect_live_blog.js` | 2026-10-18 | One-off CDP inspection of live blog detail rendering. |
| `inspect_properties_page.js` | 2026-10-18 | One-off CDP inspection of properties page rendering. |
| `inspect_resale_blog.js` | 2026-10-18 | One-off MongoDB check for a resale vs under-construction blog entry. |
| `test_props_render.js` | 2026-10-18 | One-off headless Chrome render verification for properties page. |
