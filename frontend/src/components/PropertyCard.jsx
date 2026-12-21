import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";
import { isGoogleDriveImage, driveImageUrl, driveDirectFallbackUrl, fileUrl } from "@/lib/api";
import {
  buildPropertySlug,
  formatPropertyTitleName,
  formatPropertyLocationDisplay,
  formatPropertyPriceDisplay,
} from "@/lib/propertySeo";
import SafeImage from "@/components/SafeImage";
import ShareButton from "@/components/ShareButton";

const FALLBACK_IMAGES = [
  "/images/luxe/luxury_villa.webp",
  "/images/luxe/property_tower.webp",
  "/images/luxe/property_villa_garden.webp",
  "/images/luxe/property_heritage_estate.webp",
];

export function pickPropertyFallback(id) {
  const key = String(id || "");
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return FALLBACK_IMAGES[h % FALLBACK_IMAGES.length];
}

export default function PropertyCard({
  property,
  index = 0,
  variant = "grid", // "grid" | "featured"
  testId,
}) {
  const p = property;
  const propIdentifier = buildPropertySlug(p) || p.slug || p.id;
  const propHref = `/properties/${propIdentifier}`;
  const cardTestId =
    testId ||
    (variant === "featured" ? `project-card-${p.id}` : `property-card-${p.id}`);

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
  const primaryCandidate = driveImg || anyHttpImg || candidateImages[0] || fallback;

  const price = formatPropertyPriceDisplay(p);
  const displayLoc = formatPropertyLocationDisplay(p);
  const displayName = formatPropertyTitleName(p.project_name);

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, delay: Math.min(index, 8) * 0.08 }}
      className="group bg-white rounded-xl border border-[#DAC1BF] overflow-hidden flex flex-col transition-colors duration-200 hover:border-[#8A501C]"
      data-testid={cardTestId}
    >
      <Link to={propHref} className="block relative aspect-[4/3] overflow-hidden bg-[#FDF2E7]">
        <SafeImage
          src={primaryCandidate}
          alt={`${displayName} - ${p.bedrooms || p.property_type || "Luxury Property"} in ${displayLoc}`}
          type="property"
          seed={p.id}
          fallbackSrc={fallback}
          width={520}
          imgWidth={520}
          imgHeight={390}
          priority={false}
          className="w-full h-full object-cover transition-transform duration-[1.8s] ease-out group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 via-black/10 to-transparent pointer-events-none" />
        {p.property_category && (
          <div className="absolute top-4 left-4 inline-flex items-center gap-2 bg-white/95 backdrop-blur-md border border-[#E8DED2] px-3 py-1 rounded-full shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-[#B87333]" />
            <span className="text-[#1C1C1C] text-[9px] tracking-[0.25em] uppercase font-semibold">
              {p.property_category}
            </span>
          </div>
        )}
        {p.availability && (
          <div className="absolute top-4 right-4 bg-[#2A080C]/90 backdrop-blur-md border border-[#D4A359]/30 px-3 py-1 rounded-full text-[9px] tracking-[0.2em] uppercase text-[#D4A359] font-medium shadow-xs">
            {p.availability}
          </div>
        )}
      </Link>

      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <div className="text-[#544341] text-[11px] tracking-[0.14em] uppercase mb-1.5 flex items-center gap-1.5 font-semibold">
          <MapPin className="w-3.5 h-3.5 text-[#8A501C]" />
          <span>{displayLoc}</span>
        </div>

        <Link to={propHref} className="inline-flex items-center min-h-[44px] py-1 w-full">
          <h3 className="font-serif-display text-2xl text-[#201B15] mb-0.5 group-hover:text-[#8A501C] transition-colors duration-200 leading-snug">
            {displayName}
          </h3>
        </Link>

        {p.builder && (
          <div className="text-xs text-[#8A501C] tracking-wider uppercase mb-2.5 font-semibold">
            {p.builder}
          </div>
        )}

        <p className="text-[#544341] text-sm line-clamp-2 leading-relaxed mb-5 flex-1">
          {p.description}
        </p>

        <div className="mt-auto pt-4 border-t border-[#DAC1BF] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-[10px] tracking-[0.15em] uppercase text-[#544341] mb-0.5 font-semibold">Starting</div>
              <span className="text-[#2C0002] font-semibold text-lg tabular-nums">{price}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <ShareButton
                item={p}
                title={p.project_name}
                location={p.location ? `${p.location}, ${p.city || "Kolkata"}` : (p.city || "Kolkata")}
                price={price}
                propertyType={p.bedrooms ? `${p.bedrooms} ${p.property_type || "Apartment"}` : (p.property_type || "Luxury Property")}
                category={p.property_category}
                description={p.description}
                url={`https://astittva.in${propHref}`}
                image={primaryCandidate}
                type="property"
                variant="iconOnly"
                className="w-11 h-11 min-w-[44px] min-h-[44px] !p-0"
                label=""
              />
              <Link
                to={propHref}
                aria-label={`Unlock floor plans for ${p.project_name} in ${displayLoc}`}
                className="inline-flex items-center gap-1 text-[#2C0002] text-xs tracking-[0.06em] uppercase font-bold hover:text-[#8A501C] transition-colors py-2 px-2 min-h-[44px]"
              >
                Unlock Floor Plans <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </Link>
            </div>
          </div>

          <a
            href={whatsappLink(`Hi Astittva, please share the brochure and latest price sheet for ${displayName} (${displayLoc}).`)}
            target="_blank"
            rel="noopener noreferrer"
            data-nosnippet=""
            className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-[11px] font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 shrink-0" />
            <span>Get Brochure &amp; Price Sheet (WhatsApp)</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
}
