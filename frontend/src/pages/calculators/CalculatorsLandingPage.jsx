import React from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema } from "@/lib/seoConfig";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CALCULATORS, CALCULATOR_CATEGORIES } from "@/data/calculatorsData";
import CalculatorIcon from "@/components/calculators/CalculatorIcon";

export default function CalculatorsLandingPage() {
  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#201B15]">
      <Seo
        title="Property Calculators | EMI & ROI Tools | Astittva Marketing"
        description="Free property calculators for Kolkata buyers: Home Loan EMI, Affordability, Rental Yield, ROI, West Bengal Stamp Duty and Area Converter by Astittva."
        path="/calculators"
        schema={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Calculators", path: "/calculators" },
        ])}
      />

      {/* ===================== COMPACT EDITORIAL HEADER ===================== */}
      <section className="pt-28 sm:pt-32 pb-8 sm:pb-10 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-0.5 bg-[#C9854C]" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A501C]">
                12 Real-Time Financial Tools
              </span>
            </div>
            <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] lg:leading-[1.15] font-semibold text-[#201B15]">
              Property &amp; Investment Calculators
            </h1>
            <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
              Instant math for Home Loan EMIs, West Bengal stamp duty, rental yields, affordability, and area conversions.
            </p>
          </div>

          {/* Category Quick Jump Pills */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {CALCULATOR_CATEGORIES.map((cat) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="px-4 py-2 rounded border border-[#DAC1BF] bg-white hover:border-[#8A501C] text-xs font-semibold uppercase tracking-wider text-[#2C0002] transition-colors"
              >
                {cat.shortName}
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== CALCULATOR CATEGORIES & CARDS ===================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14 sm:space-y-16">
        {CALCULATOR_CATEGORIES.map((category) => {
          const categoryCalculators = CALCULATORS.filter((c) => c.category === category.id);

          return (
            <section key={category.id} className="relative scroll-mt-28" id={category.id}>
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#DAC1BF]">
                <div>
                  <span className="text-xs font-semibold tracking-[0.18em] uppercase text-[#8A501C]">
                    Category
                  </span>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15] mt-1">
                    {category.name}
                  </h2>
                  <p className="text-sm text-[#544341] mt-1">{category.tagline}</p>
                </div>
                <div className="text-xs font-semibold text-[#2C0002] bg-[#FDF2E7] border border-[#DAC1BF] px-3 py-1 rounded-full self-start sm:self-auto">
                  {categoryCalculators.length} Calculators
                </div>
              </div>

              {/* Grid of Cards */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                {categoryCalculators.map((calc) => (
                  <Link
                    key={calc.id}
                    to={calc.path}
                    className="group relative flex flex-col justify-between p-6 rounded-xl bg-white border border-[#DAC1BF] hover:border-[#8A501C] transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="w-11 h-11 rounded-lg bg-[#FDF2E7] border border-[#DAC1BF] text-[#2C0002] flex items-center justify-center transition-colors group-hover:bg-[#2C0002] group-hover:text-white group-hover:border-[#2C0002]">
                          <CalculatorIcon name={calc.iconName} className="w-5 h-5" />
                        </div>
                        <span className="inline-block text-[11px] font-semibold tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#FFF8F4] text-[#544341] border border-[#DAC1BF]">
                          {calc.targetAudience}
                        </span>
                      </div>

                      <h3 className="font-serif-display text-xl font-semibold text-[#201B15] group-hover:text-[#8A501C] transition-colors leading-snug">
                        {calc.name}
                      </h3>

                      <p className="mt-2 text-sm text-[#544341] leading-relaxed">
                        {calc.shortDescription}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#DAC1BF] flex items-center justify-between text-[#2C0002] group-hover:text-[#8A501C] font-semibold text-xs uppercase tracking-wider transition-colors">
                      <span>Open Calculator</span>
                      <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* ===================== ADVISORY BANNER ===================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-xl p-8 sm:p-10 bg-[#4B0F0F] border border-[#C9854C]/30 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#2C0002] border border-[#C9854C]/30 text-[#FAEFE5] text-[11px] font-semibold uppercase tracking-wider mb-3">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9854C]" />
              <span>Bespoke Real Estate Advisory</span>
            </div>
            <h3 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
              Need personalized advice on your property numbers?
            </h3>
            <p className="mt-2 text-sm sm:text-base text-[#FAEFE5]/90 leading-relaxed">
              Our advisors analyze Kolkata micro-market capital yields, stamp duty estimates, and verified developer inventories for your goals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-[#8A501C] hover:bg-[#C9854C] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Book Consultation</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/properties"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded bg-[#2C0002] hover:bg-[#2C0002]/80 border border-white/40 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Browse Properties</span>
            </Link>
          </div>
        </div>

        <p className="text-xs text-[#544341] text-center mt-8">
          Estimates for guidance only. Confirm final figures with a registered financial or legal professional.
        </p>
      </section>
    </div>
  );
}
