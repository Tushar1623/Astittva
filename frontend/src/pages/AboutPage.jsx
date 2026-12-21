import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import {
  Award,
  ShieldCheck,
  Compass,
  Users,
  Mail,
  Phone,
  MapPin,
  ArrowRight,
  MessageCircle,
  Check,
  Loader2,
  Clock,
  BadgeCheck,
} from "lucide-react";
import api, { extractApiErrorMessage } from "@/lib/api";
import { toast } from "sonner";
import { whatsappLink, PHONE_DISPLAY, EMAIL, RERA_REGISTRATION } from "@/lib/site";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema, getOrganizationSchema } from "@/lib/seoConfig";
import ClientReviewsSection from "@/components/ClientReviewsSection";

const LOCALITIES = [
  "New Town",
  "Rajarhat",
  "Kolkata (City)",
  "Salt Lake",
  "Alipore",
  "Ballygunge",
  "Other",
];
const PURPOSES = ["Self-Use", "Investment", "Rental Income", "Resale / Flip", "Diversification"];
const PROPERTY_TYPES = [
  "Residential — Luxury",
  "Residential — Premium",
  "Villa / Standalone",
  "Apartment",
  "Commercial",
  "Plot / Land",
];
const BUDGETS = ["Under ₹50 L", "₹50 L – ₹1 Cr", "₹1 – 3 Cr", "₹3 – 5 Cr", "₹5 Cr+"];
const TIMELINES = [
  "Immediate (< 30 days)",
  "1 – 3 months",
  "3 – 6 months",
  "6 – 12 months",
  "Just exploring",
];

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Integrity",
    body: "Transparent advice. Always. Even when it costs us a transaction.",
  },
  {
    icon: Award,
    title: "Craftsmanship",
    body: "We partner only with builders who treat construction as artistry.",
  },
  {
    icon: Compass,
    title: "Foresight",
    body: "We don't sell what's hot. We surface what will compound.",
  },
  {
    icon: Users,
    title: "Stewardship",
    body: "Long after the deal closes, we remain accountable to outcomes.",
  },
];

const initialForm = {
  name: "",
  email: "",
  phone: "",
  preferred_locality: "",
  investment_purpose: "",
  property_type: "",
  budget: "",
  timeline: "",
  message: "",
};

