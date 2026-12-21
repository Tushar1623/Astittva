import { useEffect, useState, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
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
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { CALCULATOR_NAV_ITEMS, CALCULATOR_CATEGORIES } from "@/data/calculatorNavMeta";
import { GUIDES, GUIDE_CATEGORIES } from "@/data/guidesData";
import CalculatorIcon from "@/components/calculators/CalculatorIcon";

const GUIDE_ICON_MAP = {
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

// Strict navigation order:
// HOME -> PROPERTIES -> NEWS -> BLOGS -> RESALE -> GUIDANCE -> TOOLS -> CAREER -> ABOUT & CONTACT
const primaryNav = [
  { to: "/", label: "Home" },
  { to: "/properties", label: "Properties" },
  { to: "/news", label: "News" },
  { to: "/blogs", label: "Blogs" },
  { to: "/resale", label: "Resale" },
  { to: "/guides", label: "Guidance", dropdownKey: "guides" },
  { to: "/calculators", label: "Tools", dropdownKey: "calculators" },
  { to: "/career", label: "Career" },
  { to: "/about", label: "About & Contact" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileExpandedKey, setMobileExpandedKey] = useState(null);

  const dropdownTimerRef = useRef(null);
  const { pathname } = useLocation();

  // Scroll detection for subtle elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) document.body.classList.add("menu-open");
    else document.body.classList.remove("menu-open");
    return () => document.body.classList.remove("menu-open");
  }, [mobileOpen]);

  // Close mobile menu & dropdowns on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Graceful hover timeout for mega-menu
  const handleMouseEnter = (key) => {
    if (dropdownTimerRef.current) clearTimeout(dropdownTimerRef.current);
    setOpenDropdown(key);
  };

  const handleMouseLeave = () => {
    dropdownTimerRef.current = setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const isCalculatorsActive = pathname.startsWith("/calculators");
  const isGuidesActive = pathname.startsWith("/guides") || pathname.startsWith("/locations");

  const dropdownConfig =
    openDropdown === "guides"
      ? {
          categories: GUIDE_CATEGORIES,
          items: GUIDES,
          countSuffix: "Guides",
          footerText: "Curated Kolkata location hubs, WBRERA checklists & stamp duty guides",
          footerLinkTo: "/guides",
          footerLinkLabel: "View All 12 Guidance Articles",
          renderIcon: (item) => {
            const GuideIcon = GUIDE_ICON_MAP[item.iconName] || BookOpen;
            return <GuideIcon className="w-4 h-4" />;
          },
        }
      : {
          categories: CALCULATOR_CATEGORIES,
          items: CALCULATOR_NAV_ITEMS,
          countSuffix: "Tools",
          footerText: "Make smarter property decisions with verified financial math",
          footerLinkTo: "/calculators",
          footerLinkLabel: "View All 12 Calculators",
          renderIcon: (item) => <CalculatorIcon name={item.iconName} className="w-4 h-4" />,
        };

  return (
    <header
      data-testid="site-header"
      data-nosnippet=""
      className="fixed top-0 left-0 right-0 z-[1000] pointer-events-none"
    >
      {/* Floating Luxury Wine-Burgundy Capsule Wrapper */}
      <div className="pointer-events-auto px-2 sm:px-4 xl:px-8 pt-2.5 sm:pt-3">
        {/* Containing Navbar Capsule (position: relative for dropdown anchoring) */}
        <div
          className={`astittva-navbar-capsule max-w-[1600px] mx-auto ${
            scrolled ? "is-scrolled" : ""
          }`}
        >
          {/* Layered Silk Curves + Faint Architectural Skyline Texture */}
          <div className="astittva-navbar-silk" aria-hidden="true">
            <svg
              className="absolute inset-0 w-full h-full opacity-[0.28]"
              viewBox="0 0 1600 84"
              preserveAspectRatio="none"
              fill="none"
            >
              <defs>
                <linearGradient id="astittvaSilk1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#741B24" stopOpacity="0" />
                  <stop offset="35%" stopColor="#8E2430" stopOpacity="0.65" />
                  <stop offset="68%" stopColor="#D9B36C" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#5B1119" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="astittvaSilk2" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#31070C" stopOpacity="0" />
                  <stop offset="48%" stopColor="#741B24" stopOpacity="0.55" />
                  <stop offset="85%" stopColor="#D9B36C" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#31070C" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M-40 62 C 260 12, 540 88, 860 34 C 1140 -12, 1380 72, 1640 20 L 1640 84 L -40 84 Z"
                fill="url(#astittvaSilk1)"
              />
              <path
                d="M-20 18 C 320 76, 660 6, 980 54 C 1220 88, 1440 28, 1640 52"
                stroke="url(#astittvaSilk2)"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Main Navigation Bar Content */}
          <div className="relative z-10 px-3 sm:px-5 xl:px-7 h-[64px] sm:h-[70px] xl:h-[78px] flex items-center justify-between gap-2 xl:gap-4">

            {/* LEFT: Square Logo Badge + Wordmark Lockup + Vertical Gold Divider */}
            <div className="flex items-center shrink-0">
              <Link
                to="/"
                data-testid="logo-link"
                className="flex items-center gap-2.5 sm:gap-3 min-h-[44px] py-1 group outline-none focus-visible:ring-1 focus-visible:ring-[#D9B36C]/70 rounded-[8px]"
              >
                {/* Square Emblem Badge with champagne-gold rim */}
                <div className="w-[38px] h-[38px] sm:w-[42px] sm:h-[42px] xl:w-[44px] xl:h-[44px] rounded-[9px] overflow-hidden shrink-0 border border-[#D9B36C]/65 shadow-[0_2px_10px_rgba(0,0,0,0.35)] bg-[#31070C] flex items-center justify-center transition-transform duration-250 group-hover:scale-[1.03]">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Astittva Marketing - Luxury Real Estate Advisory Kolkata"
                    width="44"
                    height="44"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "/favicon-512x512.png";
                    }}
                  />
                </div>

                {/* Vertical Gold Divider between Emblem and Wordmark */}
                <div
                  aria-hidden="true"
                  className="h-7 w-[1px] bg-gradient-to-b from-transparent via-[#D9B36C]/60 to-transparent shrink-0 mx-0.5"
                />

                {/* Editorial Brand Wordmark */}
                <div className="flex flex-col justify-center leading-none">
                  <span
                    className="font-cinzel max-[374px]:text-[15px] text-[17px] sm:text-[19px] xl:text-[18px] 2xl:text-[21px] max-[374px]:tracking-[0.12em] tracking-[0.16em] 2xl:tracking-[0.20em] text-[#FFF8EF] font-extrabold whitespace-nowrap"
                    style={{ textShadow: "0 1px 4px rgba(0, 0, 0, 0.45)" }}
                  >
                    ASTITTVA
                  </span>
                  <span className="font-sans text-[7.5px] sm:text-[8.5px] xl:text-[8px] 2xl:text-[9px] tracking-[0.42em] 2xl:tracking-[0.46em] text-[#D9B36C] font-bold mt-[3px] whitespace-nowrap">
                    MARKETING
                  </span>
                </div>
              </Link>
            </div>

            {/* CENTER: Navigation Links */}
            <nav data-nosnippet="" className="hidden xl:flex items-center justify-center flex-1 px-1 2xl:px-3 min-w-0" aria-label="Primary Navigation">
              <div className="flex items-center gap-0.5 2xl:gap-1.5">
                {primaryNav.map((n) => {
                  // Special Dropdown Items (GUIDES, TOOLS) with crawlable links
                  if (n.dropdownKey) {
                    const key = n.dropdownKey;
                    const isDropdownOpen = openDropdown === key;
                    const isItemActive = key === "guides" ? isGuidesActive : isCalculatorsActive;
                    return (
                      <div
                        key={n.to}
                        className="relative flex items-center"
                        onMouseEnter={() => handleMouseEnter(key)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <NavLink
                          to={n.to}
                          data-testid={`nav-${key}`}
                          className="inline-flex items-center min-h-[44px] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#D9B36C]/70 rounded-[8px]"
                          aria-expanded={isDropdownOpen}
                          aria-haspopup="true"
                        >
                          <span
                            className={`group/nav relative inline-flex items-center justify-center transition-all duration-200 px-2.5 2xl:px-3 py-2.5 min-h-[44px] rounded-[8px] ${
                              isItemActive
                                ? "astittva-nav-pill-active text-[#FFF8EF] font-bold"
                                : "text-[#FFF8EF]/95 hover:text-[#F2D49A] border border-transparent"
                            }`}
                          >
                            <span className="inline-flex flex-col items-center justify-center">
                              <span className="inline-flex items-center gap-0.5 font-sans text-[11px] 2xl:text-[12px] font-bold tracking-[0.06em] 2xl:tracking-[0.08em] uppercase whitespace-nowrap leading-none">
                                <span>{n.label}</span>
                                <span
                                  role="button"
                                  tabIndex={0}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    setOpenDropdown((prev) => (prev === key ? null : key));
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      setOpenDropdown((prev) => (prev === key ? null : key));
                                    }
                                  }}
                                  aria-label={`Toggle ${n.label.toLowerCase()} dropdown`}
                                  className="p-0.5 hover:text-[#FFE1A3] cursor-pointer inline-flex items-center"
                                >
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                      isDropdownOpen ? "rotate-180 text-[#F2D49A]" : "opacity-80"
                                    }`}
                                    strokeWidth={2}
                                  />
                                </span>
                              </span>
                              {!isItemActive && (
                                <span
                                  aria-hidden="true"
                                  className="pointer-events-none absolute bottom-1 inset-x-2.5 h-[1.5px] bg-gradient-to-r from-transparent via-[#D9B36C] to-transparent opacity-0 group-hover/nav:opacity-100 transition-opacity duration-200 rounded-full"
                                />
                              )}
                            </span>
                          </span>
                        </NavLink>
                      </div>
                    );
                  }

                  // Standard Nav Items
                  return (
                    <NavLink
                      key={n.to}
                      to={n.to}
                      end={n.to === "/"}
                      data-testid={`nav-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                      className="inline-flex items-center min-h-[44px] transition-colors duration-200 outline-none focus-visible:ring-1 focus-visible:ring-[#D9B36C]/70 rounded-[8px]"
                    >
                      {({ isActive }) => {
                        const active =
                          isActive || (n.to === "/about" && pathname === "/contact");
                        return (
                          <span
                            className={`group/nav relative inline-flex flex-col items-center justify-center transition-all duration-200 px-2.5 2xl:px-3 py-2.5 min-h-[44px] rounded-[8px] ${
                              active
                                ? "astittva-nav-pill-active text-[#FFF8EF] font-bold"
                                : "text-[#FFF8EF]/95 hover:text-[#F2D49A] border border-transparent"
                            }`}
                          >
                            <span className="font-sans text-[11px] 2xl:text-[12px] font-bold tracking-[0.06em] 2xl:tracking-[0.08em] uppercase whitespace-nowrap leading-none">
                              {n.label}
                            </span>
                            {!active && (
                              <span
                                aria-hidden="true"
                                className="pointer-events-none absolute bottom-1 inset-x-2.5 h-[1.5px] bg-gradient-to-r from-transparent via-[#D9B36C] to-transparent opacity-0 group-hover/nav:opacity-100 transition-opacity duration-200 rounded-full"
                              />
                            )}
                          </span>
                        );
                      }}
                    </NavLink>
                  );
                })}
              </div>
            </nav>

            {/* RIGHT: Vertical Gold Divider + Champagne-Gold Book Consultation CTA */}
            <div className="hidden xl:flex items-center justify-end shrink-0 gap-4 2xl:gap-5">
              <div
                aria-hidden="true"
                className="h-8 w-[1px] bg-gradient-to-b from-transparent via-[#D9B36C]/50 to-transparent shrink-0"
              />
              <Link
                to="/contact"
                data-testid="header-cta"
                className="astittva-navbar-cta group relative inline-flex items-center justify-center gap-1.5 2xl:gap-2 h-[44px] px-4 2xl:px-5 font-sans text-[11px] 2xl:text-[12px] font-extrabold tracking-[0.07em] uppercase rounded-[9px] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#FFE1A3]/80"
              >
                <span>Book Consultation</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-[#31070C] transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                  strokeWidth={2.25}
                />
              </Link>
            </div>

            {/* Mobile Actions: Compact Book Consultation CTA + Hamburger Toggle */}
            <div className="flex xl:hidden items-center gap-2.5 shrink-0">
              <Link
                to="/contact"
                data-testid="mobile-bar-cta"
                className="astittva-navbar-cta inline-flex items-center justify-center gap-1 h-[44px] min-h-[44px] px-3 sm:px-4 font-sans text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.04em] rounded-[8px] whitespace-nowrap"
              >
                <span className="max-[374px]:hidden">Book Consultation</span>
                <span className="hidden max-[374px]:inline">Consult</span>
                <ArrowRight className="w-3 h-3 text-[#31070C] shrink-0" strokeWidth={2.25} />
              </Link>
              <button
                data-testid="mobile-menu-toggle"
                className="text-white hover:text-[#F2D49A] relative w-11 h-11 min-w-[44px] min-h-[44px] rounded-[8px] flex items-center justify-center transition-colors duration-200 hover:bg-white/[0.06] border border-transparent hover:border-white/10"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={mobileOpen ? "x" : "menu"}
                    initial={{ opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: 90 }}
                    transition={{ duration: 0.2 }}
                    className="absolute text-white"
                  >
                    {mobileOpen ? (
                      <X className="w-5 h-5" strokeWidth={1.75} />
                    ) : (
                      <Menu className="w-5 h-5" strokeWidth={1.75} />
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
          </div>

          {/* ============================================================== */}
          {/* DESKTOP 3-COLUMN MEGA-MENU DROPDOWN                           */}
          {/* Anchored to the Navbar Capsule right edge - never overflows!   */}
          {/* ============================================================== */}
          <AnimatePresence>
            {openDropdown && (
              <motion.div
                key={openDropdown}
                initial={{ opacity: 0, y: 6, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 4, scale: 0.99 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onMouseEnter={() => handleMouseEnter(openDropdown)}
                onMouseLeave={handleMouseLeave}
                className="astittva-dropdown-panel hidden xl:block absolute top-[calc(100%+10px)] right-3 xl:right-4 rounded-[12px] overflow-hidden p-5 xl:p-6 z-[1100] text-left before:content-[''] before:absolute before:-top-[14px] before:left-0 before:right-0 before:h-[16px]"
                style={{
                  width: "min(920px, calc(100vw - 32px))",
                  maxWidth: "920px",
                }}
              >
                {/* 3-Column Equal Grid */}
                <div
                  className="grid grid-cols-3"
                  style={{
                    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                    gap: "28px",
                  }}
                >
                  {dropdownConfig.categories.map((cat) => {
                    const catItems = dropdownConfig.items.filter(
                      (c) => c.category === cat.id
                    );

                    return (
                      <div key={cat.id} className="min-w-0 flex flex-col">
                        {/* Column Header */}
                        <div className="pb-2 mb-3 border-b border-white/10 flex items-center justify-between">
                          <span className="text-[10.5px] font-bold tracking-[0.16em] uppercase text-[#D4A359]">
                            {cat.name}
                          </span>
                          <span className="text-[9.5px] font-semibold tracking-wider text-[#D4C3BA]/60 uppercase">
                            {catItems.length} {dropdownConfig.countSuffix}
                          </span>
                        </div>

                        {/* List of Items with Strict 38px + 1fr Grid */}
                        <div className="space-y-2">
                          {catItems.map((item) => {
                            const isItemActive = pathname === item.path;

                            return (
                              <Link
                                key={item.id}
                                to={item.path}
                                onClick={() => setOpenDropdown(null)}
                                className={`group grid grid-cols-[38px_minmax(0,1fr)] items-center h-[50px] px-2.5 rounded-[6px] transition-all duration-150 border ${
                                  isItemActive
                                    ? "bg-white/[0.12] border-white/20"
                                    : "border-transparent hover:bg-white/[0.08] hover:border-white/10"
                                }`}
                              >
                                {/* Centered Icon */}
                                <div className="w-[30px] h-[30px] rounded-[5px] bg-white/[0.08] text-[#D4A359] group-hover:text-white group-hover:bg-[#B87333] flex items-center justify-center shrink-0 transition-colors">
                                  {dropdownConfig.renderIcon(item)}
                                </div>

                                {/* Text Column (truncated, no overflow) */}
                                <div className="min-w-0 pr-1 overflow-hidden flex flex-col justify-center">
                                  <div className="font-sans text-[12px] font-semibold text-white group-hover:text-[#F3CA8A] transition-colors leading-tight truncate">
                                    {item.shortName}
                                  </div>
                                  <div className="text-[10.5px] text-[#D4C3BA] leading-tight truncate mt-0.5">
                                    {item.shortDescription}
                                  </div>
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Dropdown Compact Footer Bar */}
                <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between text-[11.5px]">
                  <div className="flex items-center gap-2 text-[#D4C3BA] text-[11.5px] truncate">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4A359] shrink-0" />
                    <span className="truncate">{dropdownConfig.footerText}</span>
                  </div>
                  <Link
                    to={dropdownConfig.footerLinkTo}
                    onClick={() => setOpenDropdown(null)}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#D4A359] hover:text-white transition-colors shrink-0 ml-4 group"
                  >
                    <span>{dropdownConfig.footerLinkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Full-Width Menu Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-glass-menu"
              initial={{ opacity: 0, y: -8, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="astittva-dropdown-panel xl:hidden max-w-[1600px] mx-auto mt-2 rounded-[12px] overflow-hidden max-h-[82vh] overflow-y-auto"
            >
              <nav data-nosnippet="" className="p-4 sm:p-5 flex flex-col gap-1.5">
                {primaryNav.map((n) => {
                  if (n.dropdownKey) {
                    const key = n.dropdownKey;
                    const isExpanded = mobileExpandedKey === key;
                    const isItemActive = key === "guides" ? isGuidesActive : isCalculatorsActive;
                    const categories = key === "guides" ? GUIDE_CATEGORIES : CALCULATOR_CATEGORIES;
                    const items = key === "guides" ? GUIDES : CALCULATOR_NAV_ITEMS;
                    const viewAllLabel = key === "guides" ? "View All 12 Guides →" : "View All 12 Calculators →";

                    return (
                      <div key={n.to} className="rounded-[6px] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setMobileExpandedKey((prev) => (prev === key ? null : key))}
                          className={`w-full flex items-center justify-between px-4 py-3 font-sans text-[13.5px] font-semibold leading-none uppercase rounded-[6px] transition-colors duration-200 min-h-[44px] ${
                            isItemActive
                              ? "text-white bg-white/[0.08] border border-white/25"
                              : "text-[#E8DCD5] hover:text-white hover:bg-white/[0.04] border border-transparent"
                          }`}
                        >
                          <span className="tracking-[0.08em] flex items-center gap-2">
                            <span>{n.label}</span>
                            <span className="text-[10px] font-bold text-[#D4A359] bg-[#D4A359]/20 px-1.5 py-0.5 rounded">
                              {items.length}
                            </span>
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-200 ${
                              isExpanded ? "rotate-180 text-[#D4A359]" : ""
                            }`}
                          />
                        </button>

                        {/* Mobile Expandable Sub-List */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="bg-black/25 px-3 py-3 rounded-[6px] mt-1 space-y-3"
                            >
                              <Link
                                to={n.to}
                                onClick={() => setMobileOpen(false)}
                                className="block text-[12px] font-bold text-[#D4A359] uppercase tracking-wider pb-2 border-b border-white/10"
                              >
                                {viewAllLabel}
                              </Link>

                              {categories.map((cat) => {
                                const catItems = items.filter((c) => c.category === cat.id);

                                return (
                                  <div key={cat.id} className="space-y-1">
                                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/50 px-2 pt-1">
                                      {cat.name}
                                    </div>
                                    {catItems.map((item) => {
                                      const GuideIcon = GUIDE_ICON_MAP[item.iconName] || BookOpen;
                                      return (
                                        <Link
                                          key={item.id}
                                          to={item.path}
                                          onClick={() => setMobileOpen(false)}
                                          className={`flex items-center gap-2 px-3 py-2.5 min-h-[44px] rounded-[5px] text-[12px] font-medium transition-colors ${
                                            pathname === item.path
                                              ? "text-[#D4A359] bg-white/[0.08]"
                                              : "text-[#E8DCD5] hover:text-white"
                                          }`}
                                        >
                                          {key === "guides" ? (
                                            <GuideIcon className="w-3.5 h-3.5 text-[#D4A359]" />
                                          ) : (
                                            <CalculatorIcon
                                              name={item.iconName}
                                              className="w-3.5 h-3.5 text-[#D4A359]"
                                            />
                                          )}
                                          <span className="truncate">{item.title || item.name}</span>
                                        </Link>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  }

                  // Normal mobile navigation items
                  return (
                    <NavLink
                      key={n.to}
                      to={n.to}
                      end={n.to === "/"}
                      data-testid={`mobile-nav-${n.label.toLowerCase().replace(/\s+/g, "-")}`}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) => {
                        const active =
                          isActive || (n.to === "/about" && pathname === "/contact");
                        return `flex items-center justify-between px-4 py-3 font-sans text-[13.5px] font-semibold leading-none uppercase rounded-[8px] transition-colors duration-200 min-h-[44px] ${
                          active
                            ? "astittva-nav-pill-active text-[#FFF8EF]"
                            : "text-[#D8C7B8] hover:text-[#F2D49A] hover:bg-white/[0.04] border border-transparent"
                        }`;
                      }}
                    >
                      {({ isActive }) => {
                        const active =
                          isActive || (n.to === "/about" && pathname === "/contact");
                        return (
                          <>
                            <span className="tracking-[0.08em]">{n.label}</span>
                            {active && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D4A359] shadow-[0_0_6px_rgba(212,163,89,0.8)]" />
                            )}
                          </>
                        );
                      }}
                    </NavLink>
                  );
                })}

                {/* Mobile CTA */}
                <div className="mt-3 pt-3 border-t border-white/10">
                  <Link
                    to="/contact"
                    data-testid="mobile-header-cta"
                    onClick={() => setMobileOpen(false)}
                    className="astittva-navbar-cta group flex items-center justify-center gap-2 w-full h-[46px] px-6 font-sans text-[12.5px] font-bold tracking-[0.07em] uppercase rounded-[9px]"
                  >
                    <span>Book Consultation</span>
                    <ArrowRight
                      className="w-4 h-4 text-[#31070C] transition-transform duration-200 group-hover:translate-x-1"
                      strokeWidth={2.25}
                    />
                  </Link>
                </div>

                <div className="mt-2 text-[9px] tracking-[0.3em] uppercase text-[#E8DCD5]/60 text-center">
                  Real Estate Consulting &amp; Marketing
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
