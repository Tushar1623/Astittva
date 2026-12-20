import { useEffect, useState, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { MapPin, Building2, Calendar, BadgeCheck, Home, ArrowLeft, Phone, MessageCircle, FileDown, X, Loader2 } from "lucide-react";
import api, { formatApiErrorDetail, isGoogleDriveImage, driveImageUrl, driveDirectFallbackUrl, fileUrl } from "@/lib/api";
import { pickPropertyFallback } from "@/components/PropertyCard";
import { toast } from "sonner";
import { whatsappLink, PHONE_DISPLAY } from "@/lib/site";
import Seo from "@/components/Seo";
import { buildBreadcrumbSchema } from "@/lib/seoConfig";
import {
  isObjectIdHex,
  buildPropertySlug,
  formatPropertyTitleName,
  formatPropertySeoTitle,
  formatPropertySeoDescription,
  formatPropertyAreaDisplay,
  formatPropertyLocationDisplay,
  formatPropertyPriceDisplay,
} from "@/lib/propertySeo";
import ShareButton from "@/components/ShareButton";
import SafeImage from "@/components/SafeImage";
import seedProperties from "@/data/seedProperties.json";

function findInitialProperty(slugOrId) {
  if (!slugOrId) return null;
  const key = String(slugOrId);
  try {
    const cached = localStorage.getItem("astitva_cache_properties");
    if (cached) {
      const list = JSON.parse(cached);
      if (Array.isArray(list)) {
        const found = list.find(
          (p) =>
            String(p.slug || "") === key ||
            buildPropertySlug(p) === key ||
            String(p.id || "") === key ||
            String(p._id || "") === key
        );
        if (found) return found;
      }
    }
  } catch (e) {}
  if (Array.isArray(seedProperties)) {
    const found = seedProperties.find(
      (p) =>
        String(p.slug || "") === key ||
        buildPropertySlug(p) === key ||
        String(p.id || "") === key ||
        String(p._id || "") === key
    );
    if (found) return found;
  }
  return null;
}

// Per-property dynamic SEO: buyer-magnet title/description/canonical/OG/Twitter + SingleFamilyResidence JSON-LD.
function PropertySeo({ property, id }) {
  const canonicalSlug = buildPropertySlug(property) || id;
  const displayName = formatPropertyTitleName(property.project_name);
  const title = formatPropertySeoTitle(property);
  const description = formatPropertySeoDescription(property);
  const displayLoc = formatPropertyLocationDisplay(property);
  const priceTxt = formatPropertyPriceDisplay(property);
  const areaTxt = formatPropertyAreaDisplay(property.area_sqft);

  const primaryFallback = pickPropertyFallback(property.id || canonicalSlug);
  const rawList = [
    ...(property.featured_image ? [property.featured_image] : []),
    ...(Array.isArray(property.images) ? property.images : []),
  ];
  const driveImg = rawList.find(isGoogleDriveImage);
  const firstResolved = driveImg
    ? driveImageUrl(driveImg, 1200)
    : rawList
        .filter((img) => typeof img === "string" && !img.startsWith("astitva-realestate"))
        .map((img) => fileUrl(img, 1200))
        .find(Boolean);
  const image = firstResolved || primaryFallback;

  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Properties", path: "/properties" },
  ];
  if (property.location) {
    breadcrumbs.push({
      name: property.location,
      path: `/properties?location=${encodeURIComponent(property.location)}`,
    });
  }
  breadcrumbs.push({
    name: displayName,
    path: `/properties/${canonicalSlug}`,
  });

  const listingJsonLd = {
    "@context": "https://schema.org",
    "@type": "SingleFamilyResidence",
    name: displayName,
    description,
    url: `https://astittva.in/properties/${canonicalSlug}`,
    image: image ? [image] : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: displayLoc,
      addressLocality: property.city && !/^other$/i.test(property.city) ? property.city : "Kolkata",
      addressRegion: "West Bengal",
      addressCountry: "IN",
    },
    numberOfRooms: property.bedrooms || undefined,
    floorSize: property.area_sqft
      ? { "@type": "QuantitativeValue", value: areaTxt, unitText: "SQFT" }
      : undefined,
    offers: {
      "@type": "Offer",
      url: `https://astittva.in/properties/${canonicalSlug}`,
      priceCurrency: "INR",
      price: property.starting_price || undefined,
      priceSpecification: priceTxt && priceTxt !== "Price on Request"
        ? { "@type": "PriceSpecification", price: priceTxt }
        : undefined,
      availability:
        property.availability === "Sold Out"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
      seller: {
        "@type": "RealEstateAgent",
        "@id": "https://astittva.in/#organization",
        name: "Astittva Marketing",
      },
    },
    additionalProperty: [
      property.rera_number && {
        "@type": "PropertyValue",
        name: "RERA",
        value: property.rera_number,
      },
      property.possession_date && {
        "@type": "PropertyValue",
        name: "Possession",
        value: property.possession_date,
      },
    ].filter(Boolean),
  };

  return (
    <Seo
      title={title}
      description={description}
      path={`/properties/${canonicalSlug}`}
      type="product"
      image={image}
      schema={[listingJsonLd, buildBreadcrumbSchema(breadcrumbs)]}
    />
  );
}

