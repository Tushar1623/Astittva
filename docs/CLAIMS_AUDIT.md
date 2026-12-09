# Property Rate, Yield, Appreciation & Stamp Duty Claims Audit

**Last Checked Date:** 2026-12-09  
**Scope:** `frontend/src/data/`, `frontend/src/pages/`, `frontend/src/data/seedBlogs.json`, and live MongoDB `blogs` collection via `/api/blogs` (`web/` was removed as a duplicate directory during P4).

> [!IMPORTANT]
> **Pending Gate Before Calculator Logic Change / Release:**  
> Stamp duty & registration calculator formulas in `frontend/src/data/calculatorsData.js` (lines 424–476 and default `stampDutyPercent: 6.5` on line 349) have **not** been modified yet per P10 instructions. Written confirmation from a **registered tax or legal professional** is required before updating or releasing the calculator formula.

---

## 1. West Bengal Stamp Duty & Registration Rate Check (`wbregistration.gov.in`)

Checked against published schedules under **Schedule IA, Article 23 (Conveyance)** of the Indian Stamp Act, 1899 (as amended for West Bengal, including the **West Bengal Finance Act, 2018** which raised the upper-slab threshold from ₹40 Lakh to ₹1 Crore effective February 1, 2018) and the Directorate of Registration and Stamp Revenue portal (`https://wbregistration.gov.in`):

| Jurisdiction | Property Market / Consideration Value | Stamp Duty Rate | Registration Fee | Total Statutory Charge | Status vs. Previous Site Copy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Urban** (Municipal Corporation, Municipality, Notified Area) | Up to ₹1 Crore | **6%** | **1%** | **7%** | Matches `calculatorsData.js` urban option (`6%`), but `HomePage.jsx:152` cited an outdated `₹40 Lakhs` cutoff and `ResalePage.jsx:613` / `locationsData.js:82` misstated `5%`. |
| **Urban** (Municipal Corporation, Municipality, Notified Area) | Above ₹1 Crore | **7%** | **1%** | **8%** | **Missing in `calculatorsData.js` (`registration-cost`)**, which applies flat `6%` even when `agreementValue` slider exceeds ₹1 Crore (up to ₹8 Crore). |
| **Rural / Other** (Gram Panchayat / Non-Municipal Areas) | Up to ₹1 Crore | **5%** | **1%** | **6%** | Confirmed: **5%** stamp duty is indeed the statutory Gram Panchayat rate (up to ₹1 Crore), + 1% registration fee. |
| **Rural / Other** (Gram Panchayat / Non-Municipal Areas) | Above ₹1 Crore | **6%** | **1%** | **7%** | **Missing in `calculatorsData.js`**, which applies flat `5%` for all `rural` amounts up to ₹8 Crore. |

- **Valuation Basis:** Calculated on the **higher** of the registered agreement/consideration value or the government-assessed market value (circle rate on `wbregistration.gov.in` e-Assessment).
- **Rebates:** Temporary COVID-era rebates (2% duty reduction / 10% market value reduction) expired in mid-2024; standard Schedule IA rates apply.
- **Professional Sign-Off Needed:** Before updating `frontend/src/data/calculatorsData.js` lines 349, 443–444, and 457–465 (and `CalculatorDetailPage.jsx:544`), obtain written confirmation from a tax/legal professional covering:
  1. The ₹1 Crore threshold step-up (+1%: 6% → 7% urban, 5% → 6% panchayat).
  2. Distinction between Notified / Planning Authority areas (e.g., NKDA / New Town, Rajarhat Panchayat vs Municipal pockets) on `wbregistration.gov.in`.
  3. Whether statutory minimums or rounding rules apply to registration fees.

---

## 2. Numeric Claims Audit Table (`frontend/src/data`, `frontend/src/pages`, `seedBlogs.json`)

### A. Static Frontend Files (`frontend/src/pages` & `frontend/src/data`)

