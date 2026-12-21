import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, ExternalLink, Quote, ShieldCheck } from "lucide-react";
import {
  CLIENT_STORY_WORKFLOWS,
  GOOGLE_BUSINESS_PROFILE,
  VERIFIED_GOOGLE_REVIEWS,
} from "@/data/reviewsData";
import { RERA_REGISTRATION } from "@/lib/site";

export default function ClientReviewsSection({ variant = "cream" }) {
  const hasRealReviews = Array.isArray(VERIFIED_GOOGLE_REVIEWS) && VERIFIED_GOOGLE_REVIEWS.length > 0;
  const bgClass = variant === "white" ? "bg-white" : "bg-[#FFF8F4]";

  return (
    <section
      id="client-reviews"
      data-testid="client-reviews-section"
      className={`py-10 sm:py-14 lg:py-16 ${bgClass} border-b border-[#DAC1BF]`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              Verified Advisory Track Record · {RERA_REGISTRATION.number}
            </span>
            <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
              Client Reviews &amp; Success Stories
            </h2>
            <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
              How Kolkata homebuyers, resale families, and NRI investors work with Astittva Marketing for RERA-checked flats, 30-year EC diligence, and 0% buyer brokerage on primary launches.
            </p>
          </div>

          <Link
            to="/reviews"
            data-testid="read-all-reviews-link"
            className="inline-flex items-center gap-2 min-h-[44px] py-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#4B0F0F] hover:text-[#8A501C] transition-colors shrink-0"
          >
            <span>Read All Verified Reviews</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {hasRealReviews ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {VERIFIED_GOOGLE_REVIEWS.slice(0, 3).map((rev) => (
              <article
                key={rev.id}
                className="p-6 rounded-xl bg-[#FDF2E7] border border-[#DAC1BF] flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <Quote className="w-5 h-5 text-[#8A501C]" />
                  <p className="text-sm text-[#201B15] leading-relaxed">&ldquo;{rev.quote}&rdquo;</p>
                </div>
                <div className="pt-3 border-t border-[#DAC1BF]/80 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-[#2C0002]">{rev.reviewerName}</div>
                    <div className="text-[#544341]">{rev.locality} · {rev.serviceType}</div>
                  </div>
                  {rev.googleReviewUrl && (
                    <a
                      href={rev.googleReviewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 min-h-[44px] px-2 text-[#8A501C] font-semibold hover:underline"
                    >
                      <span>Google</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {CLIENT_STORY_WORKFLOWS.map((story) => (
              <article
                key={story.corridor}
                className="p-6 rounded-xl bg-white border border-[#DAC1BF] hover:border-[#8A501C] transition-colors flex flex-col justify-between gap-5 shadow-2xs"
              >
                <div className="flex flex-col gap-2.5">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8A501C]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{story.corridor}</span>
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#201B15] leading-snug">
                    {story.headline}
                  </h3>
                  <p className="text-sm text-[#544341] leading-relaxed">{story.summary}</p>
                </div>

                <div className="pt-3 border-t border-[#DAC1BF]/70 flex flex-wrap gap-1.5">
                  {story.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-2.5 py-1 rounded bg-[#FDF2E7] border border-[#DAC1BF]/80 text-[11px] font-semibold text-[#4B0F0F]"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {/* WBRERA + Google Business Review Banner */}
        <div className="p-5 sm:p-6 rounded-xl bg-gradient-to-r from-[#31070C] via-[#450C13] to-[#260508] text-[#FFF8EF] flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#D9B36C]/40">
          <div className="flex flex-col gap-1">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F2D49A]">
              <BadgeCheck className="w-4 h-4 shrink-0" />
              <span>{RERA_REGISTRATION.displayFull}</span>
            </div>
            <p className="text-sm text-[#FAEFE5]/95">
              Visited a project or closed a transaction with Astittva Marketing in Kolkata? Share your feedback on Google.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={GOOGLE_BUSINESS_PROFILE.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#D9B36C] hover:bg-[#E7C685] text-[#31070C] text-xs font-extrabold uppercase tracking-wider transition-colors"
            >
              <span>Read &amp; Leave a Review on Google</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <Link
              to="/reviews"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2.5 rounded-lg border border-[#D9B36C]/60 bg-white/5 hover:bg-white/15 text-[#FFF8EF] text-xs font-bold uppercase tracking-wider transition-colors"
            >
              <span>All Stories</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
