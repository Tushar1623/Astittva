import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Building2,
  Compass,
  ChevronRight,
  MapPin,
  Globe2,
  Award,
  TrendingUp,
  BadgeCheck,
  Handshake,
  Briefcase,
  MessageCircle,
  Check,
  ChevronDown,
  Loader2,
  ExternalLink,
  Scale,
  Phone,
  Mail,
  Clock,
  Calendar,
} from "lucide-react";
import api, { formatApiErrorDetail, isGoogleDriveImage } from "@/lib/api";
import { pickPropertyFallback } from "@/components/PropertyCard";
import { toast } from "sonner";
import { whatsappLink, PHONE_DISPLAY } from "@/lib/site";
import CinematicHero from "@/components/CinematicHero";
import SafeImage from "@/components/SafeImage";
import Seo from "@/components/Seo";
import { getOrganizationSchema, getWebSiteSchema, buildFaqSchema } from "@/lib/seoConfig";
import ShareButton from "@/components/ShareButton";
import seedProperties from "@/data/seedProperties.json";
import { GUIDE_CATEGORIES, GUIDES } from "@/data/guidesData";

const TRUST_SIGNALS = [
  { icon: BadgeCheck, label: "RERA-Verified Projects", shortLabel: "RERA-Verified" },
  { icon: Handshake, label: "Trusted Developers", shortLabel: "30-Yr EC Checks" },
  { icon: Compass, label: "Senior Expert Advisory", shortLabel: "Site Visits" },
  { icon: Briefcase, label: "End-to-End Guidance", shortLabel: "Resale Advisory" },
];

const LOCATIONS = [
  {
    name: "New Town & Rajarhat",
    tag: "Smart City & IT Hub",
    img: "/images/luxe/locations_newtown.jpg",
    blurb: "India's planned smart-city — Silicon Valley IT corridors, Eco Park, and landmark luxury residences like Town Square.",
    starting: "₹55 L",
    category: "Luxury · Investment",
    link: "/locations/new-town-rajarhat",
  },
  {
    name: "EM Bypass",
    tag: "Lifeline Corridor",
    img: "/images/luxe/locations_em_bypass.jpg",
    blurb: "Kolkata's high-speed growth artery — Orange Line Metro, super-specialty healthcare, and luxury high-rises.",
    starting: "₹1.87 Cr",
    category: "High-Rise · Luxury",
    link: "/locations/em-bypass",
  },
  {
    name: "New Alipore",
    tag: "Heritage Prestige",
    img: "/images/luxe/locations_new_alipore.jpg",
    blurb: "South Kolkata's serene heritage enclave — planned green avenues, Majerhat Purple Line metro, and bespoke residences.",
    starting: "₹2.25 Cr",
    category: "Heritage · Elite",
    link: "/locations/new-alipore",
  },
];

const PILLARS = [
  { icon: ShieldCheck, title: "RERA-Verified Projects", body: "Every listing is RERA-verified and personally vetted by our advisory team — no surprises, ever." },
  { icon: Sparkles, title: "Verified Developers", body: "We partner only with developers whose craftsmanship and integrity match our standards of luxury." },
  { icon: Compass, title: "Expert Investment Advisory", body: "From legal diligence to investment strategy — invest with complete confidence to build an enduring family legacy." },
  { icon: Award, title: "Legal Support", body: "Complete title, RERA and registration support from our in-house and partner legal network." },
  { icon: MapPin, title: "Site Visit Assistance", body: "Pre-scheduled, comfortable, advisor-led site visits across New Town, Rajarhat and Kolkata." },
  { icon: Briefcase, title: "End-to-End Guidance", body: "From shortlist to handover — and beyond. We remain accountable to outcomes, not just deals." },
];

const SERVICES = [
  {
    icon: Building2,
    title: "Site Visits & Shortlisting",
    desc: "Accompanied visits across New Town, Rajarhat, and EM Bypass high-rises. We verify floor plans, carpet-area disclosures, and WBRERA completion timelines.",
  },
  {
    icon: Handshake,
    title: "Resale & Handover",
    desc: "End-to-end resale handling for ready homes, covering comparative pricing, 30-year mother deed and EC checks, sale agreement coordination, and mutation.",
  },
  {
    icon: TrendingUp,
    title: "Rental Yield Advisory",
    desc: "Practical guidance for homebuyers and NRI investors comparing rental yields and resale liquidity near New Town IT hubs and Kolkata Metro corridors.",
  },
  {
    icon: Scale,
    title: "EC & WBRERA Checks",
    desc: "Document-level WBRERA registration checks, 30-year non-encumbrance scrutiny, sanctioned municipal plans, and West Bengal e-Nathikaran rates.",
  },
];