| File | Original Line | Claim Found | Source / Verification & Resolution | Last Checked Date |
| :--- | :--- | :--- | :--- | :--- |
| `frontend/src/pages/HomePage.jsx` | 54 | `LOCATIONS[0].starting`: `"₹55 L"` (New Town & Rajarhat) | Matches `frontend/src/data/seedProperties.json` (`DTC Downtown`, Rajarhat: `"₹ 55 Lacs Onwards"`; `PRABHA AIKYAM`: `"₹ 51 Lacs Onwards"`). Kept as catalog benchmark. | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 63 | `LOCATIONS[1].starting`: `"₹1.87 Cr"` (EM Bypass) | Matches `frontend/src/data/seedProperties.json` (`Ambuja Utpalaa`, Off EM Bypass Near Ruby: `"₹ 1.87 Crores Onwards"`). Kept as catalog benchmark. | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 72 | `LOCATIONS[2].starting`: `"₹2.25 Cr"` (New Alipore) | Internal catalog lacks a New Alipore listing at ₹2.25 Cr (South Kolkata/Ruby featured projects are ₹1.87 Cr–₹3.75 Cr in `seedProperties.json`). Flagged in audit as unverified locality starting claim. | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 152 | `"standard stamp duty is 6% for properties valued above ₹40 Lakhs in municipal corporation areas. In panchayat and non-corporation areas... 5%. A mandatory 1% statutory registration fee"` | **Outdated threshold:** ₹40 Lakhs was replaced by ₹1 Crore (WB Finance Act, 2018). **Updated** copy to reflect Schedule IA Article 23 rates (6% up to ₹1 Cr / 7% above ₹1 Cr in municipal/urban areas; 5% up to ₹1 Cr / 6% above ₹1 Cr in gram panchayat areas; +1% registration; confirm at `wbregistration.gov.in`). | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 156 | `"New Town Action Areas and Rajarhat deliver attractive rental yields averaging 4.5% to 6.2% annually."` | **Unsourced yield claim.** **Replaced** with `"Rental yields and capital appreciation in New Town Action Areas and Rajarhat vary by project; ask us for current data."` | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 165 | `KOLKATA_FACTS`: `"12–18%"` (`Annual Appreciation`) | **Unsourced appreciation claim.** **Replaced** with `{ stat: "Varies", label: "Appreciation — varies by project; ask us for current data" }`. | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 166 | `KOLKATA_FACTS`: `"₹40K Cr"` (`Infrastructure Investment`) | **Unsourced rupee figure.** **Replaced** with `{ stat: "Active", label: "Metro & Transit Expansion" }`. | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 167 | `KOLKATA_FACTS`: `"150+"` (`Global Companies`) | Unverified count; **replaced** with `{ stat: "IT Hub", label: "Sector V & New Town Tech Corridor" }`. | 2026-12-09 |
| `frontend/src/pages/HomePage.jsx` | 168 | `KOLKATA_FACTS`: `"3rd"` (`Largest Metro Region`) | Verified against **2011 Census of India** Urban Agglomeration population ranking (Mumbai 1st, Delhi 2nd, Kolkata 3rd). Updated label to include `(2011 Census)`. | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 17 | EM Bypass `startingPrice: "₹1.87 Cr Onwards"` | Matches `seedProperties.json` (`Ambuja Utpalaa`). Kept. | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 18, 24, 70 | EM Bypass `avgSqftRate`: `"₹8,500 – ₹16,500 / sq.ft"`, `"₹1.8 Cr to ₹4.5 Cr"` | **Unsourced per-sq.ft averages.** **Replaced** with `"Varies by project (ask us for current data)"` / `"listed developments on Astittva start from ₹1.87 Crore onwards"`. | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 19, 25, 60 | EM Bypass rental yields `"3.8% – 5.2% Annually"`, `"up to 5.2%"` | **Unsourced yield claim.** **Replaced** with `"Varies by project; ask us for current data"`. | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 20, 59, 74 | EM Bypass appreciation `"11.4% YoY"`, `"10–14%"`, `"8–12% capital appreciation"` | **Unsourced appreciation claims.** **Replaced** with `"Varies by project; ask us for current data"`. | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 82 | `"stamp duty is generally 6% (or 5% for properties under ₹1 Cr in municipal areas) plus 1% registration fees."` | **Incorrect municipal rate claim** (confused 5% panchayat rate with municipal < ₹1 Cr). **Updated** to accurate West Bengal rates (`6% up to ₹1 Cr / 7% above ₹1 Cr` urban; `5% / 6%` panchayat; `+1%` registration; confirm at `wbregistration.gov.in`). | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 109–112, 116, 166 | New Alipore `"₹2.25 Cr Onwards"`, `"₹9,200 – ₹18,000 / sq.ft"`, `"3.2% – 4.2%"`, `"9.8% YoY"` | **Unsourced figures.** **Replaced** with `"Varies by project; ask us for current data"` / `"Ask for current quotes"`. | 2026-12-09 |
| `frontend/src/data/locationsData.js` | 201–204, 208–209, 243–244, 269 | New Town & Rajarhat `"₹55 L – ₹4.8 Cr"`, `"₹4,800 – ₹11,200 / sq.ft"`, `"4.2% – 6.1%"`, `"14.2% YoY"`, `"12–16%"`, `"₹4,500 to ₹6,500"` / `"₹35L to ₹70L"` | Unsourced yield/appreciation/sqft ranges **replaced** with `"Varies by project; ask us for current data"`; catalog starting range updated to verified `seedProperties.json` range (`₹51 L – ₹4.8 Cr`, `PRABHA AIKYAM` to `ONE 10`). | 2026-12-09 |
| `frontend/src/pages/MarketIntelligencePage.jsx` | 32–35 | `OPPORTUNITIES`: `"14-18% CAGR"`, `"12-15% CAGR + yield"`, `"8-12% CAGR + tax-free"`, `"7-9% yield + growth"` | **Unsourced return/yield figures.** **Replaced** all 4 with `"Varies by project; ask us for current data"`. | 2026-12-09 |
| `frontend/src/pages/MarketIntelligencePage.jsx` | 530, 532 | `"seeing 14-16% YoY appreciation"`, `"crossing ₹15K psf"` | **Unsourced appreciation/rate claims.** **Replaced** with qualitative wording + `"varies by project — ask us for current data"`. | 2026-12-09 |
| `frontend/src/data/evergreenNews.js` | 8 | `"absorption tracking 14-18% YoY"` | Generic fallback link (`https://www.moneycontrol.com/real-estate/`) without dated article source. **Removed** unsourced `14-18% YoY` claim and noted `"varies by project; ask us for current data"`. | 2026-12-09 |
| `frontend/src/pages/ResalePage.jsx` | 613 | `"currently 5% for properties valued up to ₹1 Crore in municipal areas, and 6% above ₹1 Crore"` | **Incorrect municipal rate** (expired temporary rebate / rural rate confusion). **Updated** to `6% up to ₹1 Crore and 7% above ₹1 Crore` (urban/municipal) and `5% / 6%` (gram panchayat) + 1% registration; confirm at `wbregistration.gov.in`. | 2026-12-09 |
| `frontend/src/data/calculatorsData.js` | 44–45, 121–123, 221–226, 264, 283, 293, 347–350, 393 | Default/preset inputs (`8.5%` EMI rate, `6.5%` appreciation, `9%` MF opportunity return, `6.5%` stamp duty default, etc.) | User-editable calculator inputs/illustrative defaults (**formula untouched per P10 freeze**). Footer disclaimer added on calculator pages. | 2026-12-09 |
| `frontend/src/data/calculatorsData.js` | 424–425, 443–444, 460–461 | Stamp duty calculator: `urban` = `6%`, `rural` = `5%`, `registrationRate = 0.01` | **Formula & labels intentionally NOT modified pending written tax/legal confirmation (P10 step 3).** Missing >₹1 Crore step-up (+1%) flagged above. | 2026-12-09 |
| `frontend/src/data/calculatorsData.js` | 684, 704, 718, 919–921, 967–1017 | Appreciation preset `7.5%`, construction estimates `₹1,750 / ₹2,350 / ₹3,200 psf`, brokerage `1%/2%` + `18% GST` | User-editable calculator presets & statutory GST rate (18% CGST+SGST on brokerage services). Formula untouched; footer disclaimer added. | 2026-12-09 |
| `frontend/src/pages/PropertyDetailPage.jsx`, `PropertiesPage.jsx`, `ResalePage.jsx` | Various | Filter buckets (`Under ₹1 Cr`–`₹10 Cr+`, `Under ₹60 Lakh`–`₹3 Cr+`) and live DB `property.price_label` | UI filter brackets & property-level developer price labels from MongoDB/`seedProperties.json`. | 2026-12-09 |
| `frontend/src/pages/careers/JobsListPage.jsx`, `JobDetailPage.jsx` | 301, 258, 401 | Dynamic `job.salaryRange.min / 100000` formatting | Internal job posting salary ranges from recruitment DB (not property market claims). | 2026-12-09 |