export default function AboutPage({ scrollToContact = false }) {
  const location = useLocation();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    if (scrollToContact || location.hash === "#contact" || location.pathname === "/contact") {
      setTimeout(() => {
        const el = document.getElementById("contact");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, [scrollToContact, location.hash, location.pathname]);

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");
    try {
      await api.post("/leads/property", {
        name: form.name,
        phone: form.phone,
        email: form.email,
        propertyId: "",
        propertyName: form.property_type || "Private Property Consultation",
        location: form.preferred_locality || "Kolkata",
        leadType: "Book Consultation",
        message: form.message,
        source: "about-contact-page",
        budget: form.budget,
        timeline: form.timeline,
        investment_purpose: form.investment_purpose,
        ...form,
        interest: form.property_type,
      });
      setSubmitted(true);
      setForm(initialForm);
      toast.success("Enquiry received. An Astittva advisor will connect shortly.");
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Submission failed. Please try again.");
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const isContactRoute = location.pathname === "/contact" || scrollToContact;

  const pageTitle = isContactRoute
    ? "Contact Astittva Marketing | Property Advisory Kolkata"
    : "About Astittva Marketing | Property Consultants in Kolkata";

  const pageDescription = isContactRoute
    ? "Contact Astittva Marketing for real estate advisory in Kolkata, New Town and Rajarhat. Schedule a consultation with our experienced property consultants."
    : "Learn about Astittva Marketing, trusted real estate advisory in Kolkata. Expert guidance for residential purchases and investments across New Town and Rajarhat.";

  const pagePath = isContactRoute ? "/contact" : "/about";

  const breadcrumbs = isContactRoute
    ? [
        { name: "Home", path: "/" },
        { name: "Contact", path: "/contact" },
      ]
    : [
        { name: "Home", path: "/" },
        { name: "About", path: "/about" },
      ];

  return (
    <div data-testid="about-page" className="bg-[#FFF8F4] text-[#201B15]">
      <Seo
        title={pageTitle}
        description={pageDescription}
        path={pagePath}
        schema={[getOrganizationSchema(), buildBreadcrumbSchema(breadcrumbs)]}
      />

      {/* ===================== EDITORIAL HEADER ===================== */}
      <section className="pt-28 sm:pt-32 pb-12 sm:pb-16 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="max-w-3xl flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#C9854C]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A501C]">
                  {isContactRoute ? "Contact Astittva" : "About Astittva"}
                </span>
              </div>

              <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[48px] lg:leading-[1.12] font-semibold text-[#201B15] tracking-tight">
                {isContactRoute
                  ? "Connect with Kolkata's Luxury Real Estate Consultants"
                  : "About Astittva Marketing — Find Your Astittva. Build Your Legacy."}
              </h1>

              <p className="text-sm sm:text-base text-[#544341] leading-relaxed max-w-2xl">
                {isContactRoute
                  ? "Schedule a private consultation with our Kolkata property advisory team. Whether inquiring about residences in New Town, Rajarhat, or EM Bypass, we are here to guide your real estate journey."
                  : "Astittva Marketing is Kolkata's premier luxury real estate advisory firm. We curate verified residential and investment opportunities across New Town, Rajarhat, EM Bypass, and South Kolkata with uncompromising diligence."}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-3 shrink-0">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#FDF2E7] border border-[#DAC1BF] text-xs font-mono text-[#2C0002]">
                <BadgeCheck className="w-4 h-4 text-[#8A501C]" />
                <span>{RERA_REGISTRATION.displayFull}</span>
              </div>
              {!isContactRoute && (
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===================== MISSION & VISION ===================== */}
      <section className="py-12 sm:py-16 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          <article className="bg-white rounded-xl border border-[#DAC1BF] p-6 sm:p-8 flex flex-col gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              Purpose
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15]">
              Our Mission
            </h2>
            <p className="text-sm sm:text-base text-[#201B15] leading-relaxed">
              At Astittva, our mission is to help buyers and investors make confident real estate decisions through verified properties, expert consultation, and trusted guidance.
            </p>
            <p className="text-sm text-[#544341] leading-relaxed">
              We believe a property purchase is far more than a transaction — it&apos;s the foundation of a family&apos;s future or a portfolio&apos;s resilience. Every relationship we build starts with that gravity in mind.
            </p>
          </article>

          <article className="bg-white rounded-xl border border-[#DAC1BF] p-6 sm:p-8 flex flex-col gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              Direction
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15]">
              Our Vision
            </h2>
            <p className="text-sm sm:text-base text-[#201B15] leading-relaxed">
              We are building a growing real estate network across Greater Kolkata, West Bengal, India, and global investment destinations — without ever diluting the personal trust that defines us.
            </p>
            <p className="text-sm text-[#544341] leading-relaxed">
              From a single advisory office in New Town to a transnational platform — our roadmap is deliberate, our standards uncompromising.
            </p>
          </article>
        </div>
      </section>

      {/* ===================== FOUR PILLARS / VALUES ===================== */}
      <section className="py-12 sm:py-16 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-8 sm:mb-10 flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              Our Values
            </span>
            <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
              The four pillars of how we work.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {VALUES.map((v) => (
              <div
                key={v.title}
                className="bg-white rounded-xl border border-[#DAC1BF] hover:border-[#8A501C] transition-colors p-5 sm:p-6 flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FDF2E7] border border-[#DAC1BF] flex items-center justify-center text-[#8A501C]">
                  <v.icon className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="font-serif-display text-xl font-semibold text-[#201B15]">
                  {v.title}
                </h3>
                <p className="text-sm text-[#544341] leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== CLIENT REVIEWS & SUCCESS STORIES ===================== */}
      <ClientReviewsSection variant="white" />

      {/* ===================== INTEGRATED CONTACT & CONSULTATION ===================== */}
      <section
        id="contact"
        data-testid="about-contact-section"
        className="py-12 sm:py-16 lg:py-20 bg-[#FDF2E7]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT SIDE — EDITORIAL CONTACT AREA */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#C9854C]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                  Get in Touch
                </span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#201B15]">
                Let&apos;s begin a conversation.
              </h2>
              <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                Whether you are planning a luxury home acquisition, commercial investment, or portfolio diversification, our senior advisors are ready to assist.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-white border border-[#DAC1BF] flex flex-col gap-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#8A501C] uppercase tracking-wider">
                    Office
                  </span>
                  <p className="text-sm text-[#201B15] leading-relaxed mt-0.5">
                    PS IXL Building, 5th Floor, Room 511
                    <br />
                    Biswa Bangla Sarani, Atghara, New Town
                    <br />
                    Kolkata, West Bengal 700136, India
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DAC1BF]">
                <Phone className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#8A501C] uppercase tracking-wider">
                    Phone
                  </span>
                  <a
                    href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
                    className="text-base font-semibold text-[#2C0002] tabular-nums hover:underline mt-0.5"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DAC1BF]">
                <Mail className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#8A501C] uppercase tracking-wider">
                    Email
                  </span>
                  <a
                    href={`mailto:${EMAIL}`}
                    className="text-sm sm:text-base font-semibold text-[#2C0002] hover:underline break-all mt-0.5"
                  >
                    {EMAIL}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 pt-3 border-t border-[#DAC1BF]">
                <Clock className="w-5 h-5 text-[#2C0002] shrink-0 mt-0.5" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#8A501C] uppercase tracking-wider">
                    Consultation Hours
                  </span>
                  <p className="text-sm text-[#544341] mt-0.5">
                    Mon – Sat · 10:00 AM – 7:00 PM IST
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={whatsappLink("Hi Astittva, I'd like to schedule a consultation.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat With Our Advisor</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE — CONSULTATION FORM */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 rounded-2xl bg-white border border-[#DAC1BF]">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                data-testid="contact-thank-you"
                className="py-6 flex flex-col gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-[#1B6B46]/10 border border-[#1B6B46]/25 text-[#1B6B46] flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#201B15]">
                  Request received.
                </h3>
                <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                  Our property advisor will be in touch shortly with verified opportunities tailored to your brief.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={whatsappLink("Hi Astittva, I just submitted a consultation request.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat With Our Advisor</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex items-center justify-center px-5 py-3 rounded border border-[#DAC1BF] hover:border-[#8A501C] text-xs sm:text-sm font-semibold text-[#2C0002] transition-colors cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-5" data-testid="contact-form">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                    Your Details
                  </span>
                  <h3 className="font-serif-display text-[22px] sm:text-2xl font-semibold text-[#201B15]">
                    Tell us what you&apos;re looking for.
                  </h3>
                  <p className="text-sm text-[#544341]">
                    Share a few details and our property advisor will help you find the right opportunity.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Full Name</span>
                    <input
                      required
                      data-testid="contact-name"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={(e) => set("name", e.target.value)}
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Phone Number</span>
                    <input
                      required
                      type="tel"
                      data-testid="contact-phone"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                      placeholder="+91 98300 00000"
                      value={form.phone}
                      onChange={(e) => set("phone", e.target.value)}
                    />
                  </label>
                  <label className="sm:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Email Address</span>
                    <input
                      required
                      type="email"
                      data-testid="contact-email"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={(e) => set("email", e.target.value)}
                    />
                  </label>
                </div>

                <div className="pt-2">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xs font-semibold tracking-wider uppercase text-[#8A501C]">
                      Investment Brief
                    </span>
                    <div className="h-px flex-1 bg-[#DAC1BF]" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Preferred Locality</span>
                      <select
                        data-testid="contact-locality"
                        className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                        value={form.preferred_locality}
                        onChange={(e) => set("preferred_locality", e.target.value)}
                      >
                        <option value="">Select locality</option>
                        {LOCALITIES.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Investment Purpose</span>
                      <select
                        data-testid="contact-purpose"
                        className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                        value={form.investment_purpose}
                        onChange={(e) => set("investment_purpose", e.target.value)}
                      >
                        <option value="">Select purpose</option>
                        {PURPOSES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Property Type</span>
                      <select
                        data-testid="contact-property-type"
                        className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                        value={form.property_type}
                        onChange={(e) => set("property_type", e.target.value)}
                      >
                        <option value="">Select type</option>
                        {PROPERTY_TYPES.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Budget</span>
                      <select
                        data-testid="contact-budget"
                        className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                        value={form.budget}
                        onChange={(e) => set("budget", e.target.value)}
                      >
                        <option value="">Select budget</option>
                        {BUDGETS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="sm:col-span-2 flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Timeline to Purchase</span>
                      <select
                        data-testid="contact-timeline"
                        className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                        value={form.timeline}
                        onChange={(e) => set("timeline", e.target.value)}
                      >
                        <option value="">Select timeline</option>
                        {TIMELINES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#201B15]">
                    Message / Specific Requirements (Optional)
                  </span>
                  <textarea
                    rows={3}
                    data-testid="contact-message"
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    value={form.message}
                    onChange={(e) => set("message", e.target.value)}
                    placeholder="Share any preferred developers, unit configurations, or timing constraints..."
                  />
                </label>

                {errorMsg && (
                  <div
                    data-testid="contact-error"
                    className="text-[#BA1A1A] text-xs font-medium border border-[#BA1A1A]/30 bg-[#FFDAD6]/40 rounded px-4 py-2.5"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="contact-submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Consultation Request</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <span className="text-xs text-[#544341]">
                    100% Confidential · Direct Expert Advisory
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