const EXTERNAL_RESOURCES = [
  {
    title: "West Bengal RERA",
    url: "https://rera.wb.gov.in",
    tag: "Statutory Authority",
    domain: "rera.wb.gov.in",
    desc: "Official government portal for verifying registered real estate agents and approved projects in West Bengal.",
  },
  {
    title: "e-Nathikaran",
    url: "https://wbregistration.gov.in",
    tag: "Land Registry",
    domain: "wbregistration.gov.in",
    desc: "Circle rate assessment, market valuation, and statutory deed registration in West Bengal.",
  },
  {
    title: "NKDA New Town",
    url: "https://nkdamar.org",
    tag: "Smart City Authority",
    domain: "nkdamar.org",
    desc: "Urban planning, building approvals, and civic infrastructure in New Town, Kolkata.",
  },
  {
    title: "KMDA Kolkata",
    url: "https://kmda.wb.gov.in",
    tag: "Metropolitan Planning",
    domain: "kmda.wb.gov.in",
    desc: "Master developments, urban transit corridors, and Greater Kolkata planning.",
  },
];

const HOMEPAGE_FAQS = [
  {
    q: "What services do Astittva Marketing real estate agents provide in Kolkata?",
    a: "Astittva Marketing (WBRERA Reg. No. WBRERA/A/NOR/2026/001132) acts as a buyer and seller real estate agent across New Town, Rajarhat, EM Bypass, Salt Lake, and South Kolkata. We schedule accompanied site visits, verify project approvals on the WBRERA portal, run 30-year title deed and encumbrance certificate (EC) checks, and handle resale price negotiation, agreement drafting, and registration.",
  },
  {
    q: "How does Astittva verify property legal title and WBRERA compliance?",
    a: "Every development represented by Astittva undergoes comprehensive regulatory diligence before being shortlisted. We independently verify project registration numbers on the official West Bengal RERA (WBRERA) portal. Our legal team inspects sanctioned architectural blueprints and confirms municipal mutation status with KMC or NKDA. We also review 30-year mother deeds at local registry offices to verify unencumbered freehold title.",
  },
  {
    q: "What are the prevailing stamp duty and property registration rates in West Bengal?",
    a: "In West Bengal, standard stamp duty on a conveyance is 6% for properties valued up to ₹1 Crore and 7% above ₹1 Crore in municipal corporation, municipality, and notified areas. In gram panchayat areas, stamp duty is 5% up to ₹1 Crore and 6% above ₹1 Crore. A mandatory 1% statutory registration fee applies across the state. Stamp duty is calculated on whichever is higher between the agreement value and the official e-Nathikaran market value (confirm current slabs at wbregistration.gov.in).",
  },
  {
    q: "Which Kolkata micro-markets offer strong capital appreciation and rental yield?",
    a: "Rental yields and capital appreciation in New Town Action Areas and Rajarhat vary by project; ask us for current data. Tenant demand is supported by corporate workforce hiring across Salt Lake Sector V and the Silicon Valley IT corridor. Along EM Bypass, connectivity from the Orange Line metro and multi-specialty hospitals draw buyer interest, while New Alipore remains a South Kolkata residential enclave for long-term ownership.",
  },
  {
    q: "Does Astittva Marketing handle secondary market resale properties in Kolkata?",
    a: "Yes, Astittva maintains a specialized secondary market resale desk for buyers and sellers across Kolkata. Our advisors conduct exhaustive 30-year title searches, non-encumbrance certificate reviews, and comparative market valuations. We also handle price negotiations, sale agreement drafting, and municipal mutation updates for a smooth handover.",
  },
];

const KOLKATA_FACTS = [
  { stat: "Active", label: "Metro & Transit Expansion" },
  { stat: "3rd", label: "Largest Metro Region (2011 Census)" },
  { stat: "IT Hub", label: "Sector V & New Town Tech Corridor" },
  { stat: "Varies", label: "Appreciation — ask us for current data" },
];

const ROADMAP = [
  { phase: "Today", area: "New Town · Rajarhat · Kolkata", icon: MapPin },
  { phase: "Next", area: "Greater Kolkata Metropolitan Region", icon: Building2 },
  { phase: "2027", area: "Tier-1 cities across India", icon: TrendingUp },
  { phase: "Vision", area: "Global investment destinations", icon: Globe2 },
];

const BUDGETS = ["Under ₹50 L", "₹50 L – ₹1 Cr", "₹1 – 3 Cr", "₹3 – 5 Cr", "₹5 Cr+"];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
};

function resolveProjectImage(p) {
  const fallback = pickPropertyFallback(p.id);
  const candidateImages = [
    ...(p.featured_image ? [p.featured_image] : []),
    ...(Array.isArray(p.images) ? p.images : []),
  ];
  const driveImg = candidateImages.find(isGoogleDriveImage);
  const anyHttpImg = candidateImages.find(
    (img) =>
      typeof img === "string" &&
      (img.startsWith("http") || img.startsWith("/uploads/")) &&
      !img.includes("astitva-realestate")
  );
  return { src: driveImg || anyHttpImg || candidateImages[0] || fallback, fallback };
}

function formatProjectPrice(p) {
  return (
    p.price_label ||
    (p.starting_price ? `₹${Number(p.starting_price).toLocaleString("en-IN")}` : "Price on request")
  );
}

