import { BadgeCheck, MessageCircle } from "lucide-react";
import { resolveBlogMidCtaConfig } from "@/lib/blogMidCta";
import { whatsappLink } from "@/lib/site";
import MicroLeadForm from "@/components/MicroLeadForm";

export default function BlogMidArticleCta({ blog }) {
  const cfg = resolveBlogMidCtaConfig(blog);
  const waHref = whatsappLink(cfg.whatsappText);

  return (
    <aside
      data-nosnippet=""
      data-testid="blog-mid-article-cta"
      data-cta-rule={cfg.rule}
      className="not-prose my-8 sm:my-10 rounded-2xl bg-gradient-to-br from-[#31070C] via-[#450C13] to-[#260508] text-[#FFF8EF] border border-[#D9B36C]/50 shadow-lg overflow-hidden"
    >
      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#D9B36C]/45 text-[#F2D49A] text-[10px] font-bold uppercase tracking-[0.18em]">
            <BadgeCheck className="w-3.5 h-3.5 text-[#D9B36C] shrink-0" />
            <span>{cfg.badge}</span>
          </div>

          <h3 className="font-serif-display text-2xl sm:text-[26px] font-semibold text-white leading-snug">
            {cfg.headline}
          </h3>

          <p className="text-sm text-[#FAEFE5]/90 leading-relaxed">{cfg.copy}</p>

          <div className="pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="blog-mid-whatsapp-btn"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{cfg.buttonLabel}</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white text-[#201B15] rounded-xl p-4 sm:p-5 border border-[#DAC1BF]">
          <MicroLeadForm
            compact
            showOptionalConfig={false}
            ctaLabel={cfg.formCtaLabel}
            source={cfg.ctaSource}
            leadType={`Blog Mid CTA: ${cfg.rule}`}
            contextTitle={blog?.title || cfg.area}
            contextLocation={cfg.area}
            locationName={cfg.area}
            blogSlug={blog?.slug || ""}
            whatsappMessage={cfg.whatsappText}
            idPrefix={`blog-mid-${cfg.rule}`}
            testId="blog-mid-micro-form"
            helperText="Instant callback / WhatsApp reply • No spam"
          />
        </div>
      </div>
    </aside>
  );
}
