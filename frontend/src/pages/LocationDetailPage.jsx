import { useEffect, useState, useMemo } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import {
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  ChevronDown,
  Train,
  CheckCircle2,
  Phone,
  Stethoscope,
  GraduationCap,
  Hotel,
  ShoppingBag,
  Compass,
  Sparkles,
} from "lucide-react";

import Seo from "@/components/Seo";
import PropertyCard from "@/components/PropertyCard";
import LuxImage from "@/components/LuxImage";
import DesktopStickyLeadCard from "@/components/DesktopStickyLeadCard";
import { LOCATIONS_DATA } from "@/data/locationsData";
import { buildBreadcrumbSchema, buildFaqSchema, SITE_URL } from "@/lib/seoConfig";
import seedProperties from "@/data/seedProperties.json";
import { PHONE_DISPLAY } from "@/lib/site";
import api from "@/lib/api";

export default function LocationDetailPage({ locationKey }) {
  const { slug } = useParams();
  const activeSlug = locationKey || slug;
  const locationData = LOCATIONS_DATA[activeSlug];

  const [openFaq, setOpenFaq] = useState(0);
  const [properties, setProperties] = useState(() => {
    try {
      const cached = localStorage.getItem("astitva_cache_properties");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return Array.isArray(seedProperties) ? seedProperties : [];
  });

  // Fetch fresh properties in background
  useEffect(() => {
    let mounted = true;
    api
      .get("/properties?limit=100")
      .then((res) => {
        if (mounted && Array.isArray(res.data) && res.data.length > 0) {
          setProperties(res.data);
          try {
            localStorage.setItem("astitva_cache_properties", JSON.stringify(res.data));
          } catch {}
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  // Filter properties matching this location
  const matchingProperties = useMemo(() => {
    if (!locationData) return [];
    const all = properties || [];

    // 1. First priority: explicitly featured IDs
    const featured = (locationData.featuredPropertyIds || [])
      .map((id) => all.find((p) => String(p.id) === String(id) || String(p._id) === String(id)))
      .filter(Boolean);

    // 2. Second priority: keyword matching in location, project_name, or description
    const keywords = locationData.propertyFilterKeywords || [];
    const matchedByKeyword = all.filter((p) => {
      if (featured.some((f) => f.id === p.id)) return false;
      const haystack = `${p.location || ""} ${p.city || ""} ${p.project_name || ""} ${p.description || ""}`.toLowerCase();
      return keywords.some((kw) => haystack.includes(kw.toLowerCase()));
    });

    const combined = [...featured, ...matchedByKeyword];
    return combined.length > 0 ? combined.slice(0, 6) : all.slice(0, 3);
  }, [locationData, properties]);

  if (!locationData) {
    return <Navigate to="/properties" replace />;
  }

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Locations", path: "/properties" },
    { name: locationData.name, path: `/locations/${locationData.slug}` },
  ];

  const breadcrumbSchema = buildBreadcrumbSchema(breadcrumbs);
  const faqSchema = buildFaqSchema(locationData.faqs);

  const placeSchema = {
    "@context": "https://schema.org",
    "@type": "Place",
    name: locationData.fullName,
    description: locationData.seoDescription,
    url: `${SITE_URL}/locations/${locationData.slug}`,
    containedInPlace: {
      "@type": "AdministrativeArea",
      name: "Kolkata, West Bengal, India",
    },
  };

  return (
    <div className="bg-[#FFF8F4] text-[#201B15] min-h-screen pt-[72px]">
      <Seo
        title={locationData.seoTitle}
        description={locationData.seoDescription}
        path={`/locations/${locationData.slug}`}
        image={locationData.heroImage}
        schema={[breadcrumbSchema, faqSchema, placeSchema]}
      />

      {/* ===================== HERO SECTION ===================== */}
      <section className="relative min-h-[580px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#1a0e10]">
        {/* Background Image with responsive WebP + eager priority */}
        <div className="absolute inset-0 z-0">
          <LuxImage
            src={locationData.heroImage}
            alt={locationData.fullName}
            eager={true}
            width={1400}
            height={640}
            className="w-full h-full object-cover object-center opacity-40 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#2C0002]/95 via-[#2C0002]/85 to-[#2C0002]/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2C0002] via-transparent to-black/40" />
        </div>

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16 py-20 w-full">
          {/* Breadcrumb row */}
          <nav data-nosnippet="" aria-label="Breadcrumbs" className="flex items-center gap-2 text-xs text-white/60 mb-6">
            <Link to="/" className="hover:text-copper transition">Home</Link>
            <span>/</span>
            <Link to="/properties" className="hover:text-copper transition">Locations</Link>
            <span>/</span>
            <span className="text-copper font-medium">{locationData.name}</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-copper/20 border border-copper/35 text-white text-[10px] tracking-[0.3em] uppercase font-medium mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-copper animate-pulse" />
              {locationData.badge}
            </div>

            <h1 className="font-serif-display text-white text-3xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-[-0.02em] mb-6">
              {locationData.headline}
            </h1>

            <p className="text-white/85 text-base sm:text-lg leading-[1.75] font-light max-w-2xl mb-8">
              {locationData.tagline}. Discover handpicked residential developments, market trends, and expert property advisory with Astittva Marketing.
            </p>

            {/* Quick action buttons */}
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#available-properties"
                className="btn-primary inline-flex items-center gap-2 px-7 py-3.5"
              >
                View Available Properties <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#advisory-contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 text-xs tracking-[0.25em] uppercase font-semibold text-white bg-white/10 hover:bg-white hover:text-[#201B15] border border-white/40 transition-all duration-300"
              >
                Book Locality Consultation
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== QUICK STATS STRIP ===================== */}
      <section className="relative border-y border-[#DAC1BF] bg-[#FDF2E7] py-6 sm:py-8">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            {locationData.quickStats.map((stat, i) => (
              <div key={i} className="flex flex-col border-l-2 border-copper/50 pl-4">
                <span className="text-[10px] sm:text-[11px] tracking-[0.25em] uppercase text-[#544341] font-medium">
                  {stat.label}
                </span>
                <span className="font-serif-display text-xl sm:text-2xl lg:text-3xl text-[#201B15] font-semibold mt-1">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== 2-COLUMN DESKTOP BODY + STICKY LEAD CARD ===================== */}
      <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-8 min-w-0 space-y-16">
            {/* LOCALITY OVERVIEW */}
            <section>
              <div>
                <div className="eyebrow-line mb-6">
                  <span className="text-[10px] tracking-[0.45em] uppercase text-[#544341]">
                    Locality Intelligence
                  </span>
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl lg:text-5xl text-[#201B15] leading-[1.12] mb-6">
                  A Strategic Address in Kolkata&apos;s Urban Landscape
                </h2>
                {locationData.overview.map((para, i) => (
                  <p key={i} className="text-[#544341] text-base sm:text-lg leading-[1.8] mb-5 font-light">
                    {para}
                  </p>
                ))}

                <div className="mt-8 pt-8 border-t border-[#DAC1BF] flex flex-wrap gap-6 text-sm text-[#544341]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-copper shrink-0" />
                    <span>100% WBRERA Verified Projects</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-copper shrink-0" />
                    <span>Dedicated Area Specialists</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-copper shrink-0" />
                    <span>Comprehensive Title Due Diligence</span>
                  </div>
                </div>
              </div>

              {/* Micro-Market Investment Matrix */}
              <div className="mt-8 bg-white rounded-xl border border-[#DAC1BF] p-7 sm:p-8 shadow-xs">
                <div className="text-[10px] tracking-[0.35em] uppercase text-copper font-semibold mb-2">
                  2026 Micro-Market Matrix
                </div>
                <h3 className="font-serif-display text-2xl text-[#201B15] mb-6">
                  {locationData.name} Investment Benchmark
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div className="p-4 rounded-lg bg-[#FFF8F4] border border-[#DAC1BF]/70">
                    <div className="text-[#666] text-xs">Starting Capital</div>
                    <div className="font-semibold text-[#201B15] mt-1">{locationData.startingPrice}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#FFF8F4] border border-[#DAC1BF]/70">
                    <div className="text-[#666] text-xs">Avg Price Range</div>
                    <div className="font-semibold text-[#201B15] mt-1">{locationData.avgSqftRate}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#FFF8F4] border border-[#DAC1BF]/70">
                    <div className="text-[#666] text-xs">Expected Rental Yield</div>
                    <div className="font-semibold text-emerald-700 mt-1">{locationData.rentalYield}</div>
                  </div>
                  <div className="p-4 rounded-lg bg-[#FFF8F4] border border-[#DAC1BF]/70">
                    <div className="text-[#666] text-xs">Historical Capital Growth</div>
                    <div className="font-semibold text-copper mt-1">{locationData.appreciationRate}</div>
                  </div>
                </div>
              </div>
            </section>

            {/* CONNECTIVITY & INFRASTRUCTURE */}
            <section className="p-6 sm:p-8 rounded-2xl bg-[#FDF2E7] border border-[#DAC1BF]">
              <div className="max-w-2xl mb-8">
                <div className="eyebrow-line mb-4">
                  <span className="text-[10px] tracking-[0.45em] uppercase text-[#544341]">
                    Transit & Arteries
                  </span>
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#201B15] leading-[1.12]">
                  Connectivity &amp; Infrastructure Radar
                </h2>
                <p className="mt-3 text-[#555] text-sm sm:text-base leading-relaxed">
                  Strategic transit corridors, upcoming metro expansions, and express boulevards that anchor long-term capital value in {locationData.name}.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {locationData.connectivity.map((conn, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-xl border border-[#DAC1BF] p-6 hover:border-copper transition-all shadow-xs"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-copper/10 border border-copper/30 flex items-center justify-center shrink-0">
                        <Train className="w-5 h-5 text-copper" />
                      </div>
                      <div>
                        <h3 className="font-serif-display text-lg text-[#201B15] mb-1.5 font-medium">
                          {conn.title}
                        </h3>
                        <p className="text-[#544341] text-sm leading-relaxed font-light">
                          {conn.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* AVAILABLE PROPERTIES SHOWCASE */}
            <section id="available-properties">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                <div>
                  <div className="eyebrow-line mb-4">
                    <span className="text-[10px] tracking-[0.45em] uppercase text-[#544341]">
                      Curated Portfolio
                    </span>
                  </div>
                  <h2 className="font-serif-display text-3xl sm:text-4xl text-[#201B15] leading-[1.12]">
                    Featured Residences in {locationData.name}
                  </h2>
                </div>
                <Link
                  to={`/properties?location=${encodeURIComponent(locationData.name)}`}
                  className="inline-flex items-center gap-2 min-h-[44px] py-2 text-xs tracking-[0.2em] uppercase text-copper hover:text-[#201B15] font-semibold border-b border-copper/40 transition-colors"
                >
                  Explore All {locationData.name} Properties <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {matchingProperties.map((property, idx) => (
                  <PropertyCard
                    key={property.id || property._id || idx}
                    property={property}
                    index={idx}
                    variant="grid"
                  />
                ))}
              </div>
            </section>

            {/* SOCIAL INFRASTRUCTURE */}
            <section className="p-6 sm:p-8 rounded-2xl bg-[#FDF2E7] border border-[#DAC1BF]">
              <div className="max-w-2xl mb-8">
                <div className="eyebrow-line mb-4">
                  <span className="text-[10px] tracking-[0.45em] uppercase text-[#544341]">
                    Social Fabric
                  </span>
                </div>
                <h2 className="font-serif-display text-3xl sm:text-4xl text-[#201B15] leading-[1.12]">
                  Living in {locationData.name}
                </h2>
                <p className="mt-3 text-[#555] text-sm sm:text-base leading-relaxed">
                  Every address we represent is evaluated through the lens of family lifestyle, healthcare accessibility, educational excellence, and elite recreation.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Healthcare */}
                <div className="bg-white rounded-xl border border-[#DAC1BF] p-6 shadow-xs">
                  <div className="flex items-center gap-3 mb-3">
                    <Stethoscope className="w-5 h-5 text-copper" />
                    <h3 className="font-serif-display text-lg text-[#201B15] font-semibold">Super-Specialty Care</h3>
                  </div>
                  <ul className="space-y-2 text-xs text-[#555]">
                    {locationData.socialInfrastructure.healthcare.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-copper mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Education */}
                <div className="bg-white rounded-xl border border-[#DAC1BF] p-6 shadow-xs">
                  <div className="flex items-center gap-3 mb-3">
                    <GraduationCap className="w-5 h-5 text-copper" />
                    <h3 className="font-serif-display text-lg text-[#201B15] font-semibold">Schools &amp; Campuses</h3>
                  </div>
                  <ul className="space-y-2 text-xs text-[#555]">
                    {locationData.socialInfrastructure.education.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-copper mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Hospitality */}
                <div className="bg-white rounded-xl border border-[#DAC1BF] p-6 shadow-xs">
                  <div className="flex items-center gap-3 mb-3">
                    <Hotel className="w-5 h-5 text-copper" />
                    <h3 className="font-serif-display text-lg text-[#201B15] font-semibold">Luxury Hotels &amp; Dining</h3>
                  </div>
                  <ul className="space-y-2 text-xs text-[#555]">
                    {locationData.socialInfrastructure.hospitality.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-copper mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Retail */}
                <div className="bg-white rounded-xl border border-[#DAC1BF] p-6 shadow-xs">
                  <div className="flex items-center gap-3 mb-3">
                    <ShoppingBag className="w-5 h-5 text-copper" />
                    <h3 className="font-serif-display text-lg text-[#201B15] font-semibold">Retail &amp; Leisure</h3>
                  </div>
                  <ul className="space-y-2 text-xs text-[#555]">
                    {locationData.socialInfrastructure.retail.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-copper mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>

            {/* BUYER & INVESTOR GUIDE */}
            <section className="bg-[#2C0002] text-white p-7 sm:p-10 rounded-2xl border border-copper/30">
              <div className="text-[10px] tracking-[0.4em] uppercase text-copper font-semibold mb-3">
                Investment Advisory
              </div>
              <h2 className="font-serif-display text-2xl sm:text-3xl text-white leading-[1.15] mb-4">
                Buyer &amp; Investor Guide for {locationData.name}
              </h2>
              <p className="text-white/80 text-sm sm:text-base leading-relaxed mb-5 font-light">
                {locationData.investorConsiderations.summary}
              </p>
              <div className="space-y-3">
                {locationData.investorConsiderations.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Sparkles className="w-4 h-4 text-copper mt-1 shrink-0" />
                    <span className="text-sm text-white/90 font-light">{h}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* FREQUENTLY ASKED QUESTIONS */}
            <section className="p-6 sm:p-8 rounded-2xl bg-[#FDF2E7] border border-[#DAC1BF]">
              <div className="mb-8">
                <div className="eyebrow-line mb-3">
                  <span className="text-[10px] tracking-[0.45em] uppercase text-[#544341]">
                    Knowledge &amp; Clarity
                  </span>
                </div>
                <h2 className="font-serif-display text-2xl sm:text-3xl text-[#201B15]">
                  Frequently Asked Questions: {locationData.name}
                </h2>
                <p className="mt-2 text-[#555] text-sm">
                  Critical buyer questions on pricing, metro connectivity, stamp duty, and investment safety answered by Astittva Marketing advisors.
                </p>
              </div>

              <div className="space-y-3.5">
                {locationData.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-xl border border-[#DAC1BF] overflow-hidden shadow-xs transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        className="w-full flex items-center justify-between text-left p-5 min-h-[48px] gap-4 cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span className="font-serif-display text-base sm:text-lg text-[#201B15] font-medium">
                          {faq.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-copper shrink-0 transition-transform duration-300 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 text-sm text-[#444] leading-relaxed border-t border-[#FDF2E7]">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT STICKY DESKTOP LEAD CARD */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-6">
            <DesktopStickyLeadCard
              priceLabel={locationData.startingPrice}
              priceCaption={`${locationData.name} Price Benchmark`}
              contextTitle={`${locationData.name} WBRERA Projects`}
              contextLocation={locationData.name}
              leadType="Location Hub Enquiry"
              whatsappMessage={`Hi Astittva Team, I'm exploring flats in ${locationData.name}. Please share floor plans, brochure & best developer pricing.`}
            />
          </aside>
        </div>
      </div>

      {/* ===================== CONTEXTUAL INTERNAL LINKS ===================== */}
      <section className="py-12 bg-white border-t border-[#DAC1BF]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <span className="text-[10px] tracking-[0.35em] uppercase text-[#544341] font-semibold">
              Related Guides &amp; Locality Hubs
            </span>
            <Link to="/properties" className="text-xs text-copper hover:underline font-medium">
              View All Kolkata Locations →
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {locationData.internalLinks.map((link, i) => (
              <Link
                key={i}
                to={link.to}
                className="p-3.5 bg-[#FFF8F4] border border-[#DAC1BF] rounded-lg hover:border-copper text-xs text-[#201B15] hover:text-copper transition flex items-center justify-between group"
              >
                <span className="truncate">{link.label}</span>
                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-1" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== ADVISORY CONTACT ANCHOR ===================== */}
      <section id="advisory-contact" className="py-16 bg-[#FFF8F4] border-t border-[#DAC1BF]">
        <div className="max-w-[900px] mx-auto px-6 sm:px-8 text-center">
          <div className="eyebrow-line justify-center mb-4">
            <span className="text-[10px] tracking-[0.45em] uppercase text-[#544341]">
              Astittva Advisory
            </span>
          </div>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[#201B15] mb-4">
            Connect with our {locationData.name} Area Specialist
          </h2>
          <p className="text-sm text-[#555] max-w-xl mx-auto mb-8">
            Whether you are evaluating property investments, seeking an exclusive luxury flat, or requiring RERA due diligence, our advisors are here to help.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/contact"
              className="btn-primary inline-flex items-center gap-2 px-8 py-3.5"
            >
              Book an Appointment <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <a
              href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
              className="btn-outline inline-flex items-center gap-2 px-8 py-3.5"
            >
              <Phone className="w-3.5 h-3.5" /> {PHONE_DISPLAY}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
