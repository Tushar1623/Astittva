import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  Quote,
  ShieldCheck,
} from "lucide-react";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema, getOrganizationSchema } from "@/lib/seoConfig";
import {
  CLIENT_STORY_WORKFLOWS,
  GOOGLE_BUSINESS_PROFILE,
  REVIEWS_PAGE_SEO,
  VERIFIED_GOOGLE_REVIEWS,
  VERIFIED_TRUST_HIGHLIGHTS,
} from "@/data/reviewsData";
import { EMAIL, PHONE_DISPLAY, PHONE_E164, RERA_REGISTRATION, whatsappLink } from "@/lib/site";

export default function ReviewsPage() {
  const hasRealReviews =
    Array.isArray(VERIFIED_GOOGLE_REVIEWS) && VERIFIED_GOOGLE_REVIEWS.length > 0;

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Reviews", path: "/reviews" },
  ];

  return (
    <div data-testid="reviews-page" className="min-h-screen bg-[#FFF8F4] text-[#201B15] pt-24 sm:pt-28 pb-20">
      <Seo
        title={REVIEWS_PAGE_SEO.title}
        description={REVIEWS_PAGE_SEO.description}
        path={REVIEWS_PAGE_SEO.path}
        schema={[getOrganizationSchema(), buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* Editorial Hero */}
      <section className="bg-gradient-to-br from-[#31070C] via-[#450C13] to-[#260508] text-[#FFF8EF] py-12 sm:py-16 border-b border-[#D9B36C]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            data-nosnippet=""
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#FAEFE5]/75 mb-6"
          >
            <Link to="/" className="hover:text-[#F2D49A] inline-flex items-center min-h-[44px] px-1">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F2D49A] font-medium px-1">Reviews</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F2D49A]">
                <BadgeCheck className="w-4 h-4 shrink-0" />
                <span>{RERA_REGISTRATION.displayFull}</span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-white leading-[1.12]">
                Client Reviews &amp; Verified Kolkata Buyer Stories
              </h1>
              <p className="text-sm sm:text-base text-[#FAEFE5]/90 leading-relaxed max-w-2xl">
                Independent advisory across New Town, Rajarhat, EM Bypass, Salt Lake, and South Kolkata—backed by 0% primary buyer brokerage, 30-year EC &amp; title scrutiny, and official WBRERA registration ({RERA_REGISTRATION.number}).
              </p>
            </div>

            {/* Read & Leave a Review on Google CTA Card */}
            <div className="lg:col-span-4 rounded-2xl bg-[#FFF8F4] text-[#201B15] p-6 border border-[#D9B36C]/60 shadow-xl">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A501C] mb-1">
                Google Business Profile
              </div>
              <h2 className="font-serif-display text-2xl font-semibold text-[#2C0002] mb-2">
                Astittva Marketing
              </h2>
              <p className="text-xs text-[#544341] leading-relaxed mb-4 flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#8A501C] shrink-0 mt-0.5" />
                <span>{GOOGLE_BUSINESS_PROFILE.addressShort}</span>
              </p>
              <a
                href={GOOGLE_BUSINESS_PROFILE.writeReviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="google-review-cta"
                className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Read &amp; Leave a Review on Google</span>
                <ExternalLink className="w-4 h-4 text-[#D9B36C] shrink-0" />
              </a>
              <p className="text-[11px] text-[#544341] text-center mt-2.5">
                Official reviews open directly on Google Search &amp; Maps
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WBRERA & Buyer Trust Highlights */}
      <section className="py-12 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {VERIFIED_TRUST_HIGHLIGHTS.map((item) => (
              <div
                key={item.title}
                className="p-5 sm:p-6 rounded-xl bg-white border border-[#DAC1BF] flex flex-col gap-2 shadow-2xs"
              >
                <span className="inline-flex w-fit items-center gap-1.5 px-2.5 py-1 rounded bg-[#FDF2E7] border border-[#DAC1BF] text-[10px] font-bold uppercase tracking-wider text-[#8A501C]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{item.badge}</span>
                </span>
                <div className="font-serif-display text-lg font-semibold text-[#2C0002] mt-1">
                  {item.value}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#201B15]">
                  {item.title}
                </div>
                <p className="text-xs text-[#544341] leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Google Reviews / Advisory Process Stories */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {hasRealReviews ? (
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15] mb-6">
                Verified Google Client Reviews
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {VERIFIED_GOOGLE_REVIEWS.map((rev) => (
                  <article
                    key={rev.id}
                    className="p-6 rounded-xl bg-white border border-[#DAC1BF] flex flex-col justify-between gap-4 shadow-2xs"
                  >
                    <div className="flex flex-col gap-3">
                      <Quote className="w-5 h-5 text-[#8A501C]" />
                      <p className="text-sm text-[#201B15] leading-relaxed">
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#DAC1BF] flex items-center justify-between gap-2 text-xs">
                      <div>
                        <div className="font-bold text-[#2C0002]">{rev.reviewerName}</div>
                        <div className="text-[#544341]">
                          {rev.locality} · {rev.serviceType}
                        </div>
                      </div>
                      {rev.googleReviewUrl && (
                        <a
                          href={rev.googleReviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 min-h-[44px] px-2 text-[#8A501C] font-semibold hover:underline"
                        >
                          <span>Verify</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="max-w-2xl mb-8">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                  Kolkata Buyer Case Workflows
                </span>
                <h2 className="font-serif-display text-2xl sm:text-4xl font-semibold text-[#201B15] mt-1">
                  How Kolkata Homebuyers Work With Astittva
                </h2>
                <p className="text-sm text-[#544341] leading-relaxed mt-2">
                  Verified Google Business reviews are linked directly via our profile above. Below is the documented verification process our advisory desk delivers across primary launches, resales, and NRI transactions.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {CLIENT_STORY_WORKFLOWS.map((story) => (
                  <article
                    key={story.corridor}
                    className="p-6 sm:p-7 rounded-2xl bg-white border border-[#DAC1BF] flex flex-col justify-between gap-5 shadow-2xs"
                  >
                    <div className="space-y-3">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A501C]">
                        {story.corridor} · {story.category}
                      </div>
                      <h3 className="font-serif-display text-xl font-semibold text-[#201B15] leading-snug">
                        {story.headline}
                      </h3>
                      <p className="text-sm text-[#544341] leading-relaxed">{story.summary}</p>
                    </div>
                    <ul className="space-y-2 pt-4 border-t border-[#DAC1BF]/80">
                      {story.highlights.map((item) => (
                        <li key={item} className="flex items-center gap-2 text-xs font-semibold text-[#2C0002]">
                          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Direct Consultation Card */}
          <div className="rounded-2xl bg-[#FDF2E7] border border-[#DAC1BF] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8A501C]">
                <Building2 className="w-4 h-4" />
                <span>Speak With Our New Town Advisory Desk</span>
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15]">
                Schedule a Free Accompanied Site Visit or Title Check
              </h2>
              <p className="text-sm text-[#544341]">
                Direct desk: {PHONE_DISPLAY} · {EMAIL} · {RERA_REGISTRATION.displayFull}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={whatsappLink("Hi Astittva Team, I read your verified advisory overview and would like to schedule a site visit.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Desk</span>
              </a>
              <a
                href={`tel:${PHONE_E164}`}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <Phone className="w-4 h-4 text-[#D9B36C]" />
                <span>Call {PHONE_DISPLAY}</span>
              </a>
              <Link
                to="/properties"
                className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-3 rounded-lg border border-[#DAC1BF] bg-white hover:border-[#8A501C] text-xs font-bold uppercase tracking-wider text-[#2C0002] transition-colors"
              >
                <span>Browse Verified Flats</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