---

### B. `frontend/src/data/seedBlogs.json` & Live MongoDB `blogs` (`/api/blogs`)

Note: `frontend/src/data/seedBlogs.json` contains **40 blog metadata records** (no HTML `body`), whereas the live MongoDB `blogs` collection served by `backend/node/server.js` (`/api/blogs`) holds **59 published articles** with full HTML `body`.

| Source / Slug | Summary of Claims Observed | Source / Audit Status | Last Checked Date |
| :--- | :--- | :--- | :--- |
| `frontend/src/data/seedBlogs.json` (Index 1: `rbi-repo-rate-hike-2026-what-it-means-for-kolkata-home-buyers`) | `"The RBI raised the repo rate to 5.50% on 7 October 2026."` | Also cited in `body`; verify against official RBI MPC press release (`rbi.org.in`) URL if kept live. | 2026-12-09 |
| `frontend/src/data/seedBlogs.json` (Indices 2, 5, 6, 28, 31, 32, 34) | Titles / `short_description` budget brackets (`₹50 to ₹70 Lakh`, `₹30 Lakh to ₹80 Lakh`) and topic descriptions mentioning yields/stamp duty | Non-numeric summary copy in `seedBlogs.json`; specifics live in MongoDB `body`. | 2026-12-09 |
| Live DB: `stamp-duty-registration-charges-west-bengal`, `stamp-duty-and-registration-charges-in-kolkata-2026-rates-examples-and-how-to-pay`, `stamp-duty-registration-cost-west-bengal-60-lakh-flat`, `how-to-calculate-stamp-duty-and-registration-for-land-in-rajarhat-and-newtown-2026`, `home-loan-emi-vs-rent-in-kolkata` | States `6% up to ₹1 crore` and `7% above ₹1 crore` (municipal/corporation), `5% up to ₹1 crore` and `6% above ₹1 crore` (panchayat/rural), and `1%` registration fee. | Matches `wbregistration.gov.in` / Indian Stamp Act Schedule IA Article 23 structure. Footer disclaimer now appears on `/blogs` and `/blogs/:slug`. | 2026-12-09 |
| Live DB: `kolkata-property-market-2026-latest-numbers`, `kolkata-housing-market-2026-sales-up-4-to-13-022-units-what-it-means-for-buyers`, `kolkata-real-estate-2026-year-in-review-policy-sales-2027-outlook`, `rise-of-4-crore-plus-homes-in-kolkata-buyers-locations` | Cites JLL Q2/Q3 2026 (`13.1%` / `>11%` capital growth, `₹5,952 psf`), Knight Frank India (`13,022` units, `₹5,961 psf`), CRE Matrix (`₹3,155 Cr` 9M 2026). | Names industry reports (JLL, Knight Frank, CRE Matrix, NKlusive, Magicbricks), though lacks direct outbound URLs + exact publication dates in prose. | 2026-12-09 |
| Live DB: `is-new-town-kolkata-a-good-place-to-invest-in-property-2026-price-roi-guide` (`6a894731eb6c4794fee27024`) | Claims `"typical gross rental yield is approximately 2.5–3.5%"`, `"approximately 11.5% year-on-year growth"`, `"exceeded 40%"`, `"nearly 18% year-on-year"` referencing generic `"Available market data"`. | **Unsourced yield/appreciation percentages (no named source URL + date).** Flagged for editorial update/replacement in MongoDB `blogs` with `"varies by project; ask us for current data"` or cited link + date. | 2026-12-09 |
| Live DB: `new-town-vs-rajarhat-where-should-you-invest-in-2026` (`6a8a9dd5eb6c4794fee27026`), `first-time-home-buyer-s-guide-to-new-town-kolkata-prices-budget-checklist-2026`, `10-common-mistakes-to-avoid-when-buying-property-in-kolkata` | States `"3.5–4.5% in New Town and around 4–5% in Rajarhat"` referencing generic `"Current market research"`, and contains raw `:contentReference[oaicite:...]` citation tokens. | **Unsourced generic yield figures + raw citation tokens in live MongoDB `body`.** Flagged for cleanup in MongoDB `blogs`. | 2026-12-09 |

---

## 3. Footer Disclaimers Added

Added `"Estimates for guidance only. Confirm with a registered professional."` to:
- `frontend/src/pages/calculators/CalculatorsLandingPage.jsx`
- `frontend/src/pages/calculators/CalculatorDetailPage.jsx`
- `frontend/src/pages/BlogsListPage.jsx`
- `frontend/src/pages/BlogDetailPage.jsx`

