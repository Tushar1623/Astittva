import { useState } from "react";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import api, { extractApiErrorMessage } from "@/lib/api";
import { validatePhoneNumber } from "@/lib/contextualWhatsApp";
import { whatsappLink } from "@/lib/site";

const DEFAULT_CONFIG_OPTIONS = [
  "2 BHK",
  "3 BHK",
  "4 BHK+",
  "₹50L – ₹1 Cr",
  "₹1 Cr – ₹2 Cr",
  "₹2 Cr+",
];

export default function MicroLeadForm({
  ctaLabel = "Get Brochure & Price Sheet (WhatsApp)",
  submittingLabel = "Sending Request...",
  source = "micro_lead_form",
  leadType = "Brochure & Price Sheet",
  endpoint = "/leads/property",
  contextTitle = "Kolkata WBRERA Homes",
  contextLocation = "Kolkata",
  propertyId = "",
  locationName = "",
  blogSlug = "",
  extraPayload = {},
  configOptions = DEFAULT_CONFIG_OPTIONS,
  showOptionalConfig = true,
  whatsappMessage = "",
  idPrefix = "micro",
  testId = "micro-lead-form",
  helperText = "0% buyer brokerage • Instant brochure & direct builder pricing",
  compact = false,
  onSuccess,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedConfig, setSelectedConfig] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const resolvedWaMsg =
    whatsappMessage ||
    `Hi Astittva, please share the brochure & price sheet for ${contextTitle} (${locationName || contextLocation})${selectedConfig ? ` — looking at ${selectedConfig}` : ""}.`;
  const waHref = whatsappLink(resolvedWaMsg);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (!cleanName) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!validatePhoneNumber(cleanPhone)) {
      setErrorMsg(
        "Enter a valid Indian (10-digit) or NRI (+1, +971, +44) WhatsApp / phone number."
      );
      return;
    }

    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const pageTitle = typeof document !== "undefined" ? document.title : contextTitle;
    const contextParts = [
      `Request: ${ctaLabel}`,
      contextTitle ? `Context: ${contextTitle}` : "",
      selectedConfig ? `Preference: ${selectedConfig}` : "",
      blogSlug ? `Blog: ${blogSlug}` : "",
      pageUrl ? `URL: ${pageUrl}` : "",
    ].filter(Boolean);

    setSubmitting(true);
    try {
      await api.post(endpoint, {
        name: cleanName,
        phone: cleanPhone,
        email: "",
        propertyId: propertyId || "",
        propertyName: contextTitle,
        location: locationName || contextLocation || "Kolkata",
        locationName: locationName || contextLocation || "Kolkata",
        blogSlug: blogSlug || "",
        leadType,
        budget: selectedConfig || "",
        ctaSource: source,
        source,
        pageUrl,
        pageTitle,
        message: contextParts.join(" | "),
        ...extraPayload,
      });

      setSubmitted(true);
      setName("");
      setPhone("");
      toast.success("Sent! Check WhatsApp or wait a few minutes for the price sheet.");
      if (typeof onSuccess === "function") onSuccess();
    } catch (err) {
      const msg = extractApiErrorMessage(
        err,
        "Could not submit right now. Tap WhatsApp below for an instant reply."
      );
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        data-nosnippet=""
        data-testid={`${testId}-success`}
        className="p-4 sm:p-5 rounded-xl bg-[#FDF2E7] border border-[#DAC1BF] space-y-3"
      >
        <div className="flex items-start gap-2.5 text-[#15803D]">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm text-[#201B15]">
              Request Received — Price Sheet Ready
            </h4>
            <p className="text-xs text-[#544341] mt-1 leading-relaxed">
              Our Kolkata consultant is sending the brochure, unit floor plans, and direct pricing for{" "}
              <span className="font-semibold text-[#201B15]">{contextTitle}</span>.
            </p>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`${testId}-whatsapp-confirm`}
          className="w-full min-h-[48px] px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>Get Instantly on WhatsApp →</span>
        </a>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="w-full min-h-[44px] py-2 px-4 rounded-lg border border-[#DAC1BF] bg-white text-xs font-semibold text-[#4B0F0F] hover:bg-[#FFF8F4] transition-colors cursor-pointer"
        >
          Send Another Request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      data-nosnippet=""
      data-testid={testId}
      className={compact ? "space-y-3" : "space-y-3.5"}
    >
      <div>
        <label
          htmlFor={`${idPrefix}-name`}
          className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
        >
          Your Name <span className="text-[#8A501C]">*</span>
        </label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Anirban Chatterjee"
          className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] placeholder:text-[#877270] focus:outline-none focus:border-[#4B0F0F]"
        />
      </div>

      <div>
        <label
          htmlFor={`${idPrefix}-phone`}
          className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
        >
          WhatsApp / Phone (India or NRI) <span className="text-[#8A501C]">*</span>
        </label>
        <input
          id={`${idPrefix}-phone`}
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

      {showOptionalConfig && Array.isArray(configOptions) && configOptions.length > 0 && (
        <div>
          <label
            htmlFor={`${idPrefix}-config`}
            className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
          >
            Configuration / Budget{" "}
            <span className="font-normal text-[#877270] normal-case">(Optional)</span>
          </label>
          <select
            id={`${idPrefix}-config`}
            name="budget"
            value={selectedConfig}
            onChange={(e) => setSelectedConfig(e.target.value)}
            className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] focus:outline-none focus:border-[#4B0F0F]"
          >
            <option value="">Any BHK / Budget (Optional)</option>
            {configOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="text-xs text-[#BA1A1A] bg-[#FFDAD6]/40 border border-[#BA1A1A]/30 rounded-lg px-3 py-2"
        >
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        data-testid={`${testId}-submit`}
        className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs sm:text-[13px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 shadow-sm transition-colors disabled:opacity-60 cursor-pointer"
      >
        <span>{submitting ? submittingLabel : ctaLabel}</span>
        <ArrowRight className="w-4 h-4 text-[#D9B36C] shrink-0" />
      </button>

      {helperText && (
        <p className="text-[11px] text-center text-[#544341]">{helperText}</p>
      )}
    </form>
  );
}
