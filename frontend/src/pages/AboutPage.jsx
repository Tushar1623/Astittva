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
  Clock,
  BadgeCheck,
} from "lucide-react";
import { whatsappLink, PHONE_DISPLAY, EMAIL, RERA_REGISTRATION } from "@/lib/site";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema, getOrganizationSchema } from "@/lib/seoConfig";
import ClientReviewsSection from "@/components/ClientReviewsSection";
import MicroLeadForm from "@/components/MicroLeadForm";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";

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

export default function AboutPage({ scrollToContact = false }) {
  const location = useLocation();

  useEffect(() => {
    if (scrollToContact || location.hash === "#contact" || location.pathname === "/contact") {
      setTimeout(() => {
        const el = document.getElementById("contact");
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 150);
    }
  }, [scrollToContact, location.hash, location.pathname]);

  const isContactRoute = location.pathname === "/contact" || scrollToContact;

  const pageTitle = isContactRoute
    ? "Contact Astittva Marketing | Property Advisory Kolkata"
    : "About Astittva Marketing | Property Consultants in Kolkata";

  const pageDescription = isContactRoute
    ? "Contact Astittva Marketing in New Town, Kolkata. Get verified project price sheets, 30-year EC checks & free site visits across RERA flats."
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
                  ? "Compare WBRERA-verified Kolkata residences, request direct builder price sheets, or arrange a free accompanied site visit with our New Town desk."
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
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <span>Get Price Sheet</span>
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
                    Advisory Desk Hours
                  </span>
                  <p className="text-sm text-[#544341] mt-0.5">
                    Mon – Sat · 10:00 AM – 7:00 PM IST
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <a
                  href={whatsappLink("Hi Astittva, please share verified Kolkata price sheets & site-visit slots.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#15803D] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp for Price Sheet</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE — STREAMLINED 2-FIELD MICRO LEAD FORM */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 rounded-2xl bg-white border border-[#DAC1BF]">
            <div className="flex flex-col gap-1 mb-5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Direct Price Sheets &amp; Free Site Visits
              </span>
              <h3 className="font-serif-display text-[22px] sm:text-2xl font-semibold text-[#201B15]">
                Get Brochure, Floor Plans &amp; Best Developer Pricing
              </h3>
              <p className="text-sm text-[#544341]">
                Share your name and WhatsApp / phone number — we reply quickly with curated WBRERA-verified options.
              </p>
            </div>
            <MicroLeadForm
              idPrefix="contact-micro"
              testId="contact-form"
              ctaLabel="Get Brochure & Price Sheet (WhatsApp)"
              source={isContactRoute ? "contact_page_micro_form" : "about_page_micro_form"}
              leadType="Direct Price Sheet & Site Visit"
              contextTitle="Kolkata WBRERA Homes"
              contextLocation="Kolkata"
              whatsappMessage="Hi Astittva, please send direct builder price sheets, floor plans & free site-visit availability."
              helperText="0% Primary Buyer Brokerage • WBRERA/A/NOR/2026/001132"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
