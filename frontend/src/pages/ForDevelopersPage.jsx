import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronDown,
  Globe2,
  LineChart,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Target,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import Seo from "@/components/Seo";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  getOrganizationSchema,
} from "@/lib/seoConfig";
import { validatePhoneNumber } from "@/lib/contextualWhatsApp";
import api, { extractApiErrorMessage } from "@/lib/api";
import {
  EMAIL,
  OFFICE_ADDRESS_LINES,
  PHONE_DISPLAY,
  PHONE_E164,
  RERA_REGISTRATION,
  whatsappLink,
} from "@/lib/site";
import {
  FOR_DEVELOPERS_DATA,
  FOR_DEVELOPERS_SEO,
} from "@/data/forDevelopersData";
import { useSetPageLeadContext } from "@/context/ContextualLeadContext";

const SERVICE_ICONS = [ShieldCheck, Target, Users, Globe2, LineChart];

export default function ForDevelopersPage() {
  const [openFaq, setOpenFaq] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [companyProject, setCompanyProject] = useState("");
  const [mandateScope, setMandateScope] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useSetPageLeadContext({
    locationName: "Kolkata Developer Mandates (B2B)",
  });

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "For Developers", path: "/for-developers" },
  ];

  const b2bWaHref = whatsappLink(
    "Hi Astittva Team, we would like to discuss a real estate project marketing / sales mandate in Kolkata."
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg("");

    const cleanName = name.trim();
    const cleanPhone = phone.trim();
    const cleanCompany = companyProject.trim();

    if (cleanName.length < 2) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (!validatePhoneNumber(cleanPhone)) {
      setErrorMsg(
        "Enter a valid Indian (10-digit) or international (+1, +971, +44) phone / WhatsApp number."
      );
      return;
    }
    if (cleanCompany.length < 2) {
      setErrorMsg("Please enter your Company or Project Name.");
      return;
    }

    const pageUrl = typeof window !== "undefined" ? window.location.href : "";
    const pageTitle =
      typeof document !== "undefined"
        ? document.title
        : FOR_DEVELOPERS_SEO.title;

    setSubmitting(true);
    try {
      await api.post("/leads/property", {
        name: cleanName,
        phone: cleanPhone,
        email: "",
        propertyId: "",
        propertyName: cleanCompany,
        location: "Kolkata",
        locationName: "Kolkata",
        leadType: "Developer Mandate B2B Inquiry",
        budget: mandateScope || "Developer Mandate",
        ctaSource: "for_developers_b2b",
        source: "for_developers_b2b",
        pageUrl,
        pageTitle,
        message: [
          `B2B Mandate Inquiry`,
          `Company/Project: ${cleanCompany}`,
          mandateScope ? `Scope: ${mandateScope}` : "",
          pageUrl ? `URL: ${pageUrl}` : "",
        ]
          .filter(Boolean)
          .join(" | "),
      });
      setSubmitted(true);
      setName("");
      setPhone("");
      setCompanyProject("");
      toast.success(
        "Developer mandate inquiry received! Our leadership team will reach out shortly."
      );
    } catch (err) {
      const msg = extractApiErrorMessage(
        err,
        "Unable to submit right now. Please tap WhatsApp or Call +91 92303 74700."
      );
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="for-developers-page"
      className="min-h-screen bg-[#FFF8F4] text-[#201B15] pt-24 sm:pt-28 pb-24"
    >
      <Seo
        title={FOR_DEVELOPERS_SEO.title}
        description={FOR_DEVELOPERS_SEO.description}
        path={FOR_DEVELOPERS_SEO.path}
        schema={[
          getOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbs),
          buildFaqSchema(FOR_DEVELOPERS_DATA.faqs),
        ]}
      />

      {/* HERO + B2B FORM */}
      <section className="bg-gradient-to-br from-[#31070C] via-[#450C13] to-[#260508] text-[#FFF8EF] py-12 sm:py-16 border-b border-[#D9B36C]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            data-nosnippet=""
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-[#FAEFE5]/75 mb-6"
          >
            <Link
              to="/"
              className="hover:text-[#F2D49A] inline-flex items-center min-h-[44px] px-1"
            >
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F2D49A] font-medium px-1">
              For Developers
            </span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#F2D49A]">
                <BadgeCheck className="w-4 h-4 shrink-0" />
                <span>{FOR_DEVELOPERS_DATA.eyebrow}</span>
              </div>

              <h1 className="font-serif-display text-3xl sm:text-5xl font-semibold text-white leading-[1.12]">
                {FOR_DEVELOPERS_DATA.h1}
              </h1>

              <p className="text-sm sm:text-base text-[#FAEFE5]/90 leading-relaxed max-w-2xl">
                {FOR_DEVELOPERS_DATA.lead}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl bg-white/10 border border-[#D9B36C]/30 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-[#F2D49A] font-bold">
                    WBRERA Registered
                  </div>
                  <div className="text-sm font-semibold text-white mt-1">
                    {RERA_REGISTRATION.number}
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 border border-[#D9B36C]/30 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-[#F2D49A] font-bold">
                    Headquarters
                  </div>
                  <div className="text-sm font-semibold text-white mt-1">
                    PS IXL, New Town
                  </div>
                </div>
                <div className="rounded-xl bg-white/10 border border-[#D9B36C]/30 p-4">
                  <div className="text-[11px] uppercase tracking-wider text-[#F2D49A] font-bold">
                    Coverage
                  </div>
                  <div className="text-sm font-semibold text-white mt-1">
                    6 Kolkata Corridors
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={b2bWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] text-[#111] text-xs font-extrabold uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp Mandate Desk</span>
                </a>
                <a
                  href={`tel:${PHONE_E164}`}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg border border-[#D9B36C]/60 bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#F2D49A] shrink-0" />
                  <span>Call {PHONE_DISPLAY}</span>
                </a>
              </div>
            </div>

            {/* B2B Inquiry Card */}
            <div className="lg:col-span-5 bg-white text-[#201B15] rounded-2xl border border-[#D9B36C]/60 p-6 sm:p-7 shadow-2xl">
              <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#DAC1BF]">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A501C]">
                    Developer Mandate Desk
                  </span>
                  <h2 className="font-serif-display text-2xl font-semibold text-[#2C0002]">
                    Discuss a Project Mandate
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded bg-[#FDF2E7] border border-[#D9B36C] text-[10px] font-bold text-[#4B0F0F]">
                  WBRERA Verified
                </span>
              </div>

              {submitted ? (
                <div
                  data-nosnippet=""
                  data-testid="for-developers-b2b-success"
                  className="p-5 rounded-xl bg-[#FDF2E7] border border-[#DAC1BF] space-y-3"
                >
                  <div className="flex items-start gap-2.5 text-[#15803D]">
                    <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-sm text-[#201B15]">
                        Mandate Inquiry Received
                      </h3>
                      <p className="text-xs text-[#544341] mt-1 leading-relaxed">
                        Our mandate leadership team at PS IXL, New Town will contact you shortly with sample campaign plans and velocity benchmarks.
                      </p>
                    </div>
                  </div>
                  <a
                    href={b2bWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Connect Instantly on WhatsApp →</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="w-full min-h-[44px] px-4 py-2 rounded-lg border border-[#DAC1BF] bg-white text-xs font-semibold text-[#4B0F0F] cursor-pointer"
                  >
                    Submit Another Project
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  data-nosnippet=""
                  data-testid="for-developers-b2b-form"
                  className="space-y-3.5"
                >
                  <div>
                    <label
                      htmlFor="b2b-name"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
                    >
                      Your Name <span className="text-[#8A501C]">*</span>
                    </label>
                    <input
                      id="b2b-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rajesh Poddar / Sales Head"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] placeholder:text-[#877270] focus:outline-none focus:border-[#4B0F0F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="b2b-phone"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
                    >
                      Phone / WhatsApp <span className="text-[#8A501C]">*</span>
                    </label>
                    <input
                      id="b2b-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98300 00000"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] placeholder:text-[#877270] focus:outline-none focus:border-[#4B0F0F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="b2b-company"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
                    >
                      Company / Project Name{" "}
                      <span className="text-[#8A501C]">*</span>
                    </label>
                    <input
                      id="b2b-company"
                      type="text"
                      required
                      value={companyProject}
                      onChange={(e) => setCompanyProject(e.target.value)}
                      placeholder="e.g. ABC Developers — New Town Phase II"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] placeholder:text-[#877270] focus:outline-none focus:border-[#4B0F0F]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="b2b-scope"
                      className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5"
                    >
                      Mandate Scope{" "}
                      <span className="font-normal text-[#877270] normal-case">
                        (Optional)
                      </span>
                    </label>
                    <select
                      id="b2b-scope"
                      value={mandateScope}
                      onChange={(e) => setMandateScope(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg text-[#201B15] focus:outline-none focus:border-[#4B0F0F]"
                    >
                      <option value="">Select Engagement Model</option>
                      <option value="Exclusive / Sole Selling Mandate">
                        Exclusive / Sole Selling Mandate
                      </option>
                      <option value="Digital Marketing + Lead Generation">
                        Digital Marketing + Lead Generation
                      </option>
                      <option value="Site-Visit & Calling Operations">
                        Site-Visit &amp; Calling Operations
                      </option>
                      <option value="NRI & HNI Buyer Outreach">
                        NRI &amp; HNI Buyer Outreach
                      </option>
                    </select>
                  </div>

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
                    data-testid="for-developers-b2b-submit"
                    className="w-full min-h-[48px] px-4 py-3 rounded-lg bg-[#4B0F0F] hover:bg-[#31070C] text-white text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {submitting
                        ? "Sending Mandate Brief..."
                        : "Request Developer Mandate Deck"}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#D9B36C] shrink-0" />
                  </button>

                  <div className="pt-2 grid grid-cols-2 gap-2">
                    <a
                      href={b2bWaHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3 py-2 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={`tel:${PHONE_E164}`}
                      className="min-h-[44px] px-3 py-2 rounded-lg border border-[#DAC1BF] bg-[#FFF8F4] hover:bg-[#FDF2E7] text-[#2C0002] text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#8A501C] shrink-0" />
                      <span>{PHONE_DISPLAY}</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES FOR BUILDERS & DEVELOPERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="max-w-3xl mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8A501C]">
            Full-Stack Real Estate Sales &amp; Marketing
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2C0002] mt-2">
            Services Built for Kolkata Builders &amp; Developers
          </h2>
          <p className="text-sm sm:text-base text-[#544341] mt-3 leading-relaxed">
            From early launch pricing strategy to dedicated site-visit desks, we align marketing spend directly with qualified site inspections and unit bookings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FOR_DEVELOPERS_DATA.services.map((svc, idx) => {
            const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
            return (
              <article
                key={svc.title}
                className="bg-white rounded-2xl border border-[#DAC1BF] p-6 shadow-xs flex flex-col gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FDF2E7] border border-[#D9B36C]/50 flex items-center justify-center text-[#4B0F0F]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[#2C0002]">
                  {svc.title}
                </h3>
                <p className="text-sm text-[#544341] leading-relaxed">
                  {svc.detail}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* CORRIDORS COVERED & TRACK RECORD */}
      <section className="bg-[#FDF2E7] border-y border-[#DAC1BF] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8A501C]">
              Corridor Intelligence &amp; Track Record
            </span>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2C0002]">
              Active Buyer Pipelines Across 6 Growth Corridors
            </h2>
            <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
              From our New Town office at {OFFICE_ADDRESS_LINES.join(", ")}, our advisory teams guide verified end-users and NRI investors across Kolkata&apos;s highest-velocity residential hubs.
            </p>
            <div className="pt-2 space-y-2 text-xs text-[#544341]">
              <p className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#8A501C] shrink-0" />
                <span>{RERA_REGISTRATION.displayFull}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#8A501C] shrink-0" />
                <span>PS IXL Building, Biswa Bangla Sarani, New Town</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#8A501C] shrink-0" />
                <span>Direct Desk: {PHONE_DISPLAY} • {EMAIL}</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {FOR_DEVELOPERS_DATA.corridors.map((corridor) => (
              <div
                key={corridor}
                className="bg-white rounded-xl border border-[#DAC1BF] p-4 flex items-center gap-3 shadow-2xs"
              >
                <CheckCircle2 className="w-5 h-5 text-[#8A501C] shrink-0" />
                <span className="text-sm font-semibold text-[#201B15]">
                  {corridor}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#8A501C]">
            Developer Partnership FAQs
          </span>
          <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#2C0002] mt-2">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3.5">
          {FOR_DEVELOPERS_DATA.faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-xl border border-[#DAC1BF] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[56px] px-5 py-4 text-left flex items-center justify-between gap-4 font-serif-display text-lg font-semibold text-[#2C0002] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#8A501C] shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`px-5 pb-5 text-sm text-[#544341] leading-relaxed ${
                    isOpen ? "block" : "hidden"
                  }`}
                >
                  {faq.a}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
