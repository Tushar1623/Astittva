import React, { useState, useMemo, useEffect } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema, buildFaqSchema } from "@/lib/seoConfig";
import {
  ArrowLeft,
  ArrowRight,
  Share2,
  Sparkles,
  CheckCircle2,
  Download,
  MessageCircle,
  Mail,
  ChevronDown,
  X,
  MapPin,
  Home,
  BadgeCheck,
  FileText,
} from "lucide-react";
import { toast } from "sonner";
import api, { fileUrl } from "@/lib/api";
import { whatsappLink } from "@/lib/site";
import { CALCULATORS, getCalculatorBySlug } from "@/data/calculatorsData";
import seedProperties from "@/data/seedProperties.json";
import CalculatorIcon from "@/components/calculators/CalculatorIcon";
import {
  buildPropertySlug,
  formatPropertyTitleName,
  formatPropertyLocationDisplay,
  formatPropertyPriceDisplay,
  formatBhkSummary,
  formatPropertyAreaDisplay,
} from "@/lib/propertySeo";
import {
  getTargetBudgetFromCalculator,
  getMatchingFlatsForBudget,
} from "@/lib/calculatorMatcher";
import { useSetPageLeadContext } from "@/context/ContextualLeadContext";
import { validatePhoneNumber } from "@/lib/contextualWhatsApp";

