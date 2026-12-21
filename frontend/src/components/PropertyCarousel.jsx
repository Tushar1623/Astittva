import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import SafeImage from "@/components/SafeImage";
import ShareButton from "@/components/ShareButton";
import { pickPropertyFallback } from "@/components/PropertyCard";
import { isGoogleDriveImage, driveImageUrl, fileUrl } from "@/lib/api";
import {
  buildPropertySlug,
  formatPropertyTitleName,
  formatPropertyLocationDisplay,
  formatPropertyPriceDisplay,
} from "@/lib/propertySeo";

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
  const raw = driveImg || anyHttpImg || candidateImages[0];
  const src = driveImg
    ? driveImageUrl(driveImg, 380)
    : raw
      ? fileUrl(raw, 380)
      : fallback;
  return { src, fallback };
}

function formatProjectPrice(p) {
  return formatPropertyPriceDisplay(p);
}

function getVisibleCardsCount(width) {
  if (width >= 1024) return 2;
  if (width >= 768) return 1.5;
  return 1;
}

export default function PropertyCarousel({ projects = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPausedByInteraction, setIsPausedByInteraction] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1280
  );
  const [loadedUpToIdx, setLoadedUpToIdx] = useState(() =>
    typeof window !== "undefined" && window.innerWidth >= 1024 ? 1 : 0
  );
  const [inView, setInView] = useState(false);

  const containerRef = useRef(null);
  const trackRef = useRef(null);
  const touchStartX = useRef(null);
  const touchDeltaX = useRef(0);
  const mouseStartX = useRef(null);
  const mouseDeltaX = useRef(0);
  const didDrag = useRef(false);
  const resumeTimerRef = useRef(null);

  const total = projects.length;
  const visibleCount = getVisibleCardsCount(viewportWidth);
  // Maximum starting index so we don't scroll past the end into empty space
  const maxIndex = Math.max(0, total - Math.floor(visibleCount));

  // Clamp index on resize or projects change
  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize, { passive: true });
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  const scheduleAutoplayResume = useCallback(() => {
    setIsPausedByInteraction(true);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsPausedByInteraction(false);
    }, 8000);
  }, []);

  useEffect(() => {
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  // Observe visibility so autoplay & extra slide preloading only run once the carousel enters view
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
        }
      },
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const revealThroughIndex = useCallback(
    (idx) => {
      const targetMax = Math.min(total - 1, idx + Math.ceil(visibleCount));
      setLoadedUpToIdx((prev) => Math.max(prev, targetMax));
    },
    [total, visibleCount]
  );

  const goTo = useCallback(
    (idx, manual = true) => {
      if (total <= 1) return;
      const wrapped = idx < 0 ? maxIndex : idx > maxIndex ? 0 : idx;
      revealThroughIndex(wrapped);
      setCurrentIndex(wrapped);
      if (manual) scheduleAutoplayResume();
    },
    [maxIndex, total, scheduleAutoplayResume, revealThroughIndex]
  );

  const goNext = useCallback(
    (manual = true) => goTo(currentIndex + 1, manual),
    [currentIndex, goTo]
  );

  const goPrev = useCallback(
    (manual = true) => goTo(currentIndex - 1, manual),
    [currentIndex, goTo]
  );

  // Autoplay: starts only once in viewport; 4.5s interval, paused on hover, manual pause/interaction, hidden tab, or reduced motion
  const isAutoPlaying =
    inView &&
    !prefersReducedMotion &&
    !isHovered &&
    !isPausedByInteraction &&
    !isManualPaused &&
    maxIndex > 0;
  useEffect(() => {
    if (!isAutoPlaying) {
      return undefined;
    }

    const tick = () => {
      if (typeof document !== "undefined" && document.hidden) return;
      setCurrentIndex((prev) => {
        const next = prev >= maxIndex ? 0 : prev + 1;
        revealThroughIndex(next);
        return next;
      });
    };

    const id = setInterval(tick, 4500);
    return () => clearInterval(id);
  }, [isAutoPlaying, maxIndex, revealThroughIndex]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext(true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev(true);
    }
  };

  // Touch swipe gestures
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (e) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = e.touches[0].clientX - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    if (touchDeltaX.current < -45) {
      goNext(true);
    } else if (touchDeltaX.current > 45) {
      goPrev(true);
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  // Mouse drag gestures (desktop & tablet)
  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    mouseStartX.current = e.clientX;
    mouseDeltaX.current = 0;
    didDrag.current = false;
  };

  const handleMouseMove = (e) => {
    if (mouseStartX.current === null) return;
    mouseDeltaX.current = e.clientX - mouseStartX.current;
    if (Math.abs(mouseDeltaX.current) > 8) {
      didDrag.current = true;
    }
  };

  const handleMouseUp = () => {
    if (mouseStartX.current === null) return;
    if (mouseDeltaX.current < -45) {
      goNext(true);
    } else if (mouseDeltaX.current > 45) {
      goPrev(true);
    }
    mouseStartX.current = null;
    mouseDeltaX.current = 0;
    setTimeout(() => {
      didDrag.current = false;
    }, 50);
  };

  const handleClickCapture = (e) => {
    if (didDrag.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // Responsive card width & gap in pixels/percent for smooth sliding without layout shift
  const isDesktop = viewportWidth >= 1024;
  const isTablet = viewportWidth >= 768 && viewportWidth < 1024;
  const gapPx = isDesktop ? 24 : isTablet ? 20 : 16;

  // Card basis:
  // Desktop: 2 full cards + ~12% peek of 3rd card when total > 2
  // Tablet: ~1.5 cards
  // Mobile: 1 full-width card
  const cardWidthExpr = isDesktop
    ? total > 2
      ? `calc((100% - ${gapPx * 2}px) / 2.12)`
      : `calc((100% - ${gapPx}px) / 2)`
    : isTablet
      ? `calc((100% - ${gapPx}px) / 1.55)`
      : "100%";

  // Calculate pixel offset per step via ResizeObserver + resize listener
  const [containerWidth, setContainerWidth] = useState(0);
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const measure = () => setContainerWidth(el.clientWidth);
    measure();

    let ro;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(measure);
      ro.observe(el);
    }
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [viewportWidth, total]);

  const cardPixelWidth = isDesktop
    ? total > 2
      ? (containerWidth - gapPx * 2) / 2.12
      : (containerWidth - gapPx) / 2
    : isTablet
      ? (containerWidth - gapPx) / 1.55
      : containerWidth;

  const translateX =
    containerWidth > 0 ? -(currentIndex * (cardPixelWidth + gapPx)) : 0;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured Properties"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => {
        setIsHovered(true);
        revealThroughIndex(currentIndex + 2);
      }}
      onTouchStart={() => revealThroughIndex(currentIndex + 2)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative outline-none focus-visible:ring-2 focus-visible:ring-[#D9B36C] rounded-xl"
    >
      {/* Viewport */}
      <div
        ref={trackRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClickCapture={handleClickCapture}
        className="overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing select-none"
      >
        <div
          className="flex items-stretch"
          style={{
            gap: `${gapPx}px`,
            transform: `translate3d(${translateX}px, 0, 0)`,
            transition: prefersReducedMotion
              ? "none"
              : "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        >
          {projects.map((p, idx) => {
            const href = `/properties/${buildPropertySlug(p) || p.slug || p.id}`;
            const { src, fallback } = resolveProjectImage(p);
            const shouldLoadRealImg = idx <= Math.max(loadedUpToIdx, currentIndex + (isDesktop ? 1 : 0));
            const price = formatProjectPrice(p);
            const locText = formatPropertyLocationDisplay(p);
            const displayName = formatPropertyTitleName(p.project_name);
            const configStatus = [p.bedrooms, p.availability].filter(Boolean).join(" · ");

            return (
              <article
                key={p.id || idx}
                data-testid={`project-card-${p.id}`}
                style={{ flex: `0 0 ${cardWidthExpr}` }}
                className="group flex flex-col justify-between rounded-xl overflow-hidden bg-white border border-[#DAC1BF] hover:border-[#D9B36C] shadow-xs hover:shadow-[0_16px_36px_-12px_rgba(69,12,19,0.22)] hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <Link
                    to={href}
                    className="block relative aspect-[16/10] overflow-hidden bg-[#F7ECE2]"
                  >
                    {shouldLoadRealImg ? (
                      <SafeImage
                        src={src}
                        alt={`${displayName} - ${p.bedrooms || p.property_type || "Luxury Property"} in ${locText}`}
                        type="property"
                        seed={p.id}
                        fallbackSrc={fallback}
                        width={380}
                        imgWidth={380}
                        imgHeight={238}
                        priority={false}
                        className="w-full h-full object-cover transition-transform ease-out group-hover:scale-[1.04]"
                        style={{ transitionDuration: "400ms" }}
                      />
                    ) : (
                      <div className="w-full h-full bg-[#F7ECE2]" aria-hidden="true" />
                    )}
                  </Link>

                  <div className="max-[374px]:p-3.5 p-4 sm:p-6 flex flex-col gap-2">
                    <header className="flex flex-col gap-1">
                      <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#8A501C] truncate">
                        {locText}
                        {p.builder ? ` · ${p.builder}` : ""}
                      </span>
                      <Link to={href} className="inline-flex items-center min-h-[44px] py-1">
                        <h3 className="font-serif-display max-[374px]:text-[18px] text-[20px] sm:text-[26px] leading-snug font-semibold text-[#201B15] group-hover:text-[#8A501C] transition-colors">
                          {displayName}
                        </h3>
                      </Link>
                      {configStatus && (
                        <p className="text-xs font-semibold text-[#450C13]">
                          {configStatus}
                        </p>
                      )}
                    </header>

                    {p.description && (
                      <p className="text-xs sm:text-sm text-[#544341] leading-relaxed line-clamp-3">
                        {p.description}
                      </p>
                    )}
                  </div>
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-2.5 max-[374px]:px-3.5 px-4 sm:px-6 py-3.5 sm:py-4 bg-[#FDF2E7] border-t border-[#DAC1BF]">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-[#544341]">
                      Starting
                    </span>
                    <span className="text-sm sm:text-lg font-bold text-[#2C0002] tabular-nums truncate">
                      {price}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <ShareButton item={p} contentType="property" variant="compact" label="Share" />
                    <Link
                      to={href}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#450C13] hover:bg-[#5B1119] text-[#FFF8EF] text-xs font-semibold transition-colors group/explore"
                    >
                      <span>Unlock Floor Plans</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#D9B36C] transition-transform duration-200 group-hover/explore:translate-x-1" />
                    </Link>
                  </div>
                </footer>
              </article>
            );
          })}
        </div>
      </div>

      {/* Carousel Controls: Dots + Slide Counter + Circular Burgundy/Gold Arrows */}
      {total > 1 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold tracking-widest text-[#450C13] tabular-nums">
              {String(currentIndex + 1).padStart(2, "0")} / {String(maxIndex + 1).padStart(2, "0")}
            </span>

            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={() => setIsManualPaused((p) => !p)}
                aria-label={isManualPaused ? "Resume auto swipe" : "Pause auto swipe"}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-[#DAC1BF] bg-white text-[10px] font-bold uppercase tracking-wider text-[#450C13] hover:border-[#D9B36C] transition-colors"
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isAutoPlaying ? "bg-[#16845B] animate-pulse" : "bg-[#8A501C]"
                  }`}
                />
                <span>{isManualPaused ? "Paused" : "Auto"}</span>
              </button>
            )}

            <div className="flex items-center gap-2" role="tablist" aria-label="Property slides">
              {Array.from({ length: maxIndex + 1 }).map((_, idx) => {
                const active = idx === currentIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Go to slide ${idx + 1}`}
                    onClick={() => goTo(idx, true)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-[#450C13]/5 transition-colors cursor-pointer"
                  >
                    <span
                      className={`h-2 rounded-full transition-all duration-300 ${
                        active
                          ? "w-7 bg-[#450C13] ring-1 ring-[#D9B36C]"
                          : "w-2.5 bg-[#DAC1BF] hover:bg-[#C9854C]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => goPrev(true)}
              aria-label="Previous property"
              data-testid="carousel-prev-btn"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#450C13] hover:bg-[#5B1119] border border-[#D9B36C]/70 text-[#D9B36C] flex items-center justify-center shadow-sm transition-all hover:scale-105 active:scale-95"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => goNext(true)}
              aria-label="Next property"
              data-testid="carousel-next-btn"
              className="w-11 h-11 min-w-[44px] min-h-[44px] rounded-full bg-[#450C13] hover:bg-[#5B1119] border border-[#D9B36C]/70 text-[#D9B36C] flex items-center justify-center shadow-sm transition-all hover:scale-105 active:scale-95"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
