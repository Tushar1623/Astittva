import { useEffect, useState, useCallback } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import {
  Building2,
  ShieldCheck,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  X,
  Star,
  RotateCcw,
} from "lucide-react";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema } from "@/lib/seoConfig";
import {
  canonicalizeFilterLocation,
  getCleanFilterLocationOptions,
  formatPropertyLocation,
} from "@/lib/locations";
import api, { formatApiErrorDetail } from "@/lib/api";
import SafeImage from "@/components/SafeImage";
import { toast } from "sonner";
import { PHONE_DISPLAY, EMAIL } from "@/lib/site";

const PROPERTY_TYPES = [
  "Apartment",
  "Flat",
  "Villa",
  "Independent House",
  "Builder Floor",
  "Plot",
  "Commercial Property",
  "Office",
  "Shop",
];

const BEDROOMS = ["1 BHK", "2 BHK", "3 BHK", "4 BHK", "5+ BHK"];

const BUDGETS = [
  { id: "all", label: "Any Budget", min: null, max: null },
  { id: "u60", label: "Under ₹60 Lakh", min: 0, max: 6000000 },
  { id: "60-100", label: "₹60 Lakh – ₹1 Cr", min: 6000000, max: 10000000 },
  { id: "1-2cr", label: "₹1 Cr – ₹2 Cr", min: 10000000, max: 20000000 },
  { id: "2-3cr", label: "₹2 Cr – ₹3 Cr", min: 20000000, max: 30000000 },
  { id: "3cr-plus", label: "₹3 Cr+", min: 30000000, max: null },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Title-Cleared Due Diligence",
    desc: "Every secondary home undergoes exhaustive legal deed audits, land tenure validation, and encumbrance verification before listing.",
  },
  {
    icon: TrendingUp,
    title: "True Market Valuations",
    desc: "We benchmark against actual registry records and micro-market square-foot trends to deliver realistic, fair valuation discovery.",
  },
  {
    icon: Building2,
    title: "Discreet Private Matchmaking",
    desc: "Direct buyer-seller matchmaking without circular broker syndicates, protecting seller privacy and buyer purchase dignity.",
  },
];

function formatPriceINR(val) {
  if (!val || isNaN(val)) return "Price on Request";
  const num = Number(val);
  if (num >= 10000000) {
    return `₹${(num / 10000000).toFixed(2).replace(/\.00$/, "")} Cr`;
  }
  if (num >= 100000) {
    return `₹${(num / 100000).toFixed(2).replace(/\.00$/, "")} Lakh`;
  }
  return `₹${num.toLocaleString("en-IN")}`;
}

