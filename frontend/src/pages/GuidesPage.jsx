import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Building2,
  Compass,
  Landmark,
  BookOpen,
  Globe,
  FileCheck2,
  ShieldAlert,
  Scale,
  Receipt,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Search,
} from "lucide-react";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema } from "@/lib/seoConfig";
import { GUIDE_CATEGORIES, GUIDES } from "@/data/guidesData";

const ICON_MAP = {
  MapPin,
  Building2,
  Compass,
  Landmark,
  BookOpen,
  Globe,
  FileCheck2,
  ShieldAlert,
  Scale,
  Receipt,
  ShieldCheck,
  CheckCircle2,
};

export default function GuidesPage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GUIDES.filter((g) => {
      const matchesCat = activeCategory === "all" || g.category === activeCategory;
      const matchesQuery =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.shortDescription.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q) ||
        g.badge.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, searchQuery]);

  const categoriesToShow =
    activeCategory === "all"
      ? GUIDE_CATEGORIES
      : GUIDE_CATEGORIES.filter((c) => c.id === activeCategory);

  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#201B15]">
      <Seo
        title="Real Estate Guidance | Kolkata Buyer, WBRERA & Location Hubs"
        description="Explore curated Kolkata real estate guidance covering EM Bypass, New Town, Rajarhat, New Alipore, WBRERA checks, West Bengal stamp duty, and homebuyer checklists."
        path="/guides"
        schema={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Guidance", path: "/guides" },
        ])}
      />

      {/* Editorial Header */}
      <section className="pt-28 sm:pt-32 pb-10 sm:pb-12 border-b border-[#DAC1BF] bg-gradient-to-b from-[#FDF2E7] to-[#FFF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav data-nosnippet="" aria-label="Breadcrumb" className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#544341] flex items-center gap-2">
            <Link to="/" className="hover:text-[#8A501C] transition-colors">Home</Link>
            <span aria-hidden="true">/</span>
            <span className="text-[#8A501C]">Guidance</span>
          </nav>

          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold tracking-[0.22em] uppercase text-[#8A501C] mb-3">
              <span className="w-6 h-[1.5px] bg-[#C9854C]" />
              <span>Astittva Advisory Library</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#2C0002] leading-tight mb-4">
              Kolkata Real Estate Guidance
            </h1>
            <p className="text-base sm:text-lg text-[#544341] leading-relaxed">
              Practical micro-market handbooks, WBRERA verification steps, West Bengal stamp duty breakdowns, and buyer checklists curated for informed property decisions.
            </p>
          </div>

          {/* Search & Category Filter Bar */}
          <div className="mt-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                  activeCategory === "all"
                    ? "bg-[#4B0F0F] text-white border-[#4B0F0F]"
                    : "bg-white text-[#544341] border-[#DAC1BF] hover:border-[#8A501C] hover:text-[#2C0002]"
                }`}
              >
                All Guides ({GUIDES.length})
              </button>
              {GUIDE_CATEGORIES.map((cat) => {
                const count = GUIDES.filter((g) => g.category === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                      activeCategory === cat.id
                        ? "bg-[#4B0F0F] text-white border-[#4B0F0F]"
                        : "bg-white text-[#544341] border-[#DAC1BF] hover:border-[#8A501C] hover:text-[#2C0002]"
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-80 shrink-0">
              <Search className="w-4 h-4 text-[#8A501C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guides, RERA, stamp duty..."
                aria-label="Search guides"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-[#DAC1BF] text-sm text-[#201B15] placeholder:text-[#7E6C69] focus:outline-none focus:border-[#8A501C] focus:ring-2 focus:ring-[#C9854C]/20"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Guides Grid by Category */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          {filteredGuides.length === 0 ? (
            <div className="bg-white border border-[#DAC1BF] rounded-xl p-10 text-center">
              <p className="font-display text-xl font-semibold text-[#2C0002] mb-2">
                No matching guides found
              </p>
              <p className="text-sm text-[#544341] mb-5">
                Try clearing your search term or switching back to all guide categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setSearchQuery("");
                }}
                className="px-5 py-2.5 rounded-lg bg-[#4B0F0F] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#2C0002] transition-colors"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            categoriesToShow.map((cat) => {
              const items = filteredGuides.filter((g) => g.category === cat.id);
              if (items.length === 0) return null;

              return (
                <div key={cat.id}>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 mb-6 border-b border-[#DAC1BF]">
                    <div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2C0002]">
                        {cat.name}
                      </h2>
                      <p className="text-sm text-[#544341] mt-1">{cat.description}</p>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest text-[#8A501C] shrink-0">
                      {items.length} {items.length === 1 ? "Guide" : "Guides"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {items.map((guide) => {
                      const IconComponent = ICON_MAP[guide.iconName] || BookOpen;
                      return (
                        <Link
                          key={guide.id}
                          to={guide.path}
                          className="group flex flex-col justify-between bg-white border border-[#DAC1BF] rounded-xl p-5 hover:border-[#C9854C] hover:shadow-md transition-all duration-200"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-3 mb-4">
                              <div className="w-10 h-10 rounded-lg bg-[#FDF2E7] border border-[#DAC1BF] text-[#8A501C] group-hover:bg-[#4B0F0F] group-hover:text-white group-hover:border-[#4B0F0F] flex items-center justify-center transition-colors">
                                <IconComponent className="w-5 h-5" />
                              </div>
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FDF2E7] text-[#8A501C] border border-[#DAC1BF]/70">
                                {guide.badge}
                              </span>
                            </div>

                            <h3 className="font-display text-lg font-bold text-[#2C0002] group-hover:text-[#8A501C] transition-colors leading-snug mb-2">
                              {guide.title}
                            </h3>
                            <p className="text-sm text-[#544341] leading-relaxed">
                              {guide.description}
                            </p>
                          </div>

                          <div className="mt-5 pt-3 border-t border-[#DAC1BF]/60 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#4B0F0F] group-hover:text-[#8A501C]">
                            <span>Read Guide</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* Companion Tools & Advisory Strip */}
      <section className="pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#2C0002] text-[#FFF8F4] p-6 sm:p-10 border border-[#C9854C]/40 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#C9854C] mb-2">
                Plan With Confidence
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-2">
                Pair our guides with financial calculators or a 1-on-1 advisory call
              </h2>
              <p className="text-sm text-[#E8DCD5]/85">
                Estimate EMIs, West Bengal stamp duty, rental yields, or speak directly with an Astittva property advisor.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/calculators"
                className="px-5 py-3 rounded-lg bg-[#B87333] hover:bg-[#9E6028] text-white text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2"
              >
                <span>Explore Tools</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="px-5 py-3 rounded-lg border border-white/25 hover:bg-white/10 text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Book Consultation
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
