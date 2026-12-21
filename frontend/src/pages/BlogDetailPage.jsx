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
import { BLOG_SEO_OVERRIDES } from "@/data/seoOverrides";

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
  const matchedArea = ["New Town", "Rajarhat", "Salt Lake", "EM Bypass", "Kolkata"].find((a) =>
    `${blog.title} ${blog.short_description || ""}`.toLowerCase().includes(a.toLowerCase())
  ) || "Kolkata";

  const seoOverride = BLOG_SEO_OVERRIDES[blog.slug];
  let formattedBlogTitle;
  if (seoOverride?.title) {
    formattedBlogTitle = seoOverride.title;
  } else {
    let rawTitle = (blog.seo_title || blog.title || "Real Estate Journal").trim();
    rawTitle = rawTitle.replace(/\s*\|\s*Astittva.*$/i, "").trim();

    const hasAreaMention = new RegExp(`\\bin\\s+(${matchedArea}|Kolkata)\\b`, "i").test(rawTitle);
    formattedBlogTitle = hasAreaMention
      ? `${rawTitle} | Astittva`
      : `${rawTitle} in ${matchedArea} | Astittva`;
  }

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
            <article
              className="blog-prose"
              data-testid="blog-body"
              dangerouslySetInnerHTML={{ __html: firstHalfHtml }}
            />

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