function ResaleListingCard({ property: p, isFeatured = false }) {
  const img = p.featuredImage || (Array.isArray(p.images) && p.images[0]) || "";
  const locationLabel = formatPropertyLocation(p);

  return (
    <Link
      to={`/resale/${p.id}`}
      className="group bg-white rounded-xl border border-[#DAC1BF] hover:border-[#8A501C] overflow-hidden transition-colors flex flex-col"
    >
      <div className="relative aspect-[16/10] bg-[#FDF2E7] overflow-hidden">
        <SafeImage
          src={img}
          alt={`${p.title} - ${p.bedrooms ? p.bedrooms + " BHK " : ""}${p.propertyType || "Resale Property"} in ${locationLabel}`}
          type="resale"
          seed={p.id}
          width={600}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {isFeatured ? (
            <span className="px-2.5 py-1 rounded bg-[#8A501C] text-white text-[10px] font-semibold tracking-wider uppercase flex items-center gap-1">
              <Star className="w-3 h-3 fill-current" /> Featured
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded bg-[#2C0002]/90 text-white text-[10px] font-semibold tracking-wider uppercase">
              Resale
            </span>
          )}
          <span className="px-2.5 py-1 rounded bg-white/95 text-[#201B15] text-[10px] font-semibold tracking-wider uppercase border border-[#DAC1BF]">
            {p.propertyType || "Apartment"}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#8A501C] font-semibold uppercase tracking-wider mb-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{locationLabel}</span>
          </div>
          <h3 className="font-serif-display text-xl font-semibold text-[#201B15] group-hover:text-[#8A501C] transition-colors line-clamp-1 mb-3">
            {p.title}
          </h3>
          <div className="grid grid-cols-3 gap-2 py-3 border-y border-[#DAC1BF] text-xs text-[#544341]">
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#544341]/80">BHK</span>
              <span className="font-semibold text-[#201B15]">
                {p.bedrooms ? `${p.bedrooms} BHK` : "—"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#544341]/80">Area</span>
              <span className="font-semibold text-[#201B15]">
                {p.area ? `${p.area} ${p.areaUnit || "sq.ft."}` : "—"}
              </span>
            </div>
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#544341]/80">
                {isFeatured ? "Status" : "Furnishing"}
              </span>
              <span className="font-semibold text-[#201B15] truncate block">
                {isFeatured ? p.possessionStatus || "Ready" : p.furnishingStatus || "Unfurnished"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[#544341] font-semibold">
              Asking Price
            </span>
            <span className="text-base sm:text-lg font-semibold text-[#2C0002] tabular-nums">
              {formatPriceINR(p.price)}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#2C0002] group-hover:text-[#8A501C]">
            <span>Explore</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export default function ResalePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const routerLocation = useLocation();
  const hasQueryParams = Boolean(
    routerLocation.search && routerLocation.search.replace(/^\?/, "").trim().length > 0
  );

  const [location, setLocationState] = useState(
    canonicalizeFilterLocation(searchParams.get("location") || searchParams.get("city") || "")
  );
  const [propertyType, setPropertyTypeState] = useState(
    searchParams.get("propertyType") || searchParams.get("type") || ""
  );
  const [bedroom, setBedroomState] = useState(
    searchParams.get("bedrooms") || searchParams.get("bhk") || ""
  );
  const [budgetIdx, setBudgetIdxState] = useState(
    searchParams.get("budget") || searchParams.get("price") || "all"
  );
  const [furnishing, setFurnishing] = useState(
    searchParams.get("furnishing") || "Any Furnishing"
  );
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setLocationState(
      canonicalizeFilterLocation(searchParams.get("location") || searchParams.get("city") || "")
    );
    setPropertyTypeState(searchParams.get("propertyType") || searchParams.get("type") || "");
    setBedroomState(searchParams.get("bedrooms") || searchParams.get("bhk") || "");
    setBudgetIdxState(searchParams.get("budget") || searchParams.get("price") || "all");
    setFurnishing(searchParams.get("furnishing") || "Any Furnishing");
  }, [routerLocation.search, searchParams]);

  const updateFilterParam = (key, value, setter) => {
    setter(value);
    const next = new URLSearchParams(searchParams);
    if (key === "location") next.delete("city");
    if (key === "propertyType") next.delete("type");
    if (key === "bedrooms") next.delete("bhk");
    if (key === "budget") next.delete("price");
    if (value && value !== "all" && value !== "Any Furnishing") {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next, { replace: true });
  };

  const setLocation = (v) => updateFilterParam("location", v, setLocationState);
  const setPropertyType = (v) => updateFilterParam("propertyType", v, setPropertyTypeState);
  const setBedroom = (v) => updateFilterParam("bedrooms", v, setBedroomState);
  const setBudgetIdx = (v) => updateFilterParam("budget", v, setBudgetIdxState);

  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sellerForm, setSellerForm] = useState({
    name: "",
    phone: "",
    email: "",
    propertyTitle: "",
    locality: "New Town",
    expectedPrice: "",
    message: "",
  });
  const [submittingSeller, setSubmittingSeller] = useState(false);
  const [submittedSeller, setSubmittedSeller] = useState(false);

  const fetchResaleListings = useCallback(() => {
    setLoading(true);

    const selectedBudget = BUDGETS.find((b) => b.id === budgetIdx);
    const params = {};
    if (location.trim()) params.location = location.trim();
    if (propertyType.trim()) params.propertyType = propertyType.trim();
    if (bedroom.trim()) params.bedrooms = bedroom.replace(/[^0-9]/g, "");
    if (furnishing && furnishing !== "Any Furnishing") params.furnishingStatus = furnishing;
    if (selectedBudget?.min != null) params.minPrice = selectedBudget.min;
    if (selectedBudget?.max != null) params.maxPrice = selectedBudget.max;
    if (sort) params.sort = sort;

    api
      .get("/resale", { params })
      .then(({ data }) => {
        setProperties(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch resale properties:", err);
        toast.error("Failed to load resale properties");
      })
      .finally(() => setLoading(false));
  }, [location, propertyType, bedroom, budgetIdx, furnishing, sort]);

  useEffect(() => {
    fetchResaleListings();
  }, [fetchResaleListings]);

  const handleResetFilters = () => {
    setLocationState("");
    setPropertyTypeState("");
    setBedroomState("");
    setBudgetIdxState("all");
    setFurnishing("Any Furnishing");
    setSort("newest");
    setSearchParams({}, { replace: true });
  };

  const handleSellerSubmit = async (e) => {
    e.preventDefault();
    if (!sellerForm.name.trim() || !sellerForm.phone.trim()) {
      toast.error("Please provide your name and phone number");
      return;
    }

    setSubmittingSeller(true);
    try {
      await api.post("/leads/resale", {
        resalePropertyId: "",
        propertyTitle: sellerForm.propertyTitle || `Resale Listing Request - ${sellerForm.locality}`,
        name: sellerForm.name.trim(),
        phone: sellerForm.phone.trim(),
        email: sellerForm.email.trim(),
        message: `Seller Listing Request | Locality: ${sellerForm.locality} | Expected: ${sellerForm.expectedPrice || "Negotiable"} | Notes: ${sellerForm.message || "None"}`,
        source: "resale-seller-desk",
      });
      setSubmittedSeller(true);
      toast.success("Listing enquiry received! Our Resale Desk will contact you.");
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Failed to submit request");
    } finally {
      setSubmittingSeller(false);
    }
  };

  const featuredProperties = properties.filter((p) => p.featured);
  const locationOptions = getCleanFilterLocationOptions(properties);
  const hasActiveFilters =
    Boolean(location || propertyType || bedroom || budgetIdx !== "all" || furnishing !== "Any Furnishing");

  return (
    <div className="min-h-screen bg-[#FFF8F4] text-[#201B15]">
      <Seo
        title="Resale Properties in Kolkata | Astittva"
        description="Discover verified resale flats in Kolkata, New Town and Rajarhat with Astittva Marketing. Transparent pricing, clear titles, and ready-to-move homes."
        path="/resale"
        robots={hasQueryParams ? "noindex, follow" : undefined}
        schema={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Resale", path: "/resale" },
        ])}
      />

      {/* ===================== HEADER & SEARCH FILTERS ===================== */}
      <section className="pt-28 sm:pt-32 pb-10 bg-[#FDF2E7] border-b border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="max-w-3xl flex flex-col gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-0.5 bg-[#C9854C]" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8A501C]">
                  Verified Secondary Market
                </span>
              </div>
              <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] lg:leading-[1.15] font-semibold text-[#201B15]">
                Resale Homes in Kolkata
              </h1>
              <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                Ready-to-move apartments and resale residences with 30-year title verification, EC checks, and transparent price negotiation.
              </p>
            </div>
            <a
              href="#sell-resale"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs font-semibold uppercase tracking-wider transition-colors shrink-0 self-start lg:self-auto"
            >
              <span>List Your Property</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Search Filter Card */}
          <div className="bg-white rounded-xl p-5 border border-[#DAC1BF]">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8A501C]">
                  Location
                </span>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#877270] rounded-sm text-sm text-[#201B15] focus:outline-none focus:border-[#2C0002]"
                >
                  <option value="">All Locations</option>
                  {locationOptions.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8A501C]">
                  Property Type
                </span>
                <select
                  value={propertyType}
                  onChange={(e) => setPropertyType(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#877270] rounded-sm text-sm text-[#201B15] focus:outline-none focus:border-[#2C0002]"
                >
                  <option value="">All Property Types</option>
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8A501C]">
                  Bedrooms
                </span>
                <select
                  value={bedroom}
                  onChange={(e) => setBedroom(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#877270] rounded-sm text-sm text-[#201B15] focus:outline-none focus:border-[#2C0002]"
                >
                  <option value="">Any Bedrooms</option>
                  {BEDROOMS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] uppercase tracking-wider font-semibold text-[#8A501C]">
                  Price Range
                </span>
                <select
                  value={budgetIdx}
                  onChange={(e) => setBudgetIdx(e.target.value)}
                  className="w-full h-11 px-3 bg-white border border-[#877270] rounded-sm text-sm text-[#201B15] focus:outline-none focus:border-[#2C0002]"
                >
                  {BUDGETS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-[#DAC1BF] text-xs">
                <span className="text-[#544341] text-[11px] uppercase tracking-wider font-semibold">
                  Active Filters:
                </span>
                {location && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDF2E7] text-[#2C0002] border border-[#DAC1BF] font-medium">
                    Location: {location}
                    <button type="button" onClick={() => setLocation("")} aria-label="Remove location filter">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {propertyType && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDF2E7] text-[#2C0002] border border-[#DAC1BF] font-medium">
                    Type: {propertyType}
                    <button type="button" onClick={() => setPropertyType("")} aria-label="Remove type filter">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {bedroom && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDF2E7] text-[#2C0002] border border-[#DAC1BF] font-medium">
                    Bedrooms: {bedroom}
                    <button type="button" onClick={() => setBedroom("")} aria-label="Remove bedrooms filter">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {budgetIdx !== "all" && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#FDF2E7] text-[#2C0002] border border-[#DAC1BF] font-medium">
                    Budget: {BUDGETS.find((b) => b.id === budgetIdx)?.label}
                    <button type="button" onClick={() => setBudgetIdx("all")} aria-label="Remove budget filter">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-xs text-[#8A501C] hover:text-[#2C0002] ml-auto font-semibold transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ===================== LISTINGS MARKETPLACE ===================== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        {featuredProperties.length > 0 && (
          <section>
            <div className="mb-8">
              <span className="text-xs font-semibold tracking-wider uppercase text-[#8A501C] block mb-1">
                Spotlight Portfolio
              </span>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15]">
                Featured Resale Properties
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((p) => (
                <ResaleListingCard key={p.id} property={p} isFeatured={true} />
              ))}
            </div>
          </section>
        )}

        <section>
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-[#DAC1BF]">
            <div>
              <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15]">
                All Resale Listings
              </h2>
              <p className="text-xs sm:text-sm text-[#544341] mt-0.5">
                Showing {properties.length} verified secondary market{" "}
                {properties.length === 1 ? "listing" : "listings"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-[#544341] uppercase tracking-wider font-semibold">
                Sort By:
              </span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 bg-white border border-[#877270] rounded-sm text-xs text-[#201B15] focus:outline-none focus:border-[#2C0002]"
              >
                <option value="newest">Newest First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="area_desc">Largest Area</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="w-8 h-8 border-2 border-[#8A501C] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <span className="text-xs uppercase tracking-[0.2em] text-[#544341]">
                Loading Properties…
              </span>
            </div>
          ) : properties.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#DAC1BF] p-10 text-center max-w-xl mx-auto my-6">
              <Building2 className="w-10 h-10 text-[#8A501C] mx-auto mb-3" />
              <h3 className="font-serif-display text-2xl font-semibold text-[#201B15] mb-2">
                No Properties Found
              </h3>
              <p className="text-sm text-[#544341] leading-relaxed mb-6">
                We couldn&apos;t find any published resale properties matching your selected filters. Try broadening your location, budget, or configuration criteria.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs uppercase tracking-wider font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((p) => (
                <ResaleListingCard key={p.id} property={p} isFeatured={false} />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ===================== BUYER DUE DILIGENCE GUIDE ===================== */}
      <section className="py-12 sm:py-16 bg-[#FDF2E7] border-y border-[#DAC1BF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
          <div className="max-w-3xl flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
              Secondary Market Due Diligence
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-[#201B15]">
              Navigating Resale Residences &amp; Secondary Properties in Kolkata
            </h2>
            <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
              Ready-to-move secondary market flats provide immediate occupancy, tangible construction verification, zero GST liability, and established residential communities.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <article className="bg-white rounded-xl border border-[#DAC1BF] p-6 sm:p-7 flex flex-col gap-2.5">
              <h3 className="font-serif-display text-xl font-semibold text-[#201B15]">
                Essential Due Diligence for Resale Flats
              </h3>
              <p className="text-sm text-[#544341] leading-relaxed">
                At Astittva Marketing, our advisory desk conducts end-to-end title diligence before onboarding any resale property: verifying the uninterrupted 30-year chain of title deeds, examining non-encumbrance certificates (Form 15 &amp; Form 16), confirming KMC or NKDA municipal mutation, and securing society No-Objection Certificates (NOC).
              </p>
            </article>

            <article className="bg-white rounded-xl border border-[#DAC1BF] p-6 sm:p-7 flex flex-col gap-2.5">
              <h3 className="font-serif-display text-xl font-semibold text-[#201B15]">
                Valuation, Taxation &amp; Registration Guidance
              </h3>
              <p className="text-sm text-[#544341] leading-relaxed">
                In West Bengal, resale conveyances attract stamp duty of 6% up to ₹1 Crore and 7% above ₹1 Crore in municipal corporation and urban areas (5% up to ₹1 Crore and 6% above ₹1 Crore in gram panchayat areas), plus a 1% registration fee (confirm current rates at wbregistration.gov.in). Our team coordinates deed drafting and ADSR accompaniment.
              </p>
            </article>
          </div>

          <div className="p-6 bg-white rounded-xl border border-[#DAC1BF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[#201B15] font-semibold text-base">
                Need Title Scrutiny for a Resale Home?
              </div>
              <div className="text-[#544341] text-sm mt-0.5">
                Our legal and resale advisory team provides independent document verification.
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                className="px-5 py-2.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Consult Resale Desk
              </Link>
              <Link
                to="/calculators/stamp-duty-registration"
                className="px-5 py-2.5 rounded border border-[#DAC1BF] hover:border-[#8A501C] text-[#2C0002] text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Stamp Duty Tool
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SELLER REGISTRATION SPLIT ===================== */}
      <section id="sell-resale" className="py-12 sm:py-16 lg:py-20 bg-[#FFF8F4]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Seller Advisory & Trust Pillars */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#8A501C]">
                Seller Private Advisory
              </span>
              <h2 className="font-serif-display text-3xl sm:text-4xl font-semibold text-[#201B15]">
                Want to Sell Your Property via Astittva?
              </h2>
              <p className="text-sm sm:text-base text-[#544341] leading-relaxed">
                Benefit from pre-qualified buyers, institutional title evaluation, and discreet off-market matching without unsolicited broker spam.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {TRUST_PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="p-4 rounded-xl bg-[#FDF2E7] border border-[#DAC1BF] flex items-start gap-3"
                >
                  <div className="w-9 h-9 rounded-lg bg-white border border-[#DAC1BF] flex items-center justify-center text-[#8A501C] shrink-0">
                    <pillar.icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif-display text-lg font-semibold text-[#201B15]">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#544341] leading-relaxed mt-0.5">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-[#201B15]">
              <a
                href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
                className="inline-flex items-center gap-1.5 text-[#2C0002] hover:underline"
              >
                <Phone className="w-3.5 h-3.5 text-[#8A501C]" />
                <span>{PHONE_DISPLAY}</span>
              </a>
              <span className="text-[#DAC1BF]">·</span>
              <a
                href={`mailto:${EMAIL}`}
                className="inline-flex items-center gap-1.5 text-[#2C0002] hover:underline"
              >
                <Mail className="w-3.5 h-3.5 text-[#8A501C]" />
                <span>{EMAIL}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Seller Form Card */}
          <div className="lg:col-span-7 p-5 sm:p-6 lg:p-8 rounded-2xl bg-white border border-[#DAC1BF]">
            {submittedSeller ? (
              <div className="py-8 text-center flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-[#1B6B46]/10 border border-[#1B6B46]/25 text-[#1B6B46] flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-serif-display text-2xl font-semibold text-[#201B15]">
                  Seller Request Registered
                </h3>
                <p className="text-sm text-[#544341] max-w-md leading-relaxed">
                  Thank you! Our private client secondary desk has received your property details. An advisor will contact you shortly to schedule an appraisal.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedSeller(false);
                    setSellerForm({
                      name: "",
                      phone: "",
                      email: "",
                      propertyTitle: "",
                      locality: "New Town",
                      expectedPrice: "",
                      message: "",
                    });
                  }}
                  className="mt-2 px-5 py-2.5 rounded border border-[#DAC1BF] hover:border-[#8A501C] text-xs uppercase tracking-wider font-semibold text-[#2C0002] cursor-pointer"
                >
                  Submit Another Property
                </button>
              </div>
            ) : (
              <form onSubmit={handleSellerSubmit} className="flex flex-col gap-4">
                <div className="mb-1">
                  <h3 className="font-serif-display text-[22px] font-semibold text-[#201B15]">
                    Register Your Resale Property
                  </h3>
                  <p className="text-sm text-[#544341]">
                    Share basic details for a confidential valuation and buyer match.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Your Name *</span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Suman Sengupta"
                      value={sellerForm.name}
                      onChange={(e) => setSellerForm({ ...sellerForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Phone Number *</span>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98300 00000"
                      value={sellerForm.phone}
                      onChange={(e) => setSellerForm({ ...sellerForm, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Email Address</span>
                    <input
                      type="email"
                      placeholder="suman@example.com"
                      value={sellerForm.email}
                      onChange={(e) => setSellerForm({ ...sellerForm, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">Property Locality</span>
                    <input
                      type="text"
                      placeholder="Action Area I, New Town"
                      value={sellerForm.locality}
                      onChange={(e) => setSellerForm({ ...sellerForm, locality: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">
                      Property / Society Name
                    </span>
                    <input
                      type="text"
                      placeholder="3 BHK in Uniworld City"
                      value={sellerForm.propertyTitle}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, propertyTitle: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-[#201B15]">
                      Expected Asking Price
                    </span>
                    <input
                      type="text"
                      placeholder="e.g. ₹85 Lakh"
                      value={sellerForm.expectedPrice}
                      onChange={(e) =>
                        setSellerForm({ ...sellerForm, expectedPrice: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-[#201B15]">Additional Details</span>
                  <textarea
                    rows={3}
                    placeholder="Area, floor, furnishing status, parking, or any specific remarks..."
                    value={sellerForm.message}
                    onChange={(e) => setSellerForm({ ...sellerForm, message: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-sm border border-[#877270] bg-white text-sm text-[#201B15] placeholder:text-[#544341]/70 focus:outline-none focus:border-[#2C0002]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={submittingSeller}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded bg-[#2C0002] hover:bg-[#4B0F0F] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <span>
                    {submittingSeller
                      ? "Registering Property Request…"
                      : "Submit Resale Listing Request"}
                  </span>
                  {!submittingSeller && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
