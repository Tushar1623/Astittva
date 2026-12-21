import { BadgeCheck, Phone, MessageCircle, FileDown } from "lucide-react";
import { PHONE_DISPLAY, PHONE_E164, RERA_REGISTRATION, whatsappLink } from "@/lib/site";
import MicroLeadForm from "@/components/MicroLeadForm";

export default function DesktopStickyLeadCard({
  priceLabel = "₹55L – ₹5Cr+",
  priceCaption = "Verified Price Range",
  reraNumber = "",
  contextTitle = "Kolkata Luxury Homes",
  contextLocation = "Kolkata",
  propertyId = "",
  leadType = "Brochure & Price Sheet Enquiry",
  whatsappMessage = "",
  brochureAvailable = false,
  onBrochureClick = null,
  ctaLabel = "Get Brochure & Price Sheet (WhatsApp)",
  source = "desktop_sticky_card",
  blogSlug = "",
}) {
  const reraBadgeText = reraNumber
    ? `WBRERA Verified • ${reraNumber}`
    : `WBRERA Verified • ${RERA_REGISTRATION.number}`;

  const defaultWaMsg =
    whatsappMessage ||
    `Hi Astittva, please share the brochure and price sheet for ${contextTitle} (${contextLocation}).`;
  const waHref = whatsappLink(defaultWaMsg);

  return (
    <div
      data-nosnippet=""
      data-testid="desktop-sticky-lead-card"
      className="bg-white rounded-2xl border border-[#DAC1BF] shadow-[0_12px_32px_-12px_rgba(44,0,2,0.14)] overflow-hidden"
    >
      {/* Header: Price Range + WBRERA Verified Badge */}
      <div className="p-5 sm:p-6 bg-gradient-to-br from-[#31070C] via-[#450C13] to-[#2B0609] text-[#FFF8EF] border-b border-[#D9B36C]/35">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-[#D9B36C]/45 text-[#F2D49A] text-[10px] font-bold tracking-wider uppercase mb-3 max-w-full">
          <BadgeCheck className="w-3.5 h-3.5 shrink-0 text-[#D9B36C]" />
          <span className="truncate">{reraBadgeText}</span>
        </div>

        <div className="text-[11px] uppercase tracking-[0.18em] text-[#FAEFE5]/75 font-semibold">
          {priceCaption}
        </div>
        <div className="mt-1 font-serif-display text-2xl font-bold text-white leading-tight">
          {priceLabel || "Price on Request"}
        </div>
      </div>

      {/* Body: Streamlined 2-Field MicroLeadForm + Direct WhatsApp & Call */}
      <div className="p-5 sm:p-6">
        <MicroLeadForm
          ctaLabel={ctaLabel}
          source={source}
          leadType={leadType}
          contextTitle={contextTitle}
          contextLocation={contextLocation}
          propertyId={propertyId}
          locationName={contextLocation}
          blogSlug={blogSlug}
          whatsappMessage={defaultWaMsg}
          idPrefix="sticky-lead"
          testId="sticky-lead-form"
          helperText="0% buyer brokerage • Direct builder price sheet"
        />

        {/* Direct WhatsApp & Call Actions */}
        <div className="mt-4 pt-4 border-t border-[#DAC1BF] space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="sticky-card-whatsapp"
              className="min-h-[48px] px-3 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <a
              href={`tel:${PHONE_E164}`}
              data-testid="sticky-card-call"
              className="min-h-[48px] px-3 py-2.5 rounded-lg border border-[#4B0F0F]/30 bg-[#FFF8F4] hover:bg-[#FDF2E7] text-[#4B0F0F] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 shrink-0 text-[#8A501C]" />
              <span>Call Now</span>
            </a>
          </div>

          <a
            href={`tel:${PHONE_E164}`}
            className="inline-flex items-center justify-center w-full min-h-[44px] text-center text-xs font-semibold text-[#544341] hover:text-[#4B0F0F] py-2 tabular-nums"
          >
            Direct Desk: {PHONE_DISPLAY}
          </a>

          {brochureAvailable && typeof onBrochureClick === "function" && (
            <button
              type="button"
              data-testid="sidebar-download-brochure-btn"
              onClick={onBrochureClick}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#450C13] hover:bg-[#5B1119] text-[#FFF8EF] border border-[#D9B36C]/50 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <FileDown className="w-4 h-4 text-[#D9B36C]" />
              <span>Unlock Floor Plans (PDF)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
