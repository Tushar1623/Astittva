import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";

import Seo from "@/components/Seo";
import PropertyCard from "@/components/PropertyCard";
import { buildPropertySlug, formatPropertyTitleName } from "@/lib/propertySeo";
import { AGENT_PAGES } from "@/data/agentPages";
import seedProperties from "@/data/seedProperties.json";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  getOrganizationSchema,
  SITE_URL,
} from "@/lib/seoConfig";
import { PHONE_DISPLAY, whatsappLink } from "@/lib/site";
import api from "@/lib/api";

export default function AgentLandingPage({ pageKey }) {
  const page = AGENT_PAGES[pageKey];
  const [openFaq, setOpenFaq] = useState(0);
  const [properties, setProperties] = useState(seedProperties || []);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    requirement: "Primary Purchase",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let mounted = true;
    api
      .get("/properties?limit=100")
      .then((res) => {
        if (mounted && Array.isArray(res.data) && res.data.length > 0) {
          setProperties(res.data);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const featuredProperties = useMemo(() => {
    if (!page) return [];
    const bySlug = new Map(
      (properties || []).map((item) => [String(item.slug || item.id), item])
    );
    const matched = (page.featuredProjectSlugs || [])
      .map((slug) => bySlug.get(slug))
      .filter(Boolean);
    if (matched.length > 0) return matched;
    return (properties || []).slice(0, 6);
  }, [page, properties]);

  if (!page) {
    return <Navigate to="/properties" replace />;
  }

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: page.areaName, path: page.path },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!form.phone.trim()) {
      setErrorMsg("Please enter a valid phone number.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/leads/property", {
        name: form.name.trim() || "Advisory Enquiry",
        phone: form.phone.trim(),
        email: form.email.trim(),
        propertyId: "",
        propertyName: `${page.areaName} — ${form.requirement}`,
        location: page.areaName,
        leadType: `Consultant Advisory (${form.requirement})`,
        message: form.message.trim(),
        source: page.slug,
      });
      setSubmitted(true);
      setForm({
        name: "",
        phone: "",
        email: "",
        requirement: "Primary Purchase",
        message: "",
      });
    } catch (err) {
      setErrorMsg(
        err?.response?.data?.detail?.[0]?.msg ||
          err?.response?.data?.detail ||
          "Could not submit your enquiry right now. Please try WhatsApp or call us."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FFF8F4] text-[#201B15] min-h-screen">
      <Seo
        title={page.title}
        description={page.description}
        path={page.path}
        type="website"
        jsonLd={[
          getOrganizationSchema(),
          buildBreadcrumbSchema(breadcrumbs),
          buildFaqSchema(page.faqs),
        ]}
      />

      {/* Hero */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-20 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16">
          <nav data-nosnippet="" aria-label="Breadcrumb" className="text-xs text-[#544341] mb-6 flex items-center gap-2">
            <Link to="/" className="hover:text-copper transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#201B15] font-medium">{page.areaName}</span>
          </nav>

          <div className="eyebrow-line mb-5">
            <span className="text-[10px] tracking-[0.4em] uppercase text-copper font-semibold">
              {page.eyebrow}
            </span>
          </div>

          <h1 className="font-serif-display text-3xl sm:text-5xl lg:text-[3.25rem] leading-[1.08] text-[#201B15] max-w-4xl">
            {page.h1}
          </h1>

          <p className="mt-6 text-[#544341] text-base sm:text-lg leading-[1.8] max-w-3xl font-light">
            {page.heroLead}
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a href="#agent-enquiry-form" className="btn-primary inline-flex items-center gap-2">
              Book Site Visit &amp; EC Check <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={whatsappLink(`Hello Astittva, I am looking for a property advisor in ${page.areaName}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-outline inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp Advisor
            </a>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {page.highlights.map((item) => (
              <div
                key={item.label}
                className="bg-white border border-[#DAC1BF] rounded-xl p-5"
              >
                <div className="text-[10px] tracking-[0.25em] uppercase text-[#544341] font-semibold">
                  {item.label}
                </div>
                <div className="mt-2 font-serif-display text-lg text-[#201B15] font-medium">
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Advisory Body + Lead Capture */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#DAC1BF]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10">
            {page.sections.map((section) => (
              <article key={section.heading} className="space-y-4">
                <h2 className="font-serif-display text-2xl sm:text-3xl text-[#201B15] leading-snug">
                  {section.heading}
                </h2>
                {section.paragraphs.map((para, idx) => (
                  <p key={idx} className="text-[#544341] text-base leading-[1.85] font-light">
                    {para}
                  </p>
                ))}
              </article>
            ))}

            <div className="p-5 rounded-xl bg-[#FFF8F4] border border-[#DAC1BF] text-sm text-[#544341] flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-copper shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-[#201B15]">
                  WBRERA Registered Real Estate Agent: WBRERA/A/NOR/2026/001132
                </p>
                <p className="mt-1 text-xs text-[#544341] leading-relaxed">
                  Estimates for guidance only. Confirm with a registered professional. Verify state registration details on wbregistration.gov.in and wbrera.wb.gov.in.
                </p>
              </div>
            </div>
          </div>

          {/* Sticky Lead Form */}
          <aside id="agent-enquiry-form" className="lg:col-span-5">
            <div className="bg-[#FFF8F4] border border-[#DAC1BF] rounded-xl p-6 sm:p-8 lg:sticky lg:top-28">
              <div className="text-[10px] tracking-[0.35em] uppercase text-copper font-semibold mb-2">
                Speak With an Advisor
              </div>
              <h2 className="font-serif-display text-2xl text-[#201B15]">
                Request {page.areaName} Shortlist
              </h2>
              <p className="mt-2 text-sm text-[#544341] font-light">
                Share your budget and preferred configuration for site visits, EC checks, WBRERA verification, or resale assistance.
              </p>

              {submitted ? (
                <div
                  data-testid="agent-lead-success"
                  className="mt-6 p-5 bg-white border border-[#DAC1BF] rounded-xl text-sm space-y-2"
                >
                  <div className="flex items-center gap-2 text-[#201B15] font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-copper" />
                    Enquiry Received
                  </div>
                  <p className="text-[#544341]">
                    Thank you. Our {page.areaName} desk will contact you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-outline text-xs py-2 px-4 mt-2"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#544341] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Your name"
                      className="w-full px-4 py-2.5 bg-white border border-[#DAC1BF] rounded-lg text-sm focus:outline-none focus:border-copper"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#544341] mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 98300 XXXXX"
                      className="w-full px-4 py-2.5 bg-white border border-[#DAC1BF] rounded-lg text-sm focus:outline-none focus:border-copper"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#544341] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 bg-white border border-[#DAC1BF] rounded-lg text-sm focus:outline-none focus:border-copper"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#544341] mb-1.5">
                      Requirement Type
                    </label>
                    <select
                      value={form.requirement}
                      onChange={(e) => setForm({ ...form, requirement: e.target.value })}
                      className="w-full px-4 py-2.5 bg-white border border-[#DAC1BF] rounded-lg text-sm focus:outline-none focus:border-copper"
                    >
                      <option value="Primary Purchase">Primary Developer Flat</option>
                      <option value="Resale Handling">Resale Flat / House</option>
                      <option value="Legal & EC Check">Title, EC &amp; Stamp Duty Guidance</option>
                      <option value="Home Loan Help">Home Loan &amp; Site Visit</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.18em] text-[#544341] mb-1.5">
                      Notes / Preferred Budget
                    </label>
                    <textarea
                      rows={3}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Preferred BHK, timeline, or projects to visit"
                      className="w-full px-4 py-2.5 bg-white border border-[#DAC1BF] rounded-lg text-sm focus:outline-none focus:border-copper"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full justify-center"
                  >
                    {submitting ? "Submitting..." : "Request Advisory Call"}
                  </button>

                  <div className="pt-3 border-t border-[#DAC1BF] flex items-center justify-between text-xs text-[#544341]">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-copper" />
                      {PHONE_DISPLAY}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-copper" /> New Town Office
                    </span>
                  </div>
                </form>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* How We Work */}
      <section className="py-16 sm:py-20 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16">
          <div className="max-w-2xl mb-12">
            <div className="eyebrow-line mb-4">
              <span className="text-[10px] tracking-[0.4em] uppercase text-copper font-semibold">
                Advisory Process
              </span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl text-[#201B15]">
              How we work — from enquiry to registration
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
            {page.howWeWork.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-[#DAC1BF] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="text-xs tracking-[0.25em] uppercase text-copper font-semibold">
                    Step {item.step}
                  </div>
                  <h3 className="mt-2 font-serif-display text-lg text-[#201B15] leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm text-[#544341] leading-relaxed font-light">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects in Area */}
      <section className="py-16 sm:py-20 bg-[#FFF8F4] border-b border-[#DAC1BF]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="eyebrow-line mb-4">
                <span className="text-[10px] tracking-[0.4em] uppercase text-copper font-semibold">
                  Verified Portfolio
                </span>
              </div>
              <h2 className="font-serif-display text-3xl sm:text-4xl text-[#201B15]">
                Projects in {page.areaName}
              </h2>
            </div>
            <Link to="/properties" className="btn-ghost inline-flex items-center gap-2">
              <Building2 className="w-4 h-4" /> Explore All Projects
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProperties.map((p, i) => (
              <PropertyCard key={p.id || p.slug} property={p} index={i} variant="featured" />
            ))}
          </div>

          <div className="mt-8 bg-white border border-[#DAC1BF] rounded-xl p-6">
            <h3 className="font-serif-display text-lg text-[#201B15] mb-3">
              Direct Project Pages
            </h3>
            <ul className="flex flex-wrap gap-3">
              {featuredProperties.map((p) => (
                <li key={p.slug || p.id}>
                  <Link
                    to={`/properties/${buildPropertySlug(p) || p.slug || p.id}`}
                    className="btn-outline text-xs py-2 px-4 inline-flex items-center gap-1.5"
                  >
                    {formatPropertyTitleName(p.project_name)} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#DAC1BF]">
        <div className="max-w-[1000px] mx-auto px-6 sm:px-8">
          <h2 className="font-serif-display text-3xl text-[#201B15] text-center mb-10">
            Frequently Asked Questions — {page.areaName}
          </h2>
          <div className="space-y-3.5">
            {page.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="border border-[#DAC1BF] rounded-xl overflow-hidden bg-[#FFF8F4]"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-serif-display text-base sm:text-lg text-[#201B15] font-medium">
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-copper" : "text-[#544341]"
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-2 text-sm text-[#544341] leading-relaxed bg-white border-t border-[#DAC1BF]/60">
                      <p>{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Internal Links & Statutory Page Footer Note */}
      <section className="py-12 bg-[#FFF8F4]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-8 lg:px-16 space-y-6">
          <div className="flex flex-wrap gap-3">
            {page.internalLinks.map((lnk) => (
              <Link
                key={lnk.to}
                to={lnk.to}
                className="btn-outline text-xs py-2 px-4 inline-flex items-center gap-1.5"
              >
                {lnk.label} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ))}
          </div>
          <div className="pt-4 border-t border-[#DAC1BF] text-xs text-[#544341] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>
              Astittva Marketing Private Limited • WBRERA Reg. No: WBRERA/A/NOR/2026/001132
            </span>
            <span>Estimates for guidance only. Confirm with a registered professional.</span>
          </div>
        </div>
      </section>
    </div>
  );
}

