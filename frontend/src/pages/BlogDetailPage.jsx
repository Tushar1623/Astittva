import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, ArrowLeft, ArrowUpRight } from "lucide-react";
import api from "@/lib/api";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema, buildFaqSchema, BRAND_LOGO_URL, SITE_URL } from "@/lib/seoConfig";
import { sanitizeBlogHtml } from "@/lib/sanitize";
import { extractOrBuildBlogFaqs } from "@/lib/blogFaqs";
import { resolveBlogMidCtaConfig, splitSanitizedBlogHtml } from "@/lib/blogMidCta";
import { resolveBlogImage, pickBlogFallback } from "@/lib/blogImages";
import ShareButton from "@/components/ShareButton";
import SafeImage from "@/components/SafeImage";
import DesktopStickyLeadCard from "@/components/DesktopStickyLeadCard";
import BlogMidArticleCta from "@/components/BlogMidArticleCta";
import { useSetPageLeadContext } from "@/context/ContextualLeadContext";
import seedBlogs from "@/data/seedBlogs.json";
import seedProperties from "@/data/seedProperties.json";
import { BLOG_SEO_OVERRIDES } from "@/data/seoOverrides";
import { BLOG_TITLE_OVERRIDES } from "@/data/blogTitleOverrides";
import { formatBlogSeoTitle } from "@/lib/blogSeo";
import {
  CHINAR_PARK_BLOG_SLUG,
  CHINAR_PARK_CURATED_FLATS,
  WB_REGISTRATION_BLOG_SLUG,
  WB_STAMP_DUTY_SUMMARY_2026,
  WBRERA_PAIR_SLUGS,
} from "@/data/blogEnhancements";
import { formatPropertyPriceDisplay } from "@/lib/propertySeo";

function findInitialBlog(slug) {
  if (!slug) return null;
  try {
    const cached = localStorage.getItem("astitva_cache_blogs");
    if (cached) {
      const list = JSON.parse(cached);
      if (Array.isArray(list)) {
        const found = list.find((b) => String(b.slug) === String(slug) || String(b.id) === String(slug) || String(b._id) === String(slug));
        if (found) return found;
      }
    }
  } catch (e) {}
  if (Array.isArray(seedBlogs)) {
    const found = seedBlogs.find((b) => String(b.slug) === String(slug) || String(b.id) === String(slug) || String(b._id) === String(slug));
    if (found) return found;
  }
  return null;
}

function formatDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [blog, setBlog] = useState(() => findInitialBlog(slug));
  const [loading, setLoading] = useState(() => !findInitialBlog(slug));
  const [notFound, setNotFound] = useState(false);
  const [catalogProps, setCatalogProps] = useState(() => {
    try {
      const cached = localStorage.getItem("astitva_cache_properties");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return Array.isArray(seedProperties) ? seedProperties : [];
  });

  useEffect(() => {
    if (slug !== CHINAR_PARK_BLOG_SLUG) return;
    api
      .get("/properties?limit=100")
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) setCatalogProps(data);
      })
      .catch(() => {});
  }, [slug]);

  useEffect(() => {
    const initial = findInitialBlog(slug);
    if (!initial) {
      setLoading(true);
    }
    setNotFound(false);
    api
      .get(`/blogs/${slug}`)
      .then(({ data }) => setBlog(data))
      .catch((e) => {
        if (!initial && e?.response?.status === 404) setNotFound(true);
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useSetPageLeadContext(blog ? { blogTitle: blog.title } : {});

  const { firstHalfHtml, secondHalfHtml } = useMemo(
    () => splitSanitizedBlogHtml(sanitizeBlogHtml(blog?.body || "")),
    [blog?.body]
  );

  if (loading) {
    return (
      <div
        data-testid="blog-detail-loading"
        className="pt-40 text-center text-[#544341] tracking-[0.3em] uppercase text-xs"
      >
        Loading…
      </div>
    );
  }

  if (notFound || !blog) {
    return (
      <div
        data-testid="blog-detail-not-found"
        className="pt-40 max-w-3xl mx-auto px-6 text-center"
      >
        <Seo title="Story Not Found | Astittva" noIndex={true} />
        <h2 className="font-serif-display text-3xl text-[#201B15] mb-4">
          Story not found
        </h2>
        <p className="text-[#544341] font-light mb-8">
          The story you are looking for may have been moved or unpublished.
        </p>
        <Link to="/blogs" className="btn-outline">
          Back to the Journal
        </Link>
      </div>
    );
  }

  const img = resolveBlogImage(blog, 900);
  const matchedArea =
    ["New Town", "Rajarhat", "Salt Lake", "EM Bypass", "Kolkata"].find((a) =>
      `${blog.title} ${blog.short_description || ""}`
        .toLowerCase()
        .includes(a.toLowerCase())
    ) || "Kolkata";

  const seoOverride = BLOG_SEO_OVERRIDES[blog.slug];
  const formattedBlogTitle = formatBlogSeoTitle(
    blog,
    BLOG_SEO_OVERRIDES,
    BLOG_TITLE_OVERRIDES
  );

  const seoDesc =
    seoOverride?.description ||
    blog.seo_description ||
    blog.short_description ||
    `${blog.title} — Astittva Marketing editorial.`;

  const absImage = img
    ? img.startsWith("http")
      ? img
      : `${SITE_URL}${img.startsWith("/") ? img : `/${img}`}`
    : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: seoDesc,
    image: absImage,
    datePublished: blog.publish_date || blog.created_at,
    dateModified: blog.updated_at || blog.publish_date || blog.created_at,
    author: {
      "@type": "Organization",
      name: blog.author || "Astittva Editorial",
      url: `${SITE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "Astittva Marketing",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: BRAND_LOGO_URL,
      },
    },
    mainEntityOfPage: `${SITE_URL}/blogs/${blog.slug}`,
  };

  const blogBreadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Blogs", path: "/blogs" },
    { name: blog.title, path: `/blogs/${blog.slug}` },
  ];

  const { faqs: blogFaqs, hasInlineFaqSection } = extractOrBuildBlogFaqs(blog);
  const blogSchemas = [
    jsonLd,
    buildBreadcrumbSchema(blogBreadcrumbs),
    ...(blogFaqs.length > 0 ? [buildFaqSchema(blogFaqs)] : []),
  ];

  return (
    <div data-testid="blog-detail-page" className="relative text-[#201B15]">
      <Seo
        title={formattedBlogTitle}
        description={seoDesc}
        path={`/blogs/${blog.slug}`}
        image={img || undefined}
        type="article"
        publishedTime={blog.publish_date || blog.created_at}
        modifiedTime={blog.updated_at || blog.publish_date || blog.created_at}
        author={blog.author || "Astittva Editorial"}
        schema={blogSchemas}
      />

      {/* ============== HERO ============== */}
      <section className="relative pt-32 sm:pt-40 pb-10 sm:pb-12">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
          <div className="max-w-[820px]">
            {/* Breadcrumb Navigation */}
            <nav data-nosnippet="" aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#544341] mb-6 font-sans">
              <Link to="/" className="hover:text-copper transition-colors inline-flex items-center min-h-[44px] px-1">Home</Link>
              <span>/</span>
              <Link to="/blogs" className="hover:text-copper transition-colors inline-flex items-center min-h-[44px] px-1">The Journal</Link>
              <span>/</span>
              <span className="text-copper font-medium truncate max-w-[280px] sm:max-w-md px-1">{blog.title}</span>
            </nav>

            <div className="flex items-center justify-between gap-4 mb-8">
              <Link
                to="/blogs"
                data-testid="back-to-blogs"
                className="inline-flex items-center gap-2 min-h-[44px] py-2 text-[10px] tracking-[0.35em] uppercase text-[#544341] hover:text-copper transition"
              >
                <ArrowLeft className="w-3 h-3" strokeWidth={1.4} /> The Journal
              </Link>
              <ShareButton
                item={blog}
                title={blog.title}
                description={blog.short_description || ""}
                url={`https://astittva.in/blogs/${blog.slug}`}
                image={img}
                type="blog"
                category={blog.category || ""}
                author={blog.author || ""}
                date={formatDate(blog.publish_date || blog.created_at)}
                variant="light"
                label="Share"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[10px] tracking-[0.3em] uppercase text-[#544341] mb-5">
              <span className="flex items-center gap-1.5 text-copper">
                <Calendar className="w-3 h-3" strokeWidth={1.4} />
                {formatDate(blog.publish_date || blog.created_at)}
              </span>
              {blog.author && (
                <>
                  <span>·</span>
                  <span data-testid="blog-author">{blog.author}</span>
                </>
              )}
            </div>

            <h1
              data-testid="blog-title"
              className="section-title text-3xl sm:text-4xl lg:text-5xl leading-[1.1]"
            >
              {blog.title}
            </h1>

            {blog.short_description && (
              <p className="mt-6 text-muted-fg text-lg sm:text-xl leading-[1.7] font-light">
                {blog.short_description}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* ============== FEATURED IMAGE ============== */}
      {img && (
        <section className="relative pb-10 sm:pb-12">
          <div className="max-w-[1200px] mx-auto px-6 sm:px-8">
            <div
              className="featured-image-container blog-featured-image-container relative bg-[#FDF2E7] rounded-xl border border-[#DAC1BF] max-w-[920px]"
              data-testid="blog-hero-image"
            >
              <SafeImage
                priority={true}
                src={blog.featured_image || img}
                alt={blog.title}
                type="blog"
                seed={blog}
                fallbackSrc={pickBlogFallback(blog)}
                width={900}
                imgWidth={900}
                imgHeight={506}
                className="w-full h-auto block rounded-xl"
              />
            </div>
          </div>
        </section>
      )}

      {/* ============== 2-COLUMN BODY + DESKTOP STICKY LEAD CARD ============== */}
      <section className="relative pb-24">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-8 min-w-0">
            {blog.slug === WB_REGISTRATION_BLOG_SLUG && (
              <section
                aria-labelledby="wb-registration-rates-heading"
                data-testid="wb-registration-summary-table"
                className="mb-8 p-6 sm:p-7 rounded-2xl bg-white border-2 border-[#C9854C]/60 shadow-sm"
              >
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A501C]">
                  2026 Official West Bengal Slabs
                </span>
                <h2
                  id="wb-registration-rates-heading"
                  className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#2C0002] mt-1 mb-2"
                >
                  {WB_STAMP_DUTY_SUMMARY_2026.heading}
                </h2>
                <p className="text-sm text-[#544341] leading-relaxed mb-4">
                  {WB_STAMP_DUTY_SUMMARY_2026.intro}
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#FDF2E7] border-b-2 border-[#DAC1BF] text-[#2C0002] text-xs uppercase tracking-wider">
                        {WB_STAMP_DUTY_SUMMARY_2026.columns.map((col) => (
                          <th key={col} className="py-3 px-3.5 font-bold">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DAC1BF]/70">
                      {WB_STAMP_DUTY_SUMMARY_2026.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-[#FFF8F4]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-3 px-3.5 ${
                                cIdx === 0
                                  ? "font-semibold text-[#201B15]"
                                  : cIdx === row.length - 1
                                  ? "font-bold text-[#4B0F0F]"
                                  : "text-[#544341]"
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="text-xs text-[#544341] mt-3">
                  {WB_STAMP_DUTY_SUMMARY_2026.footnote}
                </p>
                <div className="mt-5">
                  <Link
                    to={WB_STAMP_DUTY_SUMMARY_2026.calculatorPath}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider transition-colors"
                  >
                    <span>{WB_STAMP_DUTY_SUMMARY_2026.calculatorLabel}</span>
                  </Link>
                </div>
              </section>
            )}

            {(blog.slug === WBRERA_PAIR_SLUGS.primary ||
              blog.slug === WBRERA_PAIR_SLUGS.approvedVsRejected) && (
              <div
                data-testid="wbrera-companion-banner"
                className="mb-8 p-5 rounded-xl bg-[#FDF2E7] border border-[#D9B36C]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A501C]">
                    Companion WBRERA Guide
                  </span>
                  <p className="text-sm font-semibold text-[#2C0002] mt-0.5">
                    {blog.slug === WBRERA_PAIR_SLUGS.primary
                      ? "Want to check official Approved, Rejected & Revoked project lists on rera.wb.gov.in?"
                      : "Need the complete pre-booking WBRERA + 30-Year EC legal homebuyer checklist?"}
                  </p>
                </div>
                <Link
                  to={`/blogs/${
                    blog.slug === WBRERA_PAIR_SLUGS.primary
                      ? WBRERA_PAIR_SLUGS.approvedVsRejected
                      : WBRERA_PAIR_SLUGS.primary
                  }`}
                  className="shrink-0 inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs font-bold uppercase tracking-wider"
                >
                  {blog.slug === WBRERA_PAIR_SLUGS.primary
                    ? "Open Approved vs Rejected Guide →"
                    : "Open Full WBRERA Checklist →"}
                </Link>
              </div>
            )}

            <article
              className="blog-prose"
              data-testid="blog-body"
              dangerouslySetInnerHTML={{ __html: firstHalfHtml }}
            />

            {blog.slug === CHINAR_PARK_BLOG_SLUG && (
              <section
                aria-labelledby="top-5-chinar-park-heading"
                data-testid="top-5-chinar-park-flats"
                className="my-8 p-6 rounded-2xl bg-white border border-[#DAC1BF] shadow-xs"
              >
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A501C]">
                  Curated RERA-Verified Inventory
                </span>
                <h2
                  id="top-5-chinar-park-heading"
                  className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#2C0002] mt-1 mb-2"
                >
                  Top 5 Flats Near Chinar Park Metro (2026)
                </h2>
                <p className="text-sm text-[#544341] mb-4">
                  Handpicked residential projects within 6–10 minutes of Chinar Park Crossing &amp; upcoming Orange Line Metro links:
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#FDF2E7] border-b-2 border-[#DAC1BF] text-[#2C0002] text-xs uppercase tracking-wider">
                        <th className="py-3 px-3.5 font-bold">Project Name</th>
                        <th className="py-3 px-3.5 font-bold">Distance / Corridor</th>
                        <th className="py-3 px-3.5 font-bold">BHK</th>
                        <th className="py-3 px-3.5 font-bold">Starting Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DAC1BF]/70">
                      {CHINAR_PARK_CURATED_FLATS.map((item) => {
                        const liveMatch = catalogProps.find(
                          (p) => p.slug === item.slug
                        );
                        const priceText = liveMatch
                          ? formatPropertyPriceDisplay(liveMatch)
                          : item.price;
                        return (
                          <tr key={item.slug} className="hover:bg-[#FFF8F4]">
                            <td className="py-3 px-3.5 font-semibold">
                              <Link
                                to={`/properties/${item.slug}`}
                                className="text-[#4B0F0F] hover:text-[#8A501C] underline underline-offset-2"
                              >
                                {item.name}
                              </Link>
                            </td>
                            <td className="py-3 px-3.5 text-[#544341]">
                              {item.distance}
                            </td>
                            <td className="py-3 px-3.5 font-medium text-[#201B15]">
                              {liveMatch?.bedrooms || item.bhk}
                            </td>
                            <td className="py-3 px-3.5 font-bold text-[#2C0002]">
                              {priceText}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            <BlogMidArticleCta blog={blog} />

            {secondHalfHtml && (
              <article
                className="blog-prose"
                data-testid="blog-body-tail"
                dangerouslySetInnerHTML={{ __html: secondHalfHtml }}
              />
            )}

            {!hasInlineFaqSection && blogFaqs.length > 0 && (
              <section
                aria-labelledby="blog-faq-heading"
                data-testid="blog-faq-section"
                className="mt-10 p-6 sm:p-8 rounded-xl bg-white border border-[#DAC1BF]"
              >
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8A501C]">
                  Kolkata Buyer Answers
                </span>
                <h2
                  id="blog-faq-heading"
                  className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15] mt-1 mb-5"
                >
                  Frequently Asked Questions
                </h2>
                <div className="space-y-4">
                  {blogFaqs.map((faq, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-lg bg-[#FFF8F4] border border-[#DAC1BF]/80"
                    >
                      <h3 className="font-serif-display text-lg font-semibold text-[#2C0002] mb-1.5">
                        {faq.q}
                      </h3>
                      <p className="text-sm text-[#544341] leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(blog.slug === "real-estate-in-salt-lake-city-kolkata-property-prices-investment-returns-financial-guide" ||
              blog.slug === "orange-line-metro-to-sector-v-what-it-means-for-kolkata-property-buyers" ||
              blog.slug === "buying-flat-near-sector-v-it-professionals-guide" ||
              blog.slug === "new-alipore-vs-south-kolkata-heritage-addresses-property-guide") && (
              <div
                data-testid="blog-corridor-callout"
                className="mt-10 p-6 rounded-xl bg-[#FDF2E7] border border-[#D9B36C]/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A501C]">
                    Deep-Dive Corridor Price Guide
                  </span>
                  <p className="text-sm font-semibold text-[#2C0002] mt-0.5">
                    {blog.slug === "new-alipore-vs-south-kolkata-heritage-addresses-property-guide"
                      ? "Compare verified Rashbehari, Tollygunge & New Alipore properties with 2026 benchmarks"
                      : "Explore Salt Lake & Sector V 2026 flat prices, Green/Orange Line metro connectivity & WBRERA projects"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Link
                    to={
                      blog.slug === "new-alipore-vs-south-kolkata-heritage-addresses-property-guide"
                        ? "/locations/south-kolkata"
                        : "/locations/salt-lake"
                    }
                    className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs font-bold uppercase tracking-wider"
                  >
                    {blog.slug === "new-alipore-vs-south-kolkata-heritage-addresses-property-guide"
                      ? "South Kolkata Hub →"
                      : "Salt Lake & Sector V Hub →"}
                  </Link>
                  {blog.slug === "new-alipore-vs-south-kolkata-heritage-addresses-property-guide" && (
                    <Link
                      to="/locations/new-alipore"
                      className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg border border-[#4B0F0F] bg-white text-[#4B0F0F] text-xs font-bold uppercase tracking-wider"
                    >
                      New Alipore Hub →
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Contextual Locality & Investment Linking */}
            <div className="mt-12 p-6 rounded-[8px] bg-white border border-[#DAC1BF] text-[#201B15]">
              <h3 className="font-serif text-lg font-bold mb-2">Explore Kolkata's Key Real Estate Corridors</h3>
              <p className="text-sm text-[#544341] mb-4">
                Planning to buy or invest? Explore our comprehensive locality intelligence guides, price benchmarks, and verified developments across Kolkata:
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/new-town-real-estate-agent" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Real Estate Consultant in New Town</Link>
                <Link to="/rajarhat-property-consultant" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Property Consultant in Rajarhat</Link>
                <Link to="/salt-lake-real-estate-agent" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Real Estate Consultant in Salt Lake</Link>
                <Link to="/locations/em-bypass" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">EM Bypass Hub</Link>
                <Link to="/locations/new-town-rajarhat" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">New Town &amp; Rajarhat Hub</Link>
                <Link to="/locations/new-alipore" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">New Alipore Hub</Link>
                <Link to="/locations/salt-lake" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Salt Lake &amp; Sector V Hub</Link>
                <Link to="/locations/howrah" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Howrah Waterfront Hub</Link>
                <Link to="/locations/joka" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Joka &amp; DH Road Hub</Link>
                <Link to="/locations/south-kolkata" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">South Kolkata Hub</Link>
                <Link to="/locations/bt-road-madhyamgram" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">BT Road &amp; Madhyamgram Hub</Link>
                <Link to="/properties/ps-sansara-howrah" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">PS Sansara Howrah (Ganga-View)</Link>
                <Link to="/properties/sattvik-gateway-new-town" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Sattvik Gateway New Town</Link>
                <Link to="/properties" className="btn-primary text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">Browse Properties</Link>
                <Link to="/calculators/home-loan-emi" className="btn-outline text-xs py-2.5 px-4 min-h-[44px] inline-flex items-center">EMI Calculator</Link>
              </div>
            </div>

            <div className="mt-16 pt-10 border-t border-[#DAC1BF] flex flex-wrap items-center justify-between gap-4">
              <Link
                to="/blogs"
                className="inline-flex items-center gap-2 min-h-[44px] py-2 text-[10px] tracking-[0.3em] uppercase text-[#544341] hover:text-copper transition"
              >
                <ArrowLeft className="w-3 h-3" strokeWidth={1.4} /> Back to the Journal
              </Link>
              <div className="flex flex-wrap items-center gap-3">
                <ShareButton
                  item={blog}
                  title={blog.title}
                  description={blog.short_description || ""}
                  url={`https://astittva.in/blogs/${blog.slug}`}
                  image={img}
                  type="blog"
                  category={blog.category || ""}
                  author={blog.author || ""}
                  date={formatDate(blog.publish_date || blog.created_at)}
                  variant="light"
                  label="Share Article"
                />
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 min-h-[44px] py-2 text-[10px] tracking-[0.3em] uppercase text-copper hover:text-copper-hover transition"
                >
                  Speak With Our Advisory Desk <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>

            <footer data-nosnippet="" className="mt-10 pt-6 border-t border-[#DAC1BF]">
              <p className="text-xs text-[#544341] text-center">
                Estimates for guidance only. Confirm with a registered professional.
              </p>
            </footer>
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start">
            <DesktopStickyLeadCard
              priceLabel="₹55L – ₹5Cr+"
              priceCaption={`Verified ${matchedArea} Flats`}
              contextTitle={blog.title}
              contextLocation={matchedArea}
              blogSlug={blog.slug}
              leadType="Blog Price Sheet & Floor Plan Enquiry"
              ctaLabel="Get Brochure & Price Sheet (WhatsApp)"
              whatsappMessage={resolveBlogMidCtaConfig(blog).whatsappText}
            />
          </aside>
        </div>
      </section>
    </div>
  );
}