export default function HomePage() {
  const [projects, setProjects] = useState(() => {
    try {
      const cached = localStorage.getItem("astitva_cache_properties");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const featured = parsed.filter((p) => p.featured || p.is_featured);
          return featured.length > 0 ? featured.slice(0, 6) : parsed.slice(0, 6);
        }
      }
    } catch (e) { }
    const seedFeatured = (seedProperties || []).filter((p) => p.featured || p.is_featured);
    return seedFeatured.length > 0 ? seedFeatured.slice(0, 6) : (seedProperties || []).slice(0, 6);
  });

  const initialForm = {
    prefix: "Mr",
    first_name: "",
    last_name: "",
    phone_code: "+91",
    email: "",
    phone: "",
    interest: "",
    budget: "",
    message: "",
  };
  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  useEffect(() => {
    api
      .get("/properties", { params: { featured: true, limit: 6 } })
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setProjects(data);
        }
      })
      .catch(() => { });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError("");
    try {
      const fullName = `${formData.first_name || ""} ${formData.last_name || ""}`.trim() || formData.prefix;
      await api.post("/leads/property", {
        name: fullName,
        phone: formData.phone,
        email: formData.email,
        propertyId: "",
        propertyName: formData.interest || "Astittva Consultation",
        location: "Kolkata",
        leadType: formData.interest ? `Property Enquiry: ${formData.interest}` : "General Enquiry",
        message: formData.message,
        source: "homepage",
        budget: formData.budget,
        interest: formData.interest,
        ...formData,
      });
      setSubmitted(true);
      setFormData(initialForm);
    } catch (err) {
      const msg = formatApiErrorDetail(err.response?.data?.detail) || "Submission failed. Please try again.";
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const faqSchema = buildFaqSchema(HOMEPAGE_FAQS);
  const signatureProjects = projects.slice(0, 2);
  const additionalProjects = projects.slice(2, 5);

  return (
    <div data-testid="home-page" className="bg-[#FFF8F4] text-[#201B15]">
      <Seo
        title="Astittva | Real Estate Agents in New Town, Kolkata"
        description="WBRERA-registered real estate Consultant in New Town & Rajarhat, Kolkata (WBRERA/A/NOR/2026/001132). Site visits, EC & title checks, and resale handling."
        path="/"
        schema={[getOrganizationSchema(), getWebSiteSchema(), faqSchema]}
      />

      {/* ===================== HERO ===================== */}
      <section
        id="top"
        data-testid="hero-section"
        className="relative overflow-hidden bg-gradient-to-br from-[#31070C] via-[#450C13] to-[#260508] pt-24 lg:pt-28"
      >
        {/* Desktop Right-Side Photography + Curved Champagne-Gold Divider */}
        <div className="hidden lg:block absolute inset-y-0 right-0 left-[38%] z-0">
          <CinematicHero />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#31070C]/75 via-transparent to-[#31070C]/30"
          />
        </div>

        {/* Desktop Curved Burgundy Sweep + Gold Rim */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 760"
          preserveAspectRatio="none"
          className="hidden lg:block absolute inset-0 w-full h-full z-10 pointer-events-none"
        >
          <defs>
            <linearGradient id="heroBurgundySweep" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#31070C" />
              <stop offset="55%" stopColor="#450C13" />
              <stop offset="100%" stopColor="#5B1119" />
            </linearGradient>
            <linearGradient id="heroGoldEdge" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFE1A3" stopOpacity="0.2" />
              <stop offset="45%" stopColor="#D9B36C" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#B9873E" stopOpacity="0.45" />
            </linearGradient>
          </defs>
          <path
            d="M0 0 H 780 C 660 220, 680 480, 990 760 H 0 Z"
            fill="url(#heroBurgundySweep)"
          />
          <path
            d="M780 0 C 660 220, 680 480, 990 760"
            fill="none"
            stroke="url(#heroGoldEdge)"
            strokeWidth="2.5"
          />
        </svg>

        {/* Subtle Kolkata Skyline Line Art (Desktop Bottom-Left) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 640 90"
          fill="none"
          className="hidden lg:block absolute left-4 bottom-20 w-[520px] h-[72px] text-[#D9B36C] opacity-[0.16] z-10 pointer-events-none"
        >
          <path
            d="M10 86 L40 86 L95 40 L150 86 L205 40 L260 86 L310 86 M95 40 L95 86 M205 40 L205 86 M65 65 L235 65 M340 86 V56 H375 V86 M385 86 V42 L415 24 L445 42 V86 M415 24 V12 M455 86 V52 H495 V86 M505 86 V60 H545 V86"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        {/* Main Hero Content */}
        <div className="relative z-20 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 lg:pt-12 lg:pb-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-5 sm:gap-6 max-w-xl"
          >
            <div className="flex items-center gap-2.5 sm:gap-3" data-testid="hero-overline">
              <span className="w-6 sm:w-8 h-[2px] bg-[#D9B36C] shrink-0" aria-hidden="true" />
              <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF]/95">
                WBRERA-Registered Real Estate Consultant · Est. 2026
              </span>
            </div>

            <h1 className="font-serif-display text-[2.1rem] leading-[1.12] sm:text-5xl lg:text-[54px] lg:leading-[1.1] font-semibold tracking-[-0.015em] text-[#FFF8EF] text-balance">
              Real Estate Consultant in{" "}
              <span className="relative inline-block italic text-[#F2D49A] font-semibold">
                Kolkata
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  className="absolute -bottom-1.5 left-0 w-full h-2.5 text-[#D9B36C]"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9 C 48 2, 125 2, 178 7"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#FAEFE5]/95 leading-relaxed max-w-xl text-pretty">
              Headquartered at PS IXL Building in New Town, Astittva Marketing is a WBRERA-registered real estate agent (Reg. WBRERA/A/NOR/2026/001132). Our advisors handle accompanied site visits, 30-year title and encumbrance certificate (EC) checks, WBRERA project verification, and resale property transactions across New Town, Rajarhat, EM Bypass, New Alipore, and Salt Lake.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              <Link
                to="/properties"
                data-testid="explore-properties-btn"
                className="astittva-navbar-cta inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[10px] text-xs sm:text-sm font-extrabold uppercase tracking-wider"
              >
                <Building2 className="w-4 h-4 text-[#31070C]" strokeWidth={2} />
                <span>Explore Properties</span>
                <ArrowRight className="w-4 h-4 text-[#31070C]" strokeWidth={2.2} />
              </Link>

              <a
                href="#consultation"
                data-testid="book-consultation-btn"
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[10px] border border-[#FFF8EF]/55 bg-[#31070C]/75 hover:bg-[#5B1119] text-[#FFF8EF] text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <Calendar className="w-4 h-4 text-[#F2D49A]" strokeWidth={1.85} />
                <span>Book a Consultation</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </a>

              <ShareButton
                title="Astittva | Real Estate Consultant in Kolkata"
                description="WBRERA-registered real estate consultant in New Town & Rajarhat, Kolkata. Site visits, EC & title checks, and resale handling."
                url="https://astittva.in"
                image="https://astittva.in/og-image.png"
                contentType="generic"
                variant="glass"
                label="Share Astittva"
                className="px-5 py-3 rounded-[10px] border border-[#D9B36C]/45 bg-[#31070C]/75 hover:bg-[#5B1119] text-[#FFF8EF] text-xs font-semibold uppercase tracking-wider"
              />
            </div>
          </motion.div>

          {/* Integrated Gold-Bordered Trust Bar */}
          <div
            data-testid="trust-strip"
            className="mt-8 lg:mt-12 rounded-[14px] border border-[#D9B36C]/50 bg-[#31070C]/85 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.42)] px-4 py-4 sm:px-6 sm:py-5"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#D9B36C]/25">
              {TRUST_SIGNALS.map((t) => (
                <div
                  key={t.label}
                  className="flex flex-col sm:flex-row items-center sm:items-center text-center sm:text-left gap-2 sm:gap-3 lg:px-5 first:lg:pl-2 last:lg:pr-2"
                >
                  <t.icon className="w-5 h-5 text-[#D9B36C] shrink-0" strokeWidth={1.75} />
                  <span className="text-[11.5px] sm:text-[13px] font-semibold text-[#FFF8EF] leading-snug">
                    <span className="sm:hidden">{t.shortLabel}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile Bottom Villa Photography + Curved Gold Arch */}
        <div className="lg:hidden relative h-[270px] sm:h-[340px] w-full overflow-hidden">
          <CinematicHero />
          <svg
            aria-hidden="true"
            viewBox="0 0 600 44"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 right-0 w-full h-9 z-10 pointer-events-none"
          >
            <path d="M0 0 H600 V10 C 420 44, 180 44, 0 10 Z" fill="#31070C" />
            <path
              d="M0 10 C 180 44, 420 44, 600 10"
              fill="none"
              stroke="#D9B36C"
              strokeWidth="2"
            />
          </svg>
        </div>
      </section>

      {/* ===================== FEATURED PROJECTS PORTFOLIO ===================== */}
      <section id="properties" data-testid="projects-section" className="py-10 sm:py-14 lg:py-16 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8 lg:gap-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Featured Projects
              </span>
              <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
                A handpicked portfolio. Verified. Premium. Ready.
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2C0002] hover:underline"
            >
              <span>Browse All Listings</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-16 border border-[#DAC1BF] bg-white rounded-xl">
              <p className="text-[#544341] italic font-serif-display text-lg mb-6">
                New projects are being curated.
              </p>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-6 py-3 rounded bg-[#2C0002] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Speak to an Advisor
              </Link>
            </div>
          ) : (
            <>
              {/* Top 2 Signature Developments with Photography */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
                {signatureProjects.map((p, idx) => {
                  const href = `/properties/${p.slug || p.id}`;
                  const { src, fallback } = resolveProjectImage(p);
                  const price = formatProjectPrice(p);
                  return (
                    <article
                      key={p.id}
                      data-testid={`project-card-${p.id}`}
                      className="group h-full flex flex-col justify-between rounded-xl overflow-hidden bg-white border border-[#DAC1BF] hover:border-[#8A501C] transition-colors"
                    >
                      <div>
                        <Link to={href} className="block relative h-52 sm:h-64 overflow-hidden bg-[#F7ECE2]">
                          <SafeImage
                            src={src}
                            alt={`${p.project_name} - ${p.bedrooms || p.property_type || "Luxury Property"} in ${p.location || p.city || "Kolkata"}`}
                            type="property"
                            seed={p.id}
                            fallbackSrc={fallback}
                            width={1000}
                            priority={idx < 2}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        </Link>
                        <div className="p-5 sm:p-6 flex flex-col gap-2.5">
                          <header className="flex flex-col gap-1">
                            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                              {p.location ? `${p.location}${p.city ? `, ${p.city}` : ""}` : p.city || "Kolkata"}
                              {p.builder ? ` · ${p.builder}` : ""}
                            </span>
                            <Link to={href}>
                              <h3 className="font-serif-display text-[22px] sm:text-[28px] leading-snug font-semibold text-[#201B15] group-hover:text-[#8A501C] transition-colors">
                                {p.project_name}
                              </h3>
                            </Link>
                            {(p.bedrooms || p.availability) && (
                              <p className="text-xs font-semibold text-[#2C0002]">
                                {[p.bedrooms, p.availability].filter(Boolean).join(" · ")}
                              </p>
                            )}
                          </header>
                          {p.description && (
                            <p className="text-sm text-[#544341] leading-relaxed line-clamp-3">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <footer className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 sm:py-4 bg-[#FDF2E7] border-t border-[#DAC1BF]">
                        <div className="flex flex-col">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
                            Starting
                          </span>
                          <span className="text-base sm:text-lg font-semibold text-[#2C0002] tabular-nums">
                            {price}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ShareButton item={p} contentType="property" variant="compact" label="Share" />
                          <Link
                            to={href}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2C0002] hover:underline"
                          >
                            <span>Explore Project</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      </footer>
                    </article>
                  );
                })}
              </div>

              {/* Additional Curated Projects Row */}
              {additionalProjects.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 items-stretch">
                  {additionalProjects.map((p) => {
                    const href = `/properties/${p.slug || p.id}`;
                    const price = formatProjectPrice(p);
                    return (
                      <article
                        key={p.id}
                        data-testid={`project-card-${p.id}`}
                        className="group h-full flex flex-col justify-between rounded-xl overflow-hidden bg-white border border-[#DAC1BF] hover:border-[#8A501C] transition-colors"
                      >
                        <div className="p-5 sm:p-6 flex flex-col gap-2">
                          <span className="text-xs font-semibold text-[#8A501C]">
                            {p.location || p.city || "Kolkata"}
                            {p.builder ? ` · ${p.builder}` : ""}
                          </span>
                          <Link to={href}>
                            <h3 className="font-serif-display text-[22px] leading-snug font-semibold text-[#201B15] group-hover:text-[#8A501C] transition-colors">
                              {p.project_name}
                            </h3>
                          </Link>
                          {p.description && (
                            <p className="text-sm text-[#544341] leading-relaxed line-clamp-3">
                              {p.description}
                            </p>
                          )}
                        </div>
                        <footer className="flex items-center justify-between gap-2 px-5 sm:px-6 py-3.5 bg-[#FDF2E7] border-t border-[#DAC1BF]">
                          <span className="text-sm sm:text-base font-semibold text-[#2C0002] tabular-nums">
                            {price}
                          </span>
                          <Link
                            to={href}
                            className="text-sm font-semibold text-[#2C0002] hover:underline"
                          >
                            Explore
                          </Link>
                        </footer>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* ===================== FEATURED LOCATIONS ===================== */}
      <section id="locations" data-testid="locations-section" className="py-10 sm:py-14 lg:py-16 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8 lg:gap-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Featured Locations
              </span>
              <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
                Where Kolkata&apos;s future is being built.
              </h2>
            </div>
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2C0002] hover:underline"
            >
              <span>View All Properties</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 items-stretch">
            {LOCATIONS.map((loc) => (
              <Link
                key={loc.name}
                to={loc.link || `/properties?city=${encodeURIComponent(loc.name)}`}
                data-testid={`location-card-${loc.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`}
                className="group h-full flex flex-col rounded-xl overflow-hidden bg-white border border-[#DAC1BF] hover:bg-[#FDF2E7] hover:border-[#8A501C] transition-colors"
              >
                <div className="relative h-44 sm:h-52 overflow-hidden bg-[#F7ECE2]">
                  <img
                    loading="lazy"
                    src={loc.img}
                    alt={loc.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#8A501C]">{loc.tag}</span>
                    <h3 className="font-serif-display text-[22px] leading-snug font-semibold text-[#201B15]">
                      {loc.name}
                    </h3>
                    <p className="text-sm text-[#544341] leading-relaxed">{loc.blurb}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#DAC1BF]">
                    <span className="text-base font-semibold text-[#2C0002] tabular-nums">
                      Starting {loc.starting}
                    </span>
                    <span className="text-sm font-semibold text-[#2C0002] group-hover:underline">
                      Explore Locality
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== DOCUMENT-FIRST ADVISORY SCOPE ===================== */}
      <section data-testid="services-section" className="py-10 sm:py-14 lg:py-16 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8 lg:gap-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:gap-8">
            <div className="flex flex-col gap-1.5 max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Agent &amp; Advisory Scope
              </span>
              <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15] text-balance">
                Document-first property checks before you book.
              </h2>
            </div>
            <p className="text-sm text-[#544341] max-w-md leading-relaxed">
              From Acquisition to Ownership: verifiable data and transparent legal guidance at every stage.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
            {SERVICES.map((srv) => (
              <article
                key={srv.title}
                className="h-full flex flex-col justify-between gap-3 p-5 sm:p-6 rounded-xl bg-white border border-[#DAC1BF] hover:border-[#8A501C] transition-colors"
              >
                <div className="flex flex-col gap-2.5">
                  <header className="flex items-center gap-2.5">
                    <srv.icon className="w-5 h-5 text-[#2C0002] shrink-0" strokeWidth={1.75} />
                    <h3 className="font-serif-display text-xl font-semibold text-[#201B15] leading-snug">
                      {srv.title}
                    </h3>
                  </header>
                  <p className="text-sm text-[#544341] leading-relaxed">{srv.desc}</p>
                </div>
                <div className="pt-3 border-t border-[#DAC1BF]/60">
                  <Link
                    to="/properties"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A501C] hover:text-[#2C0002] uppercase tracking-wider"
                  >
                    <span>Explore Portfolio</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== WHY ASTITTVA (6 PILLARS) ===================== */}
      <section data-testid="why-astitva-section" className="py-10 sm:py-14 lg:py-16 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="flex flex-col gap-1.5 max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              WBRERA-Registered Property Agents in Kolkata
            </span>
            <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
              Why discerning buyers work with Astittva.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {PILLARS.map((p) => (
              <div
                key={p.title}
                className="p-5 sm:p-6 rounded-xl bg-white border border-[#DAC1BF] flex flex-col gap-2.5"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#FDF2E7] border border-[#DAC1BF] flex items-center justify-center text-[#8A501C] shrink-0">
                    <p.icon className="w-5 h-5" strokeWidth={1.6} />
                  </div>
                  <h3 className="font-serif-display text-xl font-semibold text-[#201B15] leading-snug">
                    {p.title}
                  </h3>
                </div>
                <p className="text-sm text-[#544341] leading-relaxed">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== GOVERNMENT & REGULATORY DUE DILIGENCE ===================== */}
      <section id="due-diligence" data-testid="regulatory-section" className="py-10 sm:py-14 lg:py-16 bg-[#4B0F0F] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8 lg:gap-10">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#FAEFE5]">
              Government &amp; Regulatory Due Diligence
            </span>
            <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-white">
              Essential Portals for Kolkata Property Buyers.
            </h2>
            <p className="text-sm sm:text-base text-[#FAEFE5] leading-relaxed">
              Before committing capital to any property in West Bengal, verify promoter registrations on WBRERA and inspect prevailing circle rates on e-Nathikaran.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {EXTERNAL_RESOURCES.map((res) => (
              <a
                key={res.title}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group p-5 sm:p-6 rounded-xl bg-[#2C0002] border border-[#C9854C]/30 hover:border-[#C9854C] flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#FAEFE5]">{res.tag}</span>
                  <h3 className="font-serif-display text-xl font-semibold text-white group-hover:text-[#E7B66D] transition-colors">
                    {res.title}
                  </h3>
                  <p className="text-sm text-[#FAEFE5]/90 leading-relaxed">{res.desc}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#C9854C]/20">
                  <span className="font-mono text-[13px] text-white">{res.domain}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#E7B66D]" />
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== WHY KOLKATA + FAQ ACCORDION ===================== */}
      <section id="faq" data-testid="faq-section" className="py-10 sm:py-14 lg:py-16 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div
          data-testid="why-kolkata-section"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12"
        >
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              Client Advisory Questions
            </span>
            <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
              Frequently Asked Questions About Real Estate in Kolkata.
            </h2>
            <p className="text-sm text-[#544341] leading-relaxed">
              Clear answers regarding property purchases, 30-year legal title searches, West Bengal stamp duty, and investment yields across New Town, Rajarhat, EM Bypass, and South Kolkata.
            </p>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-2">
              {KOLKATA_FACTS.map((f) => (
                <div
                  key={f.label}
                  className="p-4 rounded-xl bg-[#FDF2E7] border border-[#DAC1BF]"
                >
                  <span className="font-serif-display text-2xl sm:text-[28px] font-semibold text-[#2C0002] block">
                    {f.stat}
                  </span>
                  <p className="text-xs sm:text-sm text-[#544341] mt-1 leading-snug">{f.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                to="/new-town-real-estate-agent"
                className="px-3 py-1.5 rounded border border-[#DAC1BF] bg-white hover:border-[#8A501C] text-xs font-semibold text-[#2C0002] transition-colors"
              >
                New Town Agent
              </Link>
              <Link
                to="/rajarhat-property-consultant"
                className="px-3 py-1.5 rounded border border-[#DAC1BF] bg-white hover:border-[#8A501C] text-xs font-semibold text-[#2C0002] transition-colors"
              >
                Rajarhat Consultant
              </Link>
              <Link
                to="/salt-lake-real-estate-agent"
                className="px-3 py-1.5 rounded border border-[#DAC1BF] bg-white hover:border-[#8A501C] text-xs font-semibold text-[#2C0002] transition-colors"
              >
                Salt Lake Agent
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-col divide-y divide-[#DAC1BF] border-y border-[#DAC1BF]">
              {HOMEPAGE_FAQS.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div key={faq.q} className="py-4 sm:py-5">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left cursor-pointer focus:outline-none"
                    >
                      <span className="text-base font-semibold text-[#201B15] leading-snug">
                        {faq.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#2C0002] shrink-0 transition-transform duration-150 ${isOpen ? "rotate-180" : ""
                          }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pt-3 pr-4 sm:pr-8">
                        <p className="text-sm text-[#544341] leading-relaxed">{faq.a}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ===================== EXPANSION ROADMAP ===================== */}
      <section data-testid="roadmap-section" className="py-10 sm:py-14 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Future Expansion
              </span>
              <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-3xl font-semibold text-[#201B15] mt-1">
                From Kolkata to the world.
              </h2>
            </div>
            <p className="text-sm text-[#544341] max-w-md">
              Built on local trust, charting deliberate expansion across India and global investment hubs.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {ROADMAP.map((step, i) => (
              <div
                key={step.phase}
                data-testid={`roadmap-step-${i}`}
                className="p-5 rounded-xl bg-[#FDF2E7] border border-[#DAC1BF] flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                    {step.phase}
                  </span>
                  <step.icon className="w-4 h-4 text-[#2C0002]" strokeWidth={1.75} />
                </div>
                <div className="font-serif-display text-base sm:text-lg font-semibold text-[#201B15]">
                  {step.area}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== REAL ESTATE GUIDANCE ===================== */}
      <section id="guidance" data-testid="guidance-section" className="py-10 sm:py-14 lg:py-16 bg-white border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Buyer &amp; Investor Guidance
              </span>
              <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-3xl font-semibold text-[#201B15] mt-1">
                Clarity before every signature.
              </h2>
            </div>
            <Link
              to="/guides"
              data-testid="view-all-guidance-link"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#4B0F0F] hover:text-[#8A501C] transition-colors shrink-0"
            >
              <span>Explore All Guidance</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {GUIDE_CATEGORIES.map((cat) => {
              const catGuides = GUIDES.filter((g) => g.category === cat.id).slice(0, 3);
              return (
                <div
                  key={cat.id}
                  className="p-6 rounded-xl bg-[#FFF8F4] border border-[#DAC1BF] flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#8A501C] mb-1.5">
                      {cat.name}
                    </div>
                    <p className="text-sm text-[#544341] leading-relaxed mb-5">
                      {cat.description}
                    </p>
                    <ul className="space-y-2.5">
                      {catGuides.map((guide) => (
                        <li key={guide.id}>
                          <Link
                            to={guide.path}
                            className="group flex items-center justify-between gap-2 p-2.5 rounded-lg bg-white border border-[#DAC1BF]/80 hover:border-[#C9854C] transition-colors"
                          >
                            <span className="text-sm font-medium text-[#201B15] group-hover:text-[#8A501C] transition-colors truncate">
                              {guide.shortName}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#8A501C] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <Link
                    to="/guides"
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4B0F0F] hover:text-[#8A501C] transition-colors pt-2 border-t border-[#DAC1BF]/60"
                  >
                    <span>Browse {cat.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== BOOK A CONSULTATION (STITCH SPLIT LAYOUT) ===================== */}
      <section id="consultation" data-testid="lead-form-section" className="py-10 sm:py-14 lg:py-16 bg-[#FDF2E7]">
        <div
          data-testid="whatsapp-cta"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* Left Column: Direct Advisory & Contact Card */}
          <div className="lg:col-span-5 flex flex-col gap-5 sm:gap-6">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Book a Consultation
              </span>
              <h2 className="font-serif-display text-[28px] leading-[34px] sm:text-4xl font-semibold text-[#201B15]">
                Let&apos;s design your investment journey.
              </h2>
              <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                Share a few details. A senior advisor will reach out within one business day with a curated shortlist tailored to your goals.
              </p>
            </div>

            <div className="flex flex-col gap-3 p-5 sm:p-6 rounded-xl bg-white border border-[#DAC1BF]">
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-[#2C0002] shrink-0" />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[#544341]">Or call us directly</span>
                  <a
                    href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
                    className="text-lg sm:text-xl font-semibold text-[#2C0002] tabular-nums hover:underline"
                  >
                    {PHONE_DISPLAY}
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={whatsappLink("Hi Astittva, I'd like advice on premium properties.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="whatsapp-section-cta"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col gap-2 text-sm text-[#544341]">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#2C0002] shrink-0" />
                <span>No spam — ever · Confidential &amp; RERA-compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2C0002] shrink-0" />
                <span>Most conversations begin within 30 minutes</span>
              </div>
            </div>
          </div>

          {/* Right Column: Consultation Form Card */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 rounded-2xl bg-white border border-[#DAC1BF]">
            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                data-testid="lead-thank-you"
                className="py-6 flex flex-col gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-[#FDF2E7] border border-[#C9854C]/50 flex items-center justify-center text-[#8A501C]">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#201B15]">
                  Request received.
                </h3>
                <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                  Our property advisor will be in touch within 24 hours with a curated shortlist tailored to your requirements.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={whatsappLink("Hi Astittva, I just submitted a consultation request.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Instant WhatsApp Advisory</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex items-center justify-center px-5 py-3 rounded border border-[#DAC1BF] hover:border-[#8A501C] text-xs sm:text-sm font-semibold text-[#2C0002] transition-colors cursor-pointer"
                  >
                    Submit Another
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5" data-testid="lead-form">
                <div className="flex flex-col gap-1">
                  <h3 className="font-serif-display text-[22px] font-semibold text-[#201B15]">
                    Tell us what you&apos;re looking for.
                  </h3>
                  <p className="text-sm text-[#544341]">
                    100% Confidential · Direct Expert Advisory
                  </p>
                </div>

                <div className="grid grid-cols-12 gap-4">
                  <label className="col-span-4 md:col-span-2 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Prefix</span>
                    <select
                      id="lead-prefix-home"
                      name="prefix"
                      data-testid="lead-prefix-select"
                      value={formData.prefix}
                      onChange={(e) => setFormData({ ...formData, prefix: e.target.value })}
                      className="w-full px-3 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                    >
                      <option>Mr</option>
                      <option>Ms</option>
                      <option>Mrs</option>
                      <option>Dr</option>
                    </select>
                  </label>

                  <label className="col-span-8 md:col-span-5 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">First Name</span>
                    <input
                      required
                      id="lead-firstname-home"
                      name="first_name"
                      type="text"
                      data-testid="lead-first-name-input"
                      value={formData.first_name}
                      onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                      placeholder="Anirban"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>

                  <label className="col-span-12 md:col-span-5 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Last Name</span>
                    <input
                      required
                      id="lead-lastname-home"
                      name="last_name"
                      type="text"
                      data-testid="lead-last-name-input"
                      value={formData.last_name}
                      onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                      placeholder="Chatterjee"
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-6 grid grid-cols-12 gap-2.5">
                    <label className="col-span-4 flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Code</span>
                      <input
                        required
                        id="lead-phonecode-home"
                        name="phone_code"
                        type="text"
                        data-testid="lead-phone-code-input"
                        value={formData.phone_code}
                        onChange={(e) => setFormData({ ...formData, phone_code: e.target.value })}
                        placeholder="+91"
                        className="w-full px-3 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                      />
                    </label>
                    <label className="col-span-8 flex flex-col gap-1.5">
                      <span className="text-xs font-semibold text-[#201B15]">Phone Number</span>
                      <input
                        required
                        id="lead-phone-home"
                        name="phone"
                        type="tel"
                        inputMode="tel"
                        data-testid="lead-phone-input"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="98300 00000"
                        className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="md:col-span-6 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Email Address</span>
                    <div className="relative flex items-center">
                      <Mail className="w-4 h-4 absolute left-3 text-[#544341] pointer-events-none" />
                      <input
                        required
                        id="lead-email-home"
                        name="email"
                        type="email"
                        inputMode="email"
                        data-testid="lead-email-input"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="anirban@domain.com"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                      />
                    </div>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <label className="md:col-span-6 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Property Interest</span>
                    <select
                      id="lead-interest-home"
                      name="interest"
                      data-testid="lead-interest-select"
                      value={formData.interest}
                      onChange={(e) => setFormData({ ...formData, interest: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                    >
                      <option value="">Select an interest</option>
                      <option>Residential — Luxury</option>
                      <option>Residential — Premium</option>
                      <option>Commercial</option>
                      <option>Plot / Land</option>
                      <option>Investment Advisory</option>
                    </select>
                  </label>

                  <label className="md:col-span-6 flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Budget</span>
                    <select
                      id="lead-budget-home"
                      name="budget"
                      data-testid="lead-budget-select"
                      value={formData.budget}
                      onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm focus:border-[#2C0002] focus:outline-none"
                    >
                      <option value="">Select budget</option>
                      {BUDGETS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#201B15]">
                    Message / Specific Requirements (Optional)
                  </span>
                  <textarea
                    rows={3}
                    id="lead-message-home"
                    name="message"
                    data-testid="lead-message-input"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Preferred locality, BHK configuration, or site visit timing..."
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-[#201B15] text-sm placeholder:text-[#544341]/70 focus:border-[#2C0002] focus:outline-none"
                  />
                </label>

                {submitError && (
                  <div
                    data-testid="lead-error"
                    className="text-[#BA1A1A] text-xs font-medium border border-[#BA1A1A]/30 bg-[#FFDAD6]/40 rounded px-4 py-2.5"
                  >
                    {submitError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    data-testid="lead-submit-btn"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-sm font-semibold transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Request</span>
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
