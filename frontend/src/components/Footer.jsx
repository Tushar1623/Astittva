import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Instagram, Linkedin, Facebook } from "lucide-react";
import { PHONE_DISPLAY, EMAIL, LOGO_URL, BRAND_NAME, SOCIAL_LINKS, openSocialLink, RERA_REGISTRATION } from "@/lib/site";

export default function Footer() {
  return (
    <footer
      data-testid="site-footer"
      data-nosnippet=""
      className="relative pb-[calc(4.25rem+env(safe-area-inset-bottom))] lg:pb-0"
    >
      {/* ──────────────────────────────────────────────────────────────
       *  FOOTER PROPER — luxury merlot, Sotheby's/Knight Frank-grade contrast
       * ────────────────────────────────────────────────────────────── */}
      <div className="relative text-[#FAEFE5] border-t border-[#877270]/40" style={{ backgroundColor: "#2B0B0A" }}>
        {/* Top champagne sheen */}
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-40 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(199,139,71,0.10) 0%, transparent 100%)" }} />

        <div className="relative max-w-[1440px] mx-auto px-6 sm:px-8 lg:px-16 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-16">
            <div className="md:col-span-5">
              {/* Brand signature — mobile: clean stacked signature, no card.
                  Desktop: subtle premium card with softened border (70% lighter than v1). */}
              <div
                className="
                  flex flex-col items-start gap-5 mb-8 max-w-full
                  md:inline-flex md:flex-row md:items-center md:gap-5
                  md:p-7 md:rounded-2xl md:mb-7
                  md:bg-[rgba(255,255,255,0.025)]
                  md:border md:border-[rgba(199,139,71,0.05)]
                "
              >
                <img
                  src={LOGO_URL}
                  alt="Astittva Marketing"
                  width="88"
                  height="88"
                  loading="lazy"
                  decoding="async"
                  className="h-[68px] w-[68px] sm:h-[80px] sm:w-[80px] md:h-[88px] md:w-[88px] object-contain shrink-0"
                />
                <div className="md:border-l md:border-[#C78B47]/40 md:pl-5">
                  <div
                    className="font-serif-display text-[1.35rem] sm:text-[1.55rem] md:text-[1.6rem]"
                    style={{
                      color: "#F5EFE7",
                      letterSpacing: "0.18em",
                      fontWeight: 600,
                      lineHeight: 1.1,
                      textShadow: "0 1px 12px rgba(199,139,71,0.20)",
                    }}
                  >
                    ASTITTVA MARKETING
                  </div>
                  <div
                    className="text-[10px] sm:text-[11px]"
                    style={{
                      color: "#C78B47",
                      letterSpacing: "0.42em",
                      textTransform: "uppercase",
                      fontWeight: 600,
                      marginTop: "10px",
                    }}
                  >
                    Luxury Real Estate Advisory
                  </div>
                </div>
              </div>

              <p className="text-[15px] leading-[1.85] font-normal max-w-md" style={{ color: "#F5EFE7" }}>
                Verified projects · Strategic investments · End-to-end advisory.
                <br />
                Across <span style={{ color: "#E5C68C", fontWeight: 500 }}>EM Bypass, New Alipore, New Town &amp; Rajarhat</span> — expanding nationally and into global investment markets.
              </p>

              {/* Champagne hairline divider */}
              <div className="mt-8 mb-8 w-16 h-px" style={{ background: "linear-gradient(90deg, #C78B47, rgba(199,139,71,0))" }} />

              <div className="flex gap-3">
                {[
                  { Icon: Instagram, link: SOCIAL_LINKS.instagram },
                  { Icon: Linkedin,  link: SOCIAL_LINKS.linkedin },
                  { Icon: Facebook,  link: SOCIAL_LINKS.facebook },
                ].map(({ Icon, link }) => (
                  <a
                    key={link.label}
                    href={link.web}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.label}
                    data-testid={`social-${link.label.toLowerCase()}`}
                    onClick={(e) => openSocialLink(e, link)}
                    className="w-11 h-11 border flex items-center justify-center transition-all duration-500 hover:bg-[#C78B47]/10"
                    style={{ borderColor: "rgba(199,139,71,0.45)" }}
                  >
                    <Icon className="w-[18px] h-[18px]" strokeWidth={1.4} style={{ color: "#F5EFE7" }} />
                  </a>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <h4 className="text-[10px] tracking-[0.4em] uppercase text-[#C78B47] mb-5 font-semibold">Explore</h4>
              <ul className="space-y-1.5 text-[14px] text-[#F5EFE7]/90 font-normal">
                <li><Link to="/" className="hover:text-[#C78B47] transition inline-flex items-center min-w-[44px] min-h-[44px] py-1">Home</Link></li>
                <li><Link to="/properties" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Properties</Link></li>
                <li><Link to="/resale" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Resale Homes</Link></li>
                <li><Link to="/calculators" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Calculators</Link></li>
                <li><Link to="/blogs" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Real Estate Blog</Link></li>
                <li><Link to="/news" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Market News</Link></li>
                <li><Link to="/career" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Careers</Link></li>
                <li><Link to="/reviews" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Client Reviews</Link></li>
                <li><Link to="/for-developers" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">For Developers</Link></li>
                <li><Link to="/about" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">About &amp; Contact</Link></li>
                <li><Link to="/calculators/home-loan-emi" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Home Loan EMI</Link></li>
                <li><Link to="/calculators/registration-cost" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Stamp Duty &amp; Registration</Link></li>
                <li><Link to="/admin/login" rel="nofollow" className="hover:text-[#C78B47] transition text-[#F5EFE7]/60 text-xs inline-flex items-center min-h-[44px] py-1">Advisor Portal (Login)</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h4 className="text-[10px] tracking-[0.4em] uppercase text-[#C78B47] mb-5 font-semibold">Locality Hubs</h4>
              <ul className="space-y-1.5 text-[14px] text-[#F5EFE7]/90 font-normal">
                <li><Link to="/locations/new-town-rajarhat" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">New Town &amp; Rajarhat</Link></li>
                <li><Link to="/locations/em-bypass" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">EM Bypass</Link></li>
                <li><Link to="/locations/new-alipore" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">New Alipore</Link></li>
                <li><Link to="/locations/salt-lake" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Salt Lake &amp; Sector V</Link></li>
                <li><Link to="/locations/howrah" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Howrah Waterfront</Link></li>
                <li><Link to="/locations/joka" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">Joka &amp; DH Road</Link></li>
                <li><Link to="/locations/south-kolkata" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">South Kolkata</Link></li>
                <li><Link to="/locations/bt-road-madhyamgram" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">BT Road &amp; Madhyamgram</Link></li>
                <li><Link to="/properties" className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">All Kolkata Properties</Link></li>
                <li className="text-[#F5EFE7]/55 italic font-serif-display text-xs pt-2">Greater Kolkata · India · Global</li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h4 className="text-[10px] tracking-[0.4em] uppercase text-[#C78B47] mb-6 font-semibold">Reach Us</h4>
              <ul className="space-y-4 text-[14px] text-[#F5EFE7]/90 font-normal">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#C78B47] mt-0.5 shrink-0" strokeWidth={1.5} />
                  <span className="leading-[1.7]">PS IXL Building, 5th Flr, Room 511<br />Biswa Bangla Sarani, Atghara<br />New Town, Kolkata, WB 700136</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-[#C78B47] shrink-0" strokeWidth={1.5} />
                  <a href={`tel:${PHONE_DISPLAY.replace(/\s/g, "")}`} className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">{PHONE_DISPLAY}</a>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-[#C78B47] shrink-0" strokeWidth={1.5} />
                  <a href={`mailto:${EMAIL}`} className="hover:text-[#C78B47] transition inline-flex items-center min-h-[44px] py-1">{EMAIL}</a>
                </li>
                <li className="pt-1 text-[13px] text-[#C78B47] font-medium tracking-wide">
                  {RERA_REGISTRATION.displayFull}
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom champagne divider strip */}
          <div className="mt-16 sm:mt-20 pt-7 border-t border-[#C78B47]/25 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#F5EFE7]/75 text-xs tracking-wider">© {new Date().getFullYear()} <span className="text-[#F5EFE7] font-semibold tracking-[0.1em]">Astittva Marketing</span> · All rights reserved. · <span className="text-[#C78B47]">{RERA_REGISTRATION.displayFull}</span></p>
            <p className="text-[#F5EFE7]/75 text-[10px] tracking-[0.4em] uppercase">Crafted with conviction · Luxury Real Estate Advisory</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