export default function PropertyDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(() => findInitialProperty(slug));
  const [loading, setLoading] = useState(() => !findInitialProperty(slug));
  const [activeImg, setActiveImg] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [brochureForm, setBrochureForm] = useState({ name: "", phone: "", email: "" });
  const [brochureError, setBrochureError] = useState("");
  const [submittingBrochure, setSubmittingBrochure] = useState(false);
  const galleryTouchX = useRef(null);

  useEffect(() => {
    const initial = findInitialProperty(slug);
    if (initial && isObjectIdHex(slug)) {
      const targetSlug = buildPropertySlug(initial);
      if (targetSlug && targetSlug !== slug) {
        navigate(`/properties/${targetSlug}`, { replace: true });
        return;
      }
    }
    if (!initial) setLoading(true);
    api.get(`/properties/${slug}`)
      .then(({ data }) => {
        const resolvedSlug = data?.slug || buildPropertySlug(data);
        if (isObjectIdHex(slug) && resolvedSlug && resolvedSlug !== slug) {
          navigate(`/properties/${resolvedSlug}`, { replace: true });
          return;
        }
        setProperty(data);
      })
      .catch(() => {
        if (!initial) setProperty(false);
      })
      .finally(() => setLoading(false));
  }, [slug, navigate]);

  const canonicalSlug = (property && buildPropertySlug(property)) || slug;

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/leads/property", {
        name: form.name,
        phone: form.phone,
        email: form.email,
        propertyId: property?.id || slug || "",
        propertyName: property?.project_name || property?.title || "Property Enquiry",
        location: property?.location || property?.city || "",
        leadType: "Property Enquiry",
        message: form.message,
        source: `property:${canonicalSlug}`,
        project: property?.project_name || "",
        property_location: property?.location || property?.city || "",
        interest: property?.project_name || "Property Enquiry",
      });
      toast.success("Enquiry sent. Our team will reach out shortly.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (err) {
      toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const submitBrochure = async (e) => {
    e.preventDefault();
    if (submittingBrochure) return;
    setBrochureError("");

    const name = brochureForm.name.trim();
    const phone = brochureForm.phone.trim();
    const email = brochureForm.email.trim();

    if (name.length < 2) {
      setBrochureError("Please enter your full name (at least 2 characters).");
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      setBrochureError("Please enter a valid phone number.");
      return;
    }
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setBrochureError("Please enter a valid email address.");
      return;
    }

    setSubmittingBrochure(true);
    try {
      const { data } = await api.post("/leads/brochure", {
        propertyId: property?.id || canonicalSlug || "",
        name,
        phone,
        email,
      });
      if (!data?.downloadUrl) {
        throw new Error("Brochure download URL was not returned.");
      }

      toast.success("Thank you! Your brochure download is starting.");
      setBrochureOpen(false);
      setBrochureForm({ name: "", phone: "", email: "" });

      const link = document.createElement("a");
      link.href = data.downloadUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("download", "");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      const msg = formatApiErrorDetail(err.response?.data?.detail) || err.message || "Unable to download brochure.";
      setBrochureError(msg);
      toast.error(msg);
    } finally {
      setSubmittingBrochure(false);
    }
  };

  if (loading) return <div className="pt-40 text-center text-[#544341] tracking-[0.3em] uppercase">Loading...</div>;
  if (!property) {
    return (
      <div className="pt-40 max-w-3xl mx-auto px-6 text-center">
        <Seo title="Property Not Found | Astittva" noIndex={true} />
        <h2 className="font-display text-3xl text-[#201B15] mb-4">Property not found</h2>
        <Link to="/properties" className="btn-outline mt-4">Back to Properties</Link>
      </div>
    );
  }

  const primaryFallback = pickPropertyFallback(property.id || canonicalSlug);
  const rawList = [
    ...(property.featured_image ? [property.featured_image] : []),
    ...(Array.isArray(property.images) ? property.images : []),
  ];
  const uniqueRawList = Array.from(
    new Set(
      rawList.filter(
        (img) => typeof img === "string" && img.trim().length > 0 && !img.startsWith("astitva-realestate")
      )
    )
  );

  const resolvedImages = uniqueRawList
    .map((img) => (isGoogleDriveImage(img) ? driveImageUrl(img, 1200) : fileUrl(img, 1200)))
    .filter(Boolean);

  const images = resolvedImages.length > 0 ? resolvedImages : [primaryFallback];
  const primaryImage = images[0] || primaryFallback;

  return (
    <div data-testid="property-detail-page" className="pt-28 pb-32 md:pb-24">
      <PropertySeo property={property} id={canonicalSlug} />
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <nav data-nosnippet="" aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-[#544341] mb-6">
          <Link to="/" className="hover:text-copper transition-colors">Home</Link>
          <span>/</span>
          <Link to="/properties" className="hover:text-copper transition-colors">Properties</Link>
          {property.location && (
            <>
              <span>/</span>
              <Link to={`/properties?location=${encodeURIComponent(property.location)}`} className="hover:text-copper transition-colors">
                {property.location}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-copper font-medium">{property.project_name}</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link to="/properties" className="inline-flex items-center gap-2 text-copper text-xs tracking-[0.3em] uppercase hover:text-rose-gold">
            <ArrowLeft className="w-4 h-4" /> Back to Properties
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            {Boolean(property.has_brochure) && (
              <button
                type="button"
                data-testid="download-brochure-btn"
                onClick={() => {
                  setBrochureError("");
                  setBrochureOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#450C13] hover:bg-[#5B1119] text-[#FFF8EF] border border-[#D9B36C]/60 text-xs font-bold uppercase tracking-wider shadow-xs transition-colors"
              >
                <FileDown className="w-4 h-4 text-[#D9B36C]" />
                <span>Download Brochure</span>
              </button>
            )}
            <ShareButton
              item={property}
              title={formatPropertyTitleName(property.project_name)}
              location={formatPropertyLocationDisplay(property)}
              price={formatPropertyPriceDisplay(property)}
              propertyType={property.bedrooms ? `${property.bedrooms} ${property.property_type || "Apartment"}` : (property.property_type || "Luxury Property")}
              category={property.property_category || ""}
              description={property.description}
              url={`https://astittva.in/properties/${canonicalSlug}`}
              image={primaryImage}
              type="property"
              variant="outline"
              label="Share"
            />
          </div>
        </div>

        {/* Gallery */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-12">
          <div
            onTouchStart={(e) => {
              galleryTouchX.current = e.touches[0].clientX;
            }}
            onTouchEnd={(e) => {
              if (galleryTouchX.current === null || images.length <= 1) return;
              const diff = e.changedTouches[0].clientX - galleryTouchX.current;
              if (diff < -40) setActiveImg((i) => (i + 1) % images.length);
              else if (diff > 40) setActiveImg((i) => (i - 1 + images.length) % images.length);
              galleryTouchX.current = null;
            }}
            className={`${images.length > 1 ? "lg:col-span-9" : "lg:col-span-12"} aspect-[16/10] overflow-hidden bg-white border border-[#DAC1BF] rounded-xl shadow-xs touch-pan-y`}
          >
            {images.length > 0 && images[activeImg] ? (
              <SafeImage
                priority={true}
                src={images[activeImg]}
                alt={`${property.project_name} - ${property.bedrooms || property.property_type || "Luxury apartment"} in ${property.location || property.city || "Kolkata"}`}
                type="property"
                seed={property.id || canonicalSlug}
                fallbackSrc={primaryFallback}
                width={1200}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-[#544341] p-8 text-center bg-[#FFF8F4]">
                <span className="font-display text-lg tracking-widest uppercase text-copper/70 mb-2">No Image Available</span>
                <span className="text-xs text-[#544341]">Images will be updated shortly</span>
              </div>
            )}
          </div>
          {images.length > 1 && (
            <div className="lg:col-span-3 grid grid-cols-4 lg:flex lg:flex-col gap-4 lg:h-full">
              {images.slice(0, 4).map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`relative aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-0 overflow-hidden rounded-lg border ${activeImg === i ? "border-[#8A501C] ring-2 ring-[#8A501C]/25" : "border-[#DAC1BF]"} transition-all bg-[#FFF8F4]`}
                >
                  <SafeImage
                    src={img}
                    alt={`${property.project_name} gallery preview ${i + 1}`}
                    type="property"
                    seed={`${property.id || canonicalSlug}-${i}`}
                    fallbackSrc={primaryFallback}
                    width={400}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <div className="overline mb-3">{property.property_category || property.property_type}</div>
            <h1 className="font-serif-display font-medium text-4xl sm:text-5xl text-[#201B15]">{formatPropertyTitleName(property.project_name)}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[#544341] text-sm">
              <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-copper" /> {formatPropertyLocationDisplay(property)}</span>
              {property.builder && <span className="flex items-center gap-2"><Building2 className="w-4 h-4 text-copper" /> {property.builder}</span>}
              {property.rera_number && <span className="flex items-center gap-2"><BadgeCheck className="w-4 h-4 text-copper" /> RERA: {property.rera_number}</span>}
              {property.availability && (
                <span
                  data-testid="property-status-badge"
                  className="inline-flex items-center gap-2 border border-copper/40 bg-copper/5 text-copper px-3 py-1 text-[10px] tracking-[0.25em] uppercase font-medium"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-copper" /> {property.availability}
                </span>
              )}
            </div>
            <div className="copper-divider mt-8 mb-8" />

            <p className="text-[#544341] leading-relaxed font-light whitespace-pre-line text-base">{property.description}</p>

            <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                ["Type", property.property_type],
                ["Category", property.property_category || "—"],
                ["Bedrooms", property.bedrooms || "—"],
                ["Area", formatPropertyAreaDisplay(property.area_sqft)],
                ["Possession", property.possession_date || "—"],
                ["Starting Price", formatPropertyPriceDisplay(property)],
              ].map(([k, v]) => (
                <div key={k} className="bg-white border border-[#DAC1BF] rounded-xl p-5 shadow-2xs">
                  <div className="text-[10px] text-[#544341] tracking-[0.25em] uppercase mb-2">{k}</div>
                  <div className="text-[#201B15] font-serif-display text-base font-medium">{v}</div>
                </div>
              ))}
            </div>

            {property.amenities?.length > 0 && (
              <div className="mt-12">
                <h2 className="overline mb-5">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a) => (
                    <span key={a} className="border border-[#DAC1BF] bg-white text-[#201B15] text-xs px-4 py-2 tracking-wider rounded-lg shadow-2xs font-medium">{a}</span>
                  ))}
                </div>
              </div>
            )}

            {property.google_maps_url && (
              <div className="mt-12">
                <h2 className="overline mb-5">Location</h2>
                <div className="aspect-video border border-copper/15">
                  <iframe
                    title="map"
                    src={property.google_maps_url}
                    className="w-full h-full"
                    loading="lazy"
                  />
                </div>
              </div>
            )}

            {/* Internal Linking & Next Steps */}
            <div className="mt-12 pt-8 border-t border-copper/15">
              <h2 className="overline mb-4">Advisory &amp; Financial Planning</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Link
                  to="/calculators/home-loan-emi"
                  className="p-5 border border-[#DAC1BF] bg-white rounded-xl hover:border-[#C9854C] hover:shadow-xs transition-all group"
                >
                  <div className="text-copper text-xs tracking-widest uppercase font-medium mb-1 group-hover:text-rose-gold">
                    Home Loan EMI Calculator &rarr;
                  </div>
                  <p className="text-[#544341] text-xs font-light">
                    Calculate monthly EMI, interest, and repayment schedule for {property.project_name}.
                  </p>
                </Link>
                <Link
                  to="/calculators/stamp-duty-registration"
                  className="p-5 border border-[#DAC1BF] bg-white rounded-xl hover:border-[#C9854C] hover:shadow-xs transition-all group"
                >
                  <div className="text-copper text-xs tracking-widest uppercase font-medium mb-1 group-hover:text-rose-gold">
                    West Bengal Stamp Duty Calculator &rarr;
                  </div>
                  <p className="text-[#544341] text-xs font-light">
                    Estimate registration fees and West Bengal stamp duty costs.
                  </p>
                </Link>
              </div>
              {property.location && (
                <div className="mt-4 text-xs text-[#544341]">
                  <span>Looking for other projects nearby? </span>
                  <Link
                    to={`/properties?location=${encodeURIComponent(property.location)}`}
                    className="text-copper underline hover:text-rose-gold ml-1"
                  >
                    View more properties in {property.location}
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Enquiry */}
          <aside className="lg:col-span-1">
            <div id="enquiry-form" className="sticky top-28 scroll-mt-28 bg-white rounded-2xl border border-[#DAC1BF] p-6 sm:p-8 shadow-xs">
              <div className="text-[10px] tracking-[0.3em] uppercase text-[#8A501C] font-semibold mb-3">Enquire</div>
              <h3 className="font-serif-display text-2xl text-[#201B15] mb-2 font-medium">Request Details</h3>
              <p className="text-[#544341] text-sm mb-6 font-light">A senior advisor will share the brochure, pricing & site visit slots.</p>
              <form onSubmit={submit} className="space-y-4" data-testid="property-enquiry-form">
                <input required id="detail-name" name="name" aria-label="Your full name" placeholder="Name" data-testid="enquiry-name" className="input-consultation" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} />
                <input required type="tel" id="detail-phone" name="phone" aria-label="Your phone number" placeholder="Phone" data-testid="enquiry-phone" className="input-consultation" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
                <input required type="email" id="detail-email" name="email" aria-label="Your email address" placeholder="Email" data-testid="enquiry-email" className="input-consultation" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
                <textarea rows={3} id="detail-message" name="message" aria-label="Message or questions" placeholder="Message (optional)" data-testid="enquiry-message" className="input-consultation" value={form.message} onChange={(e) => setForm({...form, message: e.target.value})} />
                <button type="submit" disabled={submitting} data-testid="enquiry-submit" className="btn-primary w-full disabled:opacity-50">
                  {submitting ? "Sending..." : "Send Enquiry"}
                </button>
              </form>
              <div className="mt-6 pt-6 border-t border-copper/10 space-y-3">
                <a
                  href={whatsappLink(`Hi Astittva, I'm interested in ${property.project_name} (${property.city}). Please share details.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="property-whatsapp"
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe57] text-[#0a0a0a] py-3 text-xs tracking-[0.18em] uppercase font-medium transition"
                >
                  <MessageCircle className="w-4 h-4" /> WhatsApp Inquiry
                </a>
                <a href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`} className="text-copper text-sm tracking-wider flex items-center justify-center gap-2 hover:text-rose-gold pt-1">
                  <Phone className="w-4 h-4" /> {PHONE_DISPLAY}
                </a>
                <div className="pt-2 space-y-2.5">
                  {Boolean(property.has_brochure) && (
                    <button
                      type="button"
                      data-testid="sidebar-download-brochure-btn"
                      onClick={() => {
                        setBrochureError("");
                        setBrochureOpen(true);
                      }}
                      className="w-full py-2.5 px-4 rounded-lg bg-[#450C13] hover:bg-[#5B1119] text-[#FFF8EF] border border-[#D9B36C]/50 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <FileDown className="w-4 h-4 text-[#D9B36C]" />
                      <span>Download Brochure (PDF)</span>
                    </button>
                  )}
                  <ShareButton
                    item={property}
                    title={formatPropertyTitleName(property.project_name)}
                    location={formatPropertyLocationDisplay(property)}
                    price={formatPropertyPriceDisplay(property)}
                    propertyType={property.bedrooms ? `${property.bedrooms} ${property.property_type || "Apartment"}` : (property.property_type || "Luxury Property")}
                    category={property.property_category || ""}
                    description={property.description}
                    url={`https://astittva.in/properties/${canonicalSlug}`}
                    image={primaryImage}
                    type="property"
                    variant="compact"
                    className="w-full py-2.5 bg-copper/10 hover:bg-copper/20 border-copper/30"
                    label="Share This Property"
                  />
                </div>
              </div>
            </div>

            {/* Financial Planning & Corridor Cross-Linking Widget */}
            <div data-nosnippet="" className="bg-white rounded-2xl border border-[#DAC1BF] p-6 mt-6 space-y-4 shadow-xs">
              <div className="text-[10px] tracking-[0.25em] uppercase text-[#8A501C] font-semibold">
                Buyer Resources &amp; Advisory
              </div>
              <h4 className="font-serif-display text-xl text-[#201B15] font-medium">Financial Planning Tools</h4>
              <p className="text-xs text-[#544341] leading-relaxed font-light">
                Plan your acquisition of {property.project_name} with verified calculators and regional market intelligence:
              </p>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link to="/calculators/home-loan-emi" className="text-copper hover:underline flex items-center gap-1.5 font-medium">
                    → Calculate Home Loan EMI
                  </Link>
                </li>
                <li>
                  <Link to="/calculators/registration-cost" className="text-copper hover:underline flex items-center gap-1.5 font-medium">
                    → West Bengal Stamp Duty &amp; Registration
                  </Link>
                </li>
                <li>
                  <Link to="/resale" className="text-copper hover:underline flex items-center gap-1.5 font-medium">
                    → Curated Resale Homes in Kolkata
                  </Link>
                </li>
                <li>
                  <Link to="/blogs" className="text-copper hover:underline flex items-center gap-1.5 font-medium">
                    → Kolkata Real Estate Market Guides
                  </Link>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Enquiry Bar */}
      <div
        data-nosnippet=""
        data-testid="mobile-property-sticky-bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[#FFF8F4]/95 backdrop-blur-md border-t border-[#DAC1BF] px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(44,0,2,0.12)]"
      >
        <div className="flex items-center gap-2.5 max-w-lg mx-auto">
          <a
            href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`}
            className="flex-1 min-h-[44px] px-3 rounded-lg border border-[#450C13]/30 bg-white text-[#450C13] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
          >
            <Phone className="w-4 h-4 text-[#8A501C]" />
            <span>Call Now</span>
          </a>
          <button
            type="button"
            onClick={() => {
              document.getElementById("enquiry-form")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="flex-1 min-h-[44px] px-3 rounded-lg bg-[#450C13] text-[#FFF8EF] border border-[#D9B36C]/60 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
          >
            <MessageCircle className="w-4 h-4 text-[#D9B36C]" />
            <span>Enquire Now</span>
          </button>
        </div>
      </div>

      {/* Brochure Download Enquiry Modal */}
      {brochureOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="brochure-modal-title"
          className="fixed inset-0 z-[1200] flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget && !submittingBrochure) setBrochureOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-[#FFF8F4] border border-[#DAC1BF] shadow-2xl overflow-hidden">
            <div className="px-6 py-5 bg-gradient-to-r from-[#31070C] to-[#450C13] text-[#FFF8EF] flex items-start justify-between gap-4 border-b border-[#D9B36C]/40">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9B36C] mb-1">
                  Official Property Brochure
                </div>
                <h3 id="brochure-modal-title" className="font-serif-display text-xl font-semibold text-white leading-snug">
                  {property.project_name}
                </h3>
              </div>
              <button
                type="button"
                disabled={submittingBrochure}
                onClick={() => setBrochureOpen(false)}
                aria-label="Close brochure modal"
                className="p-1.5 rounded-lg text-[#D8C7B8] hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitBrochure} className="p-6 space-y-4" data-testid="brochure-enquiry-form">
              <p className="text-xs text-[#544341] leading-relaxed">
                Enter your contact details to unlock and download the verified PDF brochure for{" "}
                <span className="font-semibold text-[#201B15]">{property.project_name}</span>.
              </p>

              <div>
                <label htmlFor="brochure-name" className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5">
                  Full Name <span className="text-rose-600">*</span>
                </label>
                <input
                  id="brochure-name"
                  type="text"
                  required
                  data-testid="brochure-name-input"
                  value={brochureForm.name}
                  onChange={(e) => setBrochureForm({ ...brochureForm, name: e.target.value })}
                  placeholder="Enter your full name"
                  className="input-consultation w-full"
                />
              </div>

              <div>
                <label htmlFor="brochure-phone" className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5">
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  id="brochure-phone"
                  type="tel"
                  required
                  data-testid="brochure-phone-input"
                  value={brochureForm.phone}
                  onChange={(e) => setBrochureForm({ ...brochureForm, phone: e.target.value })}
                  placeholder="e.g. 9876543210"
                  className="input-consultation w-full"
                />
              </div>

              <div>
                <label htmlFor="brochure-email" className="block text-[11px] font-bold uppercase tracking-wider text-[#544341] mb-1.5">
                  Email Address <span className="text-[#877270] font-normal">(Optional)</span>
                </label>
                <input
                  id="brochure-email"
                  type="email"
                  data-testid="brochure-email-input"
                  value={brochureForm.email}
                  onChange={(e) => setBrochureForm({ ...brochureForm, email: e.target.value })}
                  placeholder="visitor@example.com"
                  className="input-consultation w-full"
                />
              </div>

              {brochureError && (
                <div role="alert" className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  {brochureError}
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={submittingBrochure}
                  onClick={() => setBrochureOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-[#DAC1BF] text-xs font-semibold uppercase tracking-wider text-[#544341] hover:bg-[#FDF2E7] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingBrochure}
                  data-testid="brochure-submit-btn"
                  className="px-5 py-2.5 rounded-lg bg-[#450C13] hover:bg-[#5B1119] text-[#FFF8EF] border border-[#D9B36C]/60 text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 disabled:opacity-60 transition-colors"
                >
                  {submittingBrochure ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#D9B36C]" />
                      <span>Preparing PDF...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-4 h-4 text-[#D9B36C]" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