// Format helper for Indian Rupee amounts
function formatIndianCurrency(amount) {
  if (isNaN(amount) || amount === null || amount === undefined) return "₹0";
  const num = Math.round(Number(amount));
  if (num >= 10000000) {
    const cr = num / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  if (num >= 100000) {
    const l = num / 100000;
    return `₹${l % 1 === 0 ? l.toFixed(0) : l.toFixed(2)} Lakh`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

export default function CalculatorDetailPage() {
  const { slug } = useParams();
  const calculator = useMemo(() => getCalculatorBySlug(slug), [slug]);

  // If calculator not found, redirect to main calculators index
  if (!calculator) {
    return <Navigate to="/calculators" replace />;
  }

  return <CalculatorInner key={calculator.id} calculator={calculator} />;
}

function CalculatorInner({ calculator }) {
  const [inputs, setInputs] = useState(calculator.defaultValues || {});
  const [properties, setProperties] = useState(() =>
    Array.isArray(seedProperties) ? seedProperties : []
  );
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // PDF lead capture drawer state
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfTab, setPdfTab] = useState("whatsapp");
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(null);

  useSetPageLeadContext({ calculatorName: calculator.name });

  useEffect(() => {
    let active = true;
    api
      .get("/properties?limit=100")
      .then((res) => {
        if (!active) return;
        const rows = Array.isArray(res?.data?.items)
          ? res.data.items
          : Array.isArray(res?.data)
            ? res.data
            : [];
        if (rows.length > 0) {
          setProperties(rows);
        }
      })
      .catch(() => {
        // Keep bundled seed catalog fallback
      });
    return () => {
      active = false;
    };
  }, []);

  // Real-time calculation
  const results = useMemo(() => {
    try {
      return calculator.calculate(inputs);
    } catch {
      return {};
    }
  }, [calculator, inputs]);

  const targetBudget = useMemo(
    () => getTargetBudgetFromCalculator(calculator, inputs, results),
    [calculator, inputs, results]
  );

  const matchedFlats = useMemo(
    () => getMatchingFlatsForBudget(properties, targetBudget.budgetInr, 3),
    [properties, targetBudget.budgetInr]
  );

  const handleInputChange = (key, value) => {
    setInputs((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  // Other calculators in the same category
  const relatedCalculators = useMemo(() => {
    return CALCULATORS.filter(
      (c) => c.category === calculator.category && c.id !== calculator.id
    ).slice(0, 3);
  }, [calculator]);

  const matchedFlatsMessage = useMemo(() => {
    const names = matchedFlats
      .map((flat) => formatPropertyTitleName(flat.project_name || flat.title))
      .filter(Boolean)
      .join(", ");
    return `Hi Astittva Team, I used the ${calculator.shortName || calculator.name} (target budget: ${targetBudget.budgetLabel}). Please share the full price sheet & floor plans for ${names || "matching Kolkata flats"}.`;
  }, [calculator.name, calculator.shortName, matchedFlats, targetBudget.budgetLabel]);

  const handlePdfSubmit = async (e) => {
    e.preventDefault();
    const cleanName = leadName.trim();
    if (!cleanName) {
      toast.error("Please enter your name to generate the PDF.");
      return;
    }

    setLeadSubmitting(true);
    try {
      const { buildCalculationSummaryLines, downloadCalculationPdf } = await import(
        "@/lib/calculatorPdf"
      );
      const summary = buildCalculationSummaryLines({
        calculator,
        inputs,
        results,
        targetBudgetLabel: targetBudget.budgetLabel,
        matchedFlats,
        formatCurrency: formatIndianCurrency,
      });

      if (pdfTab === "whatsapp") {
        const cleanPhone = leadPhone.trim();
        if (!validatePhoneNumber(cleanPhone)) {
          toast.error("Please enter a valid Indian or NRI WhatsApp number.");
          return;
        }

        downloadCalculationPdf({
          calculatorName: calculator.name,
          calculatorSlug: calculator.slug,
          targetBudgetLabel: targetBudget.budgetLabel,
          ...summary,
        });

        const keyResults = summary.resultRows
          .slice(0, 3)
          .map((r) => `${r.label}: ${r.value}`)
          .join(" | ");
        const flatNames = summary.flatRows.map((f) => f.name).join(", ");
        const waSummaryText = `Hi Astittva Team, I'm ${cleanName}. Here is my ${calculator.shortName || calculator.name} breakdown: ${keyResults || `Budget ${targetBudget.budgetLabel}`}. Matching Kolkata projects: ${flatNames}. Please share floor plans & unit availability.`;
        const waUrl = whatsappLink(waSummaryText);

        try {
          await api.post("/leads/property", {
            name: cleanName,
            phone: cleanPhone,
            project_name: summary.flatRows[0]?.name || calculator.name,
            property_id: matchedFlats[0]?.id || matchedFlats[0]?._id || null,
            location: formatPropertyLocationDisplay(
              matchedFlats[0] || { location: "Kolkata" }
            ),
            budget_range: targetBudget.budgetLabel,
            source: "calculator_pdf_whatsapp",
            message: `[PDF Breakdown] ${calculator.name} | ${keyResults} | Matches: ${flatNames}`,
          });
        } catch {
          // Non-blocking: PDF download and WhatsApp handoff still succeed
        }

        if (typeof window !== "undefined") {
          window.open(waUrl, "_blank", "noopener,noreferrer");
        }
        setLeadSubmitted({
          mode: "whatsapp",
          waUrl,
          message:
            "Your calculation PDF is downloaded. Tap below if WhatsApp didn't open automatically.",
        });
        toast.success("PDF downloaded! Opening WhatsApp summary.");
        return;
      }

      const cleanEmail = leadEmail.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        toast.error("Please enter a valid email address.");
        return;
      }

      downloadCalculationPdf({
        calculatorName: calculator.name,
        calculatorSlug: calculator.slug,
        targetBudgetLabel: targetBudget.budgetLabel,
        ...summary,
      });

      const keyResults = summary.resultRows
        .slice(0, 3)
        .map((r) => `${r.label}: ${r.value}`)
        .join(" | ");
      const flatNames = summary.flatRows.map((f) => f.name).join(", ");

      try {
        await api.post("/leads", {
          name: cleanName,
          email: cleanEmail,
          phone: "",
          project_name: summary.flatRows[0]?.name || calculator.name,
          property_id: matchedFlats[0]?.id || matchedFlats[0]?._id || null,
          property_title: `${calculator.name} (${targetBudget.budgetLabel})`,
          location: formatPropertyLocationDisplay(
            matchedFlats[0] || { location: "Kolkata" }
          ),
          source: "calculator_pdf_email",
          message: `[PDF Breakdown] ${calculator.name} | Budget: ${targetBudget.budgetLabel} | ${keyResults} | Matched Flats: ${flatNames}`,
        });
      } catch {
        // Non-blocking: PDF download still completes cleanly
      }

      setLeadSubmitted({
        mode: "email",
        message:
          "Your PDF breakdown has downloaded and your request is saved with our Kolkata advisory desk.",
      });
      toast.success("PDF downloaded & request saved!");
    } finally {
      setLeadSubmitting(false);
    }
  };

  const breadcrumbItems = [
    { name: "Home", path: "/" },
    { name: "Calculators", path: "/calculators" },
    { name: calculator.name, path: `/calculators/${calculator.slug}` },
  ];

  const calcSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: calculator.name,
    description: calculator.description,
    url: `https://astittva.in/calculators/${calculator.slug}`,
    applicationCategory: "BusinessApplication",
    operatingSystem: "All",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    provider: {
      "@type": "RealEstateAgent",
      "@id": "https://astittva.in/#organization",
      name: "Astittva Marketing",
    },
  };

  const pageSchemas = [calcSchema, buildBreadcrumbSchema(breadcrumbItems)];
  if (Array.isArray(calculator.faqs) && calculator.faqs.length > 0) {
    pageSchemas.push(buildFaqSchema(calculator.faqs));
  }

  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#201B15] pt-24 sm:pt-28 pb-20">
      <Seo
        title={calculator.seoTitle || `${calculator.name} | Astittva`}
        description={
          calculator.seoDescription ||
          `${calculator.description} Calculate online for free with real-time financial math for Kolkata properties.`
        }
        path={`/calculators/${calculator.slug}`}
        schema={pageSchemas}
      />

      {/* Top Header & Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8">
        {/* Breadcrumb Navigation */}
        <div data-nosnippet="" className="flex items-center gap-1.5 text-[12px] text-[#544341] mb-6">
          <Link to="/" className="hover:text-[#4B0F0F] transition-colors inline-flex items-center min-h-[44px] px-1">
            Home
          </Link>
          <span>/</span>
          <Link to="/calculators" className="hover:text-[#4B0F0F] transition-colors inline-flex items-center min-h-[44px] px-1">
            Calculators
          </Link>
          <span>/</span>
          <span className="text-[#201B15] font-medium px-1">{calculator.shortName}</span>
        </div>

        {/* Header Content */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#DAC1BF]">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-[10px] bg-[#4B0F0F] text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
              <CalculatorIcon name={calculator.iconName} className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#4B0F0F]/[0.08] text-[#4B0F0F]">
                  {calculator.categoryLabel}
                </span>
                <span className="text-[11px] font-medium text-[#544341]">
                  Target: {calculator.targetAudience}
                </span>
              </div>
              <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#201B15]">
                {calculator.name}
              </h1>
              <p className="mt-2 text-[13px] sm:text-[14px] text-[#544341] max-w-2xl leading-relaxed">
                {calculator.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start md:self-center">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-[6px] text-[12px] font-semibold text-[#544341] bg-white border border-[#DAC1BF] hover:text-[#4B0F0F] hover:border-[#4B0F0F]/30 transition-colors shadow-xs"
              title="Share this calculator"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
            <Link
              to="/calculators"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-[6px] text-[12px] font-semibold text-[#4B0F0F] bg-[#4B0F0F]/[0.06] hover:bg-[#4B0F0F]/[0.12] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Calculators</span>
            </Link>
          </div>
        </div>

        {/* Main Two-Column Layout: Inputs (Left) & Results (Right) */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Inputs Form (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-[10px] border border-[#DAC1BF] p-6 sm:p-8 shadow-xs">
              <h2 className="text-[14px] font-bold tracking-wider uppercase text-[#4B0F0F] mb-6 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#8A501C]" />
                <span>Input Parameters</span>
              </h2>

              <div className="space-y-6">
                {calculator.fields.map((field) => {
                  const val = inputs[field.key] !== undefined ? inputs[field.key] : "";

                  return (
                    <div key={field.key} className="space-y-2.5 pb-5 border-b border-[#FDF2E7] last:border-0 last:pb-0">
                      <div className="flex items-center justify-between gap-4">
                        <label className="text-[13px] sm:text-[14px] font-semibold text-[#201B15]">
                          {field.label}
                        </label>
                        {field.type === "currency" && (
                          <span className="text-[13px] font-bold text-[#4B0F0F]">
                            {formatIndianCurrency(val)}
                          </span>
                        )}
                        {field.type === "percent" && (
                          <span className="text-[13px] font-bold text-[#4B0F0F]">
                            {val}%
                          </span>
                        )}
                        {field.type === "number" && field.key === "tenureYears" && (
                          <span className="text-[13px] font-bold text-[#4B0F0F]">
                            {val} Years
                          </span>
                        )}
                      </div>

                      {/* Select Field */}
                      {field.type === "select" && (
                        <select
                          value={val}
                          onChange={(e) => handleInputChange(field.key, e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] border border-[#DAC1BF] bg-[#FFF8F4] text-[13px] font-medium text-[#201B15] focus:outline-none focus:border-[#4B0F0F] transition-colors"
                        >
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      )}

                      {/* Number / Currency / Percent Input with Range Slider */}
                      {field.type !== "select" && (
                        <div className="space-y-3">
                          <div className="relative">
                            <input
                              type="number"
                              min={field.min}
                              max={field.max}
                              step={field.step}
                              value={val}
                              onChange={(e) =>
                                handleInputChange(field.key, parseFloat(e.target.value) || 0)
                              }
                              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-[6px] border border-[#DAC1BF] bg-[#FFF8F4] text-[14px] font-semibold text-[#201B15] focus:outline-none focus:border-[#4B0F0F] transition-colors"
                            />
                            {field.type === "percent" && (
                              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[#544341]">
                                %
                              </span>
                            )}
                          </div>

                          {/* Range Slider for quick tactile adjustment */}
                          {field.min !== undefined && field.max !== undefined && (
                            <div className="flex items-center gap-3 pt-1">
                              <input
                                type="range"
                                aria-label={field.label}
                                min={field.min}
                                max={field.max}
                                step={field.step}
                                value={val}
                                onChange={(e) =>
                                  handleInputChange(field.key, parseFloat(e.target.value) || 0)
                                }
                                className="w-full min-h-[44px] py-3 accent-[#4B0F0F] cursor-pointer"
                              />
                            </div>
                          )}

                          {/* Quick Preset Buttons */}
                          {field.quickPresets && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <span className="text-[11px] text-[#544341] font-medium">Quick:</span>
                              {field.quickPresets.map((preset) => (
                                <button
                                  key={preset}
                                  type="button"
                                  onClick={() => handleInputChange(field.key, preset)}
                                  className={`min-w-[44px] min-h-[44px] px-3 py-2 rounded-[4px] text-[11px] font-semibold transition-colors ${
                                    val === preset
                                      ? "bg-[#4B0F0F] text-white"
                                      : "bg-[#FDF2E7] text-[#544341] hover:bg-[#DAC1BF]"
                                  }`}
                                >
                                  {field.type === "currency"
                                    ? formatIndianCurrency(preset)
                                    : `${preset}${field.type === "percent" ? "%" : ""}`}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT: Results Display (5 cols) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-28">
            <div className="bg-white rounded-[10px] border border-[#DAC1BF] p-6 sm:p-7 shadow-sm">
              <h2 className="text-[13px] font-bold tracking-wider uppercase text-[#8A501C] mb-4">
                Calculated Estimate
              </h2>

              {/* Dynamic Result Views Based on Calculator ID */}
              {renderCalculatorResults(calculator.id, results, inputs)}

              {/* Warm Lead Capture: WhatsApp / Email Calculation PDF */}
              <div className="mt-6 pt-5 border-t border-[#DAC1BF]">
                <button
                  type="button"
                  onClick={() => {
                    setPdfOpen((prev) => !prev);
                    setLeadSubmitted(null);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-[8px] bg-[#4B0F0F] hover:bg-[#3A0B0B] text-white text-[13px] sm:text-[14px] font-semibold shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Email / WhatsApp My Calculation PDF</span>
                </button>
                <p className="mt-2 text-center text-[11px] font-medium text-[#544341]">
                  Instant PDF breakdown • No spam calls
                </p>

                {pdfOpen && (
                  <div className="mt-4 p-4 rounded-[8px] bg-[#FFF8F4] border border-[#DAC1BF] text-left">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#201B15]">
                        <FileText className="w-3.5 h-3.5 text-[#4B0F0F]" />
                        <span>Get Branded PDF Report</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPdfOpen(false)}
                        aria-label="Close PDF drawer"
                        className="p-1 rounded text-[#544341] hover:text-[#201B15]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-[6px] bg-white border border-[#DAC1BF] mb-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPdfTab("whatsapp");
                          setLeadSubmitted(null);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[4px] text-[12px] font-semibold transition-colors ${
                          pdfTab === "whatsapp"
                            ? "bg-[#15803D] text-white"
                            : "text-[#544341] hover:text-[#201B15]"
                        }`}
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPdfTab("email");
                          setLeadSubmitted(null);
                        }}
                        className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-[4px] text-[12px] font-semibold transition-colors ${
                          pdfTab === "email"
                            ? "bg-[#4B0F0F] text-white"
                            : "text-[#544341] hover:text-[#201B15]"
                        }`}
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Email</span>
                      </button>
                    </div>

                    {leadSubmitted ? (
                      <div className="space-y-2.5 py-1">
                        <div className="flex items-start gap-2 text-[12px] text-[#15803D] font-medium">
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>{leadSubmitted.message}</span>
                        </div>
                        {leadSubmitted.waUrl && (
                          <a
                            href={leadSubmitted.waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-[6px] bg-[#15803D] hover:bg-[#166534] text-white text-[12px] font-semibold transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Open WhatsApp Summary →</span>
                          </a>
                        )}
                      </div>
                    ) : (
                      <form onSubmit={handlePdfSubmit} className="space-y-2.5">
                        <div>
                          <label className="block text-[11px] font-semibold text-[#544341] mb-1">
                            Your Name
                          </label>
                          <input
                            type="text"
                            required
                            value={leadName}
                            onChange={(e) => setLeadName(e.target.value)}
                            placeholder="e.g. Anirban Sen"
                            className="w-full px-3 py-2 text-[13px] bg-white border border-[#DAC1BF] rounded-[6px] text-[#201B15] focus:outline-none focus:ring-1 focus:ring-[#4B0F0F]"
                          />
                        </div>

                        {pdfTab === "whatsapp" ? (
                          <div>
                            <label className="block text-[11px] font-semibold text-[#544341] mb-1">
                              WhatsApp / Phone (India or NRI)
                            </label>
                            <input
                              type="tel"
                              required
                              value={leadPhone}
                              onChange={(e) => setLeadPhone(e.target.value)}
                              placeholder="+91 98300 00000 / +971 50..."
                              className="w-full px-3 py-2 text-[13px] bg-white border border-[#DAC1BF] rounded-[6px] text-[#201B15] focus:outline-none focus:ring-1 focus:ring-[#15803D]"
                            />
                          </div>
                        ) : (
                          <div>
                            <label className="block text-[11px] font-semibold text-[#544341] mb-1">
                              Email Address
                            </label>
                            <input
                              type="email"
                              required
                              value={leadEmail}
                              onChange={(e) => setLeadEmail(e.target.value)}
                              placeholder="you@example.com"
                              className="w-full px-3 py-2 text-[13px] bg-white border border-[#DAC1BF] rounded-[6px] text-[#201B15] focus:outline-none focus:ring-1 focus:ring-[#4B0F0F]"
                            />
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={leadSubmitting}
                          className={`w-full py-2.5 px-3 rounded-[6px] text-white text-[12px] font-semibold transition-colors disabled:opacity-60 ${
                            pdfTab === "whatsapp"
                              ? "bg-[#15803D] hover:bg-[#166534]"
                              : "bg-[#4B0F0F] hover:bg-[#3A0B0B]"
                          }`}
                        >
                          {leadSubmitting
                            ? "Preparing PDF..."
                            : pdfTab === "whatsapp"
                              ? "Download PDF & Send on WhatsApp"
                              : "Download PDF & Save Request"}
                        </button>
                      </form>
                    )}
                  </div>
                )}

                <p className="mt-4 text-center text-[12px] text-[#544341]">
                  Need help verifying bank APF or WBRERA docs?{" "}
                  <Link
                    to="/contact"
                    className="font-semibold text-[#4B0F0F] underline underline-offset-2 hover:text-[#8A501C]"
                  >
                    Talk to an advisor →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Kolkata Flats Matching User Budget */}
        {matchedFlats.length > 0 && (
          <section
            id="matching-flats"
            className="mt-12 p-6 sm:p-8 rounded-[12px] bg-white border border-[#DAC1BF] shadow-xs"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-[#FDF2E7]">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider uppercase text-[#8A501C]">
                  <BadgeCheck className="w-4 h-4 text-[#4B0F0F]" />
                  <span>WBRERA Verified Kolkata Matches</span>
                </div>
                <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-bold text-[#201B15]">
                  Verified Kolkata Flats Matching Your {targetBudget.budgetLabel} Budget
                </h2>
                <p className="mt-1.5 text-[13px] text-[#544341] max-w-2xl">
                  Closest RERA-registered projects across New Town, Rajarhat, EM Bypass & South Kolkata calibrated around your current calculation.
                </p>
              </div>

              <a
                href={whatsappLink(matchedFlatsMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-[#15803D] hover:bg-[#166534] text-white text-[13px] font-semibold shadow-sm transition-colors shrink-0"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Get Full Price Sheet &amp; Floor Plans on WhatsApp →</span>
              </a>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {matchedFlats.map((flat) => {
                const flatSlug = flat.slug || buildPropertySlug(flat);
                const imgSrc = fileUrl(flat.featured_image || flat.images?.[0], 600);
                const cleanTitle = formatPropertyTitleName(flat.project_name || flat.title);
                const cleanLocation = formatPropertyLocationDisplay(flat);
                const cleanPrice = formatPropertyPriceDisplay(flat);
                const cleanBhk = formatBhkSummary(flat.bedrooms);
                const cleanArea = formatPropertyAreaDisplay(flat.area_sqft);

                return (
                  <Link
                    key={flat.id || flat._id || flatSlug}
                    to={`/properties/${flatSlug}`}
                    className="group rounded-[10px] overflow-hidden bg-[#FFF8F4] border border-[#DAC1BF] hover:border-[#4B0F0F]/40 hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="relative h-40 bg-[#F3E7DD] overflow-hidden">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={`${cleanTitle} in ${cleanLocation}`}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#8A501C]/60">
                          <Home className="w-8 h-8" />
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/95 text-[#4B0F0F] shadow-xs">
                        {flat._inTargetBand ? "Budget Fit" : "Verified Match"}
                      </span>
                      {flat.rera_number && (
                        <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#201B15]/80 text-white">
                          WBRERA Verified
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-[17px] font-bold text-[#201B15] group-hover:text-[#4B0F0F] transition-colors">
                          {cleanTitle}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-[12px] text-[#544341]">
                          <MapPin className="w-3.5 h-3.5 text-[#8A501C] shrink-0" />
                          <span>{cleanLocation}</span>
                        </p>

                        <div className="mt-3 pt-3 border-t border-[#DAC1BF]/70 flex items-baseline justify-between gap-2">
                          <span className="text-[15px] font-bold text-[#4B0F0F]">
                            {cleanPrice}
                          </span>
                          {cleanBhk && (
                            <span className="text-[11px] font-semibold text-[#544341] bg-white px-2 py-0.5 rounded border border-[#DAC1BF]">
                              {cleanBhk}
                            </span>
                          )}
                        </div>
                        {cleanArea && cleanArea !== "—" && (
                          <p className="mt-1.5 text-[11px] text-[#544341] truncate">
                            {cleanArea}
                          </p>
                        )}
                      </div>

                      <div className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-[#8A501C] group-hover:text-[#4B0F0F]">
                        <span>View Project &amp; Floor Plan</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* Structured Kolkata Buyer Guide & FAQs (Always Crawl-Visible) */}
        {(calculator.guide || (Array.isArray(calculator.faqs) && calculator.faqs.length > 0)) && (
          <div className="mt-12 space-y-10">
            {calculator.guide && (
              <article className="bg-white rounded-[12px] border border-[#DAC1BF] p-6 sm:p-9 shadow-xs">
                {calculator.guide.eyebrow && (
                  <p className="text-[11px] font-bold tracking-wider uppercase text-[#8A501C]">
                    {calculator.guide.eyebrow}
                  </p>
                )}
                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-[#201B15]">
                  {calculator.guide.heading}
                </h2>
                <p className="mt-3 text-[15px] text-[#544341] leading-relaxed">
                  {calculator.guide.intro}
                </p>

                <div className="mt-8 space-y-8">
                  {(calculator.guide.sections || []).map((section, idx) => (
                    <section
                      key={section.subheading || idx}
                      className="pt-6 border-t border-[#FDF2E7]"
                    >
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-[#4B0F0F]">
                        {section.subheading}
                      </h3>

                      {(section.paragraphs || []).map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="mt-2.5 text-[14px] sm:text-[15px] text-[#544341] leading-relaxed"
                        >
                          {para}
                        </p>
                      ))}

                      {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                        <ul className="mt-3 space-y-2 pl-5 list-disc text-[14px] text-[#544341] leading-relaxed">
                          {section.bullets.map((bullet, bIdx) => (
                            <li key={bIdx}>{bullet}</li>
                          ))}
                        </ul>
                      )}

                      {section.table &&
                        Array.isArray(section.table.headers) &&
                        Array.isArray(section.table.rows) && (
                          <div className="mt-4 overflow-x-auto rounded-[8px] border border-[#DAC1BF]">
                            <table className="w-full text-left border-collapse text-[13px]">
                              <thead>
                                <tr className="bg-[#FAF3EC] text-[#201B15] font-bold">
                                  {section.table.headers.map((header, hIdx) => (
                                    <th
                                      key={hIdx}
                                      className="px-4 py-2.5 border-b border-[#DAC1BF]"
                                    >
                                      {header}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {section.table.rows.map((row, rIdx) => (
                                  <tr
                                    key={rIdx}
                                    className="odd:bg-white even:bg-[#FFF8F4] text-[#544341]"
                                  >
                                    {row.map((cell, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="px-4 py-2.5 border-b border-[#FDF2E7]"
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                    </section>
                  ))}
                </div>
              </article>
            )}

            {Array.isArray(calculator.faqs) && calculator.faqs.length > 0 && (
              <section
                aria-labelledby="calculator-faq-heading"
                className="bg-white rounded-[12px] border border-[#DAC1BF] p-6 sm:p-9 shadow-xs"
              >
                <p className="text-[11px] font-bold tracking-wider uppercase text-[#8A501C]">
                  Kolkata Homebuyer Answers
                </p>
                <h2
                  id="calculator-faq-heading"
                  className="mt-1.5 font-serif text-2xl font-bold text-[#201B15]"
                >
                  Frequently Asked Questions: {calculator.shortName || calculator.name}
                </h2>

                <div className="mt-5 space-y-3">
                  {calculator.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div
                        key={faq.q || idx}
                        className="rounded-[8px] border border-[#DAC1BF] bg-[#FFF8F4] overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                          aria-expanded={isOpen}
                          className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-[14px] sm:text-[15px] font-bold text-[#201B15] hover:text-[#4B0F0F] transition-colors"
                        >
                          <span>{faq.q}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#8A501C] shrink-0 transition-transform duration-200 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        <div
                          className={
                            isOpen
                              ? "px-5 pb-4 text-[14px] text-[#544341] leading-relaxed"
                              : "hidden"
                          }
                        >
                          {faq.a}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Related Calculators in the same category */}
        {relatedCalculators.length > 0 && (
          <div className="mt-16 pt-10 border-t border-[#DAC1BF]">
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#201B15] mb-6">
              More Calculators for {calculator.categoryLabel}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedCalculators.map((rc) => (
                <Link
                  key={rc.id}
                  to={rc.path}
                  className="p-5 rounded-[8px] bg-white border border-[#DAC1BF] hover:border-[#4B0F0F]/40 hover:shadow-xs transition-all group"
                >
                  <div className="w-9 h-9 rounded-[6px] bg-[#4B0F0F]/[0.08] text-[#4B0F0F] flex items-center justify-center mb-3 group-hover:bg-[#4B0F0F] group-hover:text-white transition-colors">
                    <CalculatorIcon name={rc.iconName} className="w-4 h-4" />
                  </div>
                  <h4 className="font-serif text-[16px] font-bold text-[#201B15] group-hover:text-[#4B0F0F] transition-colors">
                    {rc.name}
                  </h4>
                  <p className="mt-1 text-[12px] text-[#544341] line-clamp-2">
                    {rc.shortDescription}
                  </p>
                  <div className="mt-3 flex items-center gap-1 text-[12px] font-semibold text-[#8A501C] group-hover:text-[#4B0F0F]">
                    <span>Calculate</span>
                    <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <footer data-nosnippet="" className="mt-12 pt-6 border-t border-[#DAC1BF]">
          <p className="text-xs text-[#544341] text-center">
            Estimates for guidance only. Confirm with a registered professional.
          </p>
        </footer>
      </div>
    </div>
  );
}

// ----------------------------------------------------------------------
// Specific KPI Renderers for Each Calculator
// ----------------------------------------------------------------------
function renderCalculatorResults(id, results, inputs) {
  if (!results) return null;

  switch (id) {
    case "home-loan-emi":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Monthly Home Loan EMI
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.monthlyEmi)}
              <span className="text-[13px] font-sans font-normal text-[#544341]"> / month</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Principal Amount</span>
              <div className="text-[15px] font-bold text-[#201B15] mt-0.5">
                {formatIndianCurrency(results.principalAmount)}
              </div>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Total Interest</span>
              <div className="text-[15px] font-bold text-[#8A501C] mt-0.5">
                {formatIndianCurrency(results.totalInterest)}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex items-center justify-between">
            <span className="text-[12px] text-[#544341]">Total Repayment (Principal + Interest)</span>
            <span className="text-[15px] font-bold text-[#201B15]">
              {formatIndianCurrency(results.totalPayment)}
            </span>
          </div>

          {/* Visual Breakdown Bar */}
          <div>
            <div className="flex justify-between text-[11px] font-medium text-[#544341] mb-1.5">
              <span>Principal: {100 - (results.interestRatio || 0)}%</span>
              <span>Interest: {results.interestRatio || 0}%</span>
            </div>
            <div className="h-2.5 w-full bg-[#DAC1BF] rounded-full overflow-hidden flex">
              <div
                className="bg-[#4B0F0F] h-full"
                style={{ width: `${100 - (results.interestRatio || 0)}%` }}
              />
              <div
                className="bg-[#8A501C] h-full"
                style={{ width: `${results.interestRatio || 0}%` }}
              />
            </div>
          </div>
        </div>
      );

    case "property-affordability":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Maximum Property Budget
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.totalBudget)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Max Home Loan Capacity</span>
              <div className="text-[15px] font-bold text-[#201B15] mt-0.5">
                {formatIndianCurrency(results.maxLoanCapacity)}
              </div>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Down Payment Cash</span>
              <div className="text-[15px] font-bold text-[#8A501C] mt-0.5">
                {formatIndianCurrency(results.downPaymentSavings)}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex items-center justify-between">
            <span className="text-[12px] text-[#544341]">Max Allowable Monthly EMI (50% FOIR)</span>
            <span className="text-[15px] font-bold text-[#201B15]">
              {formatIndianCurrency(results.maxMonthlyEmi)}/mo
            </span>
          </div>
        </div>
      );

    case "rent-vs-buy":
      return (
        <div className="space-y-5">
          <div
            className={`p-4 rounded-[8px] border ${
              results.isBuyingBetter
                ? "bg-[#4B0F0F]/[0.06] border-[#4B0F0F]/20"
                : "bg-[#8A501C]/[0.08] border-[#8A501C]/20"
            }`}
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Financial Verdict ({inputs.timeHorizon} Years)
            </span>
            <div className="font-serif text-2xl font-extrabold text-[#4B0F0F] mt-1">
              {results.verdict}
            </div>
            <div className="text-[12px] text-[#544341] mt-1">
              Net Wealth Difference: <strong className="text-[#201B15]">{formatIndianCurrency(results.netDifference)}</strong>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Total Rent Paid Out</span>
              <div className="text-[15px] font-bold text-[#201B15] mt-0.5">
                {formatIndianCurrency(results.totalRentPaid)}
              </div>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Future Property Value</span>
              <div className="text-[15px] font-bold text-[#8A501C] mt-0.5">
                {formatIndianCurrency(results.futurePropertyValue)}
              </div>
            </div>
          </div>
        </div>
      );

    case "down-payment":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Total Upfront Cash Required
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.totalUpfront)}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Down Payment to Builder/Seller ({inputs.downPaymentPercent}%)</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.downPaymentAmount)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Stamp Duty &amp; Govt Registration ({inputs.stampDutyPercent}%)</span>
              <strong className="text-[#8A501C]">{formatIndianCurrency(results.stampDuty)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Furnishing &amp; Incidental Buffer</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.bufferAmount)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Remaining Home Loan Amount</span>
              <strong className="text-[#4B0F0F]">{formatIndianCurrency(results.loanAmount)}</strong>
            </div>
          </div>
        </div>
      );

    case "registration-cost":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Total Registration &amp; Stamp Duty
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.totalCost)}
            </div>
            <div className="text-[12px] text-[#544341] mt-1">
              Effective Cost: <strong className="text-[#201B15]">{results.effectiveRate}%</strong> of property value
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Stamp Duty ({inputs.locationType === "urban" ? "6% Urban" : "5% Rural"})</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.stampDuty)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Registration Fee (1% SRO)</span>
              <strong className="text-[#8A501C]">{formatIndianCurrency(results.registrationFee)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Legal &amp; Mutation Charges</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.legalCharges)}</strong>
            </div>
          </div>
        </div>
      );

    case "property-roi":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Total Return on Investment (ROI)
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {results.totalRoiPct}%
              <span className="text-[13px] font-sans font-medium text-[#8A501C] ml-2">
                ({results.cagr}% Annual CAGR)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Total Net Profit</span>
              <div className="text-[15px] font-bold text-[#201B15] mt-0.5">
                {formatIndianCurrency(results.netProfit)}
              </div>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Capital Gains</span>
              <div className="text-[15px] font-bold text-[#8A501C] mt-0.5">
                {formatIndianCurrency(results.capitalGains)}
              </div>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
            <span className="text-[#544341]">Rental Income Collected ({inputs.holdingYears} Yrs)</span>
            <strong className="text-[#201B15]">{formatIndianCurrency(results.totalRentCollected)}</strong>
          </div>
        </div>
      );

    case "rental-yield":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Net Rental Yield
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {results.netYield}%
              <span className="text-[13px] font-sans font-medium text-[#544341] ml-2">
                (Gross: {results.grossYield}%)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Net Annual Rental Income</span>
              <div className="text-[15px] font-bold text-[#201B15] mt-0.5">
                {formatIndianCurrency(results.netAnnualIncome)}
              </div>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF]">
              <span className="text-[11px] text-[#544341]">Monthly Cash Flow</span>
              <div className="text-[15px] font-bold text-[#8A501C] mt-0.5">
                {formatIndianCurrency(results.monthlyNetCashflow)}
              </div>
            </div>
          </div>
        </div>
      );

    case "property-appreciation":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Estimated Future Value ({inputs.years} Years)
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.futureValue)}
            </div>
            <div className="text-[12px] text-[#544341] mt-1">
              Wealth Multiplier: <strong className="text-[#8A501C]">{results.multiplier}</strong>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
            <span className="text-[#544341]">Total Value Growth</span>
            <strong className="text-[#4B0F0F]">{formatIndianCurrency(results.totalGrowth)}</strong>
          </div>

          {results.milestones && (
            <div className="space-y-1.5 pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#544341]">Milestone Projections</span>
              {results.milestones.map((m) => (
                <div key={m.year} className="flex justify-between items-center text-[12px] py-1 border-b border-[#FDF2E7]">
                  <span className="text-[#544341]">Year {m.year}</span>
                  <span className="font-semibold text-[#201B15]">{formatIndianCurrency(m.value)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );

    case "area-conversion":
      return (
        <div className="space-y-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#544341]">
            Converted Values Across Units
          </span>
          <div className="space-y-2">
            <div className="p-2.5 rounded-[6px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15 flex justify-between items-center text-[13px]">
              <span className="text-[#4B0F0F] font-semibold">Square Feet (Sq. Ft.)</span>
              <strong className="text-[#4B0F0F] font-mono text-[14px]">{results.sqft}</strong>
            </div>
            <div className="p-2.5 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Square Meters (Sq. M.)</span>
              <strong className="text-[#201B15] font-mono">{results.sqm}</strong>
            </div>
            <div className="p-2.5 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Square Yards / Gaj</span>
              <strong className="text-[#201B15] font-mono">{results.sqyd}</strong>
            </div>
            <div className="p-2.5 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Kottah / Katha (Bengal: 720 sqft)</span>
              <strong className="text-[#8A501C] font-mono">{results.kottah}</strong>
            </div>
            <div className="p-2.5 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Bigha (Bengal: 20 Kottah)</span>
              <strong className="text-[#201B15] font-mono">{results.bigha}</strong>
            </div>
            <div className="p-2.5 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Acres</span>
              <strong className="text-[#201B15] font-mono">{results.acre}</strong>
            </div>
            <div className="p-2.5 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Hectares</span>
              <strong className="text-[#201B15] font-mono">{results.hectare}</strong>
            </div>
          </div>
        </div>
      );

    case "price-per-sqft":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Super Built-up Rate
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              ₹{results.ratePerSbu?.toLocaleString("en-IN")}
              <span className="text-[13px] font-sans font-normal text-[#544341]"> / sq. ft.</span>
            </div>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
            <span className="text-[#544341]">Carpet Area True Rate</span>
            <strong className="text-[#8A501C]">₹{results.ratePerCarpet?.toLocaleString("en-IN")} / sq. ft.</strong>
          </div>

          <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
            <span className="text-[#544341]">Developer Loading Factor</span>
            <strong className="text-[#201B15]">{results.loadingFactor}%</strong>
          </div>
        </div>
      );

    case "construction-cost":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Total Construction Budget
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.totalCost)}
            </div>
            <div className="text-[12px] text-[#544341] mt-1">
              Slab Area: <strong>{results.totalSlabArea?.toLocaleString("en-IN")} sq. ft.</strong> @ ₹{results.ratePerSqft}/sqft
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Structure &amp; Civil Works (55%)</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.civilCost)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Finishing, Flooring &amp; Paint (30%)</span>
              <strong className="text-[#8A501C]">{formatIndianCurrency(results.finishingCost)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Electrical, Plumbing &amp; Sanitary (15%)</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.mepCost)}</strong>
            </div>
          </div>
        </div>
      );

    case "brokerage":
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-[8px] bg-[#4B0F0F]/[0.06] border border-[#4B0F0F]/15">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
              Total Brokerage Payable (with GST)
            </span>
            <div className="font-serif text-3xl font-extrabold text-[#4B0F0F] mt-1">
              {formatIndianCurrency(results.totalPayable)}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Base Professional Fee</span>
              <strong className="text-[#201B15]">{formatIndianCurrency(results.baseCommission)}</strong>
            </div>
            <div className="p-3 rounded-[6px] bg-[#FFF8F4] border border-[#DAC1BF] flex justify-between items-center text-[13px]">
              <span className="text-[#544341]">Statutory 18% GST</span>
              <strong className="text-[#8A501C]">{formatIndianCurrency(results.gstAmount)}</strong>
            </div>
          </div>
        </div>
      );

    default:
      return null;
  }
}
