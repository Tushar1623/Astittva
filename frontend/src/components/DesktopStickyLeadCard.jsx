import { useState } from "react";
import { BadgeCheck, Phone, MessageCircle, ArrowRight, CheckCircle2, FileDown } from "lucide-react";
import { toast } from "sonner";
import api, { extractApiErrorMessage } from "@/lib/api";
import { PHONE_DISPLAY, PHONE_E164, RERA_REGISTRATION, whatsappLink } from "@/lib/site";

function validateInternationalOrIndianPhone(raw) {
  const cleaned = String(raw || "").trim();
  if (!cleaned) return false;
  // Allow optional + prefix, spaces, hyphens, parentheses; require 7 to 15 digits total
  if (!/^[+\d\s\-().]+$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export default function DesktopStickyLeadCard({
  priceLabel = "₹55L – ₹5Cr+",
  priceCaption = "Verified Price Range",
  reraNumber = "",
  contextTitle = "Kolkata Luxury Homes",
  contextLocation = "Kolkata",
  propertyId = "",
  leadType = "Desktop Sticky Card Enquiry",
  whatsappMessage = "",
  brochureAvailable = false,
  onBrochureClick = null,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const reraBadgeText = reraNumber
    ? `WBRERA Verified • ${reraNumber}`
    : `WBRERA Verified • ${RERA_REGISTRATION.number}`;

  const defaultWaMsg =
    whatsappMessage ||
    `Hi Astittva Team, I'd like the brochure and best pricing for ${contextTitle} (${contextLocation}).`;
  const waHref = whatsappLink(defaultWaMsg);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!validateInternationalOrIndianPhone(cleanPhone)) {
      setErrorMsg("Enter a valid Indian (10-digit) or NRI (+1, +971, +44) phone / WhatsApp number.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/leads/property", {
        name: cleanName,
        phone: cleanPhone,
        email: "",
        propertyId: propertyId || "",
        propertyName: contextTitle,
        location: contextLocation || "Kolkata",
        leadType,
        message: `Brochure & Best Price request from "${contextTitle}" (${priceLabel})`,
        source: "desktop_sticky_card",
      });
      setSubmitted(true);
      setName("");
      setPhone("");
      toast.success("Request sent! Our advisor will share the brochure & pricing shortly.");
    } catch (err) {
      const msg = extractApiErrorMessage(
        err,
        "Could not submit your request. Please try WhatsApp or call us."
      );
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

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

      {/* Body: 2-Field Lead Form + Direct WhatsApp & Call */}
      <div className="p-5 sm:p-6">
        {submitted ? (
          <div className="py-3 space-y-3" data-testid="sticky-card-success">
            <div className="flex items-start gap-2.5 text-[#15803D]">
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-[#201B15]">Request Received</h4>
                <p className="text-xs text-[#544341] mt-1 leading-relaxed">
                  A senior Kolkata advisor is preparing the latest brochure, unit availability, and best direct pricing for you.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg border border-[#DAC1BF] text-xs font-semibold text-[#4B0F0F] hover:bg-[#FFF8F4] transition-colors cursor-pointer"
            >
              Submit Another Request
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5" data-testid="sticky-lead-form">
            <div>
              <label
                htmlFor="sticky-lead-name"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
              >
                Your Name
              </label>
              <input
                id="sticky-lead-name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Anirban Sen"
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] placeholder:text-[#877270] focus:outline-none focus:border-[#4B0F0F]"
              />
            </div>

            <div>
              <label
                htmlFor="sticky-lead-phone"
                className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
              >
                Phone / WhatsApp (India or NRI)
              </label>
              <input
                id="sticky-lead-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98300 00000 / +971 50..."
                className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] placeholder:text-[#877270] focus:outline-none focus:border-[#4B0F0F]"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/40 border border-[#BA1A1A]/30 rounded-lg px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              data-testid="sticky-card-submit"
              className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs sm:text-[13px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              <span>{submitting ? "Sending Request..." : "Get Brochure & Best Price"}</span>
              <ArrowRight className="w-4 h-4 text-[#D9B36C] shrink-0" />
            </button>
            <p className="text-[11px] text-center text-[#544341]">
              0% buyer brokerage • Direct developer pricing
            </p>
          </form>
        )}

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
              <span>Call</span>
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
              <span>Download Brochure (PDF)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
