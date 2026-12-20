import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Phone, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { whatsappLink, PHONE_E164 } from "@/lib/site";

function WhatsAppIcon({ className = "w-5 h-5" }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16c0 2.347.613 4.64 1.773 6.667L2.667 29.333l6.84-1.747A13.28 13.28 0 0 0 16.004 29.333C23.36 29.333 29.333 23.36 29.333 16S23.36 2.667 16.004 2.667zm0 24.346a10.97 10.97 0 0 1-5.6-1.533l-.4-.24-4.16 1.067 1.107-4.053-.267-.413A10.95 10.95 0 0 1 4.987 16c0-6.08 4.933-11.013 11.017-11.013 6.08 0 11.013 4.933 11.013 11.013 0 6.08-4.933 11.013-11.013 11.013zm6.04-8.253c-.333-.16-1.96-.96-2.267-1.067-.307-.12-.52-.16-.747.16-.227.333-.853 1.067-1.053 1.293-.187.227-.387.253-.72.093-.333-.173-1.4-.52-2.667-1.653-.987-.88-1.653-1.96-1.84-2.293-.187-.333-.027-.507.147-.68.147-.147.333-.387.493-.587.173-.187.227-.333.333-.547.12-.227.053-.427-.027-.587-.08-.16-.747-1.8-1.027-2.467-.267-.64-.547-.56-.747-.56h-.64c-.227 0-.587.08-.893.413-.307.333-1.173 1.147-1.173 2.8s1.2 3.24 1.373 3.467c.16.227 2.36 3.6 5.72 5.053.8.347 1.427.547 1.907.707.8.253 1.533.213 2.107.133.64-.093 1.96-.8 2.24-1.573.28-.773.28-1.44.2-1.573-.08-.147-.307-.227-.64-.387z" />
    </svg>
  );
}

export default function FloatingWhatsApp() {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const { pathname } = useLocation();
  const hasMobileStickyBar = /^\/(properties|resale)\/[^/]+/.test(pathname);

  useEffect(() => {
    const t = setTimeout(() => setShow(true), 1200);
    return () => clearTimeout(t);
  }, []);

  if (!show) return null;

  return (
    <div
      data-nosnippet=""
      className={`fixed right-4 sm:right-7 z-40 flex flex-col items-end gap-3 sm:gap-4 ${
        hasMobileStickyBar
          ? "bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-7"
          : "bottom-[calc(1.25rem+env(safe-area-inset-bottom))] sm:bottom-7"
      }`}
    >
      <AnimatePresence>
        {open && (
          <motion.div
            key="wa-card"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute bottom-[130px] sm:bottom-[140px] right-0 w-[300px] sm:w-[330px] bg-white rounded-[12px] border border-[#E8DED2] shadow-[0_20px_48px_-10px_rgba(26,22,21,0.22)] overflow-hidden"
            data-testid="whatsapp-card"
          >
            <div className="p-4 sm:p-5 bg-gradient-to-r from-[#2A080C] to-[#470E16] text-white flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-white text-sm font-semibold tracking-wide">Astittva Concierge</div>
                <div className="text-[#E8DCD5]/75 text-[10px] tracking-[0.18em] uppercase">Replies within minutes</div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="ml-auto text-white/60 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
                aria-label="Close"
                data-testid="whatsapp-close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 bg-[#FAF8F5]">
              <p className="text-[#3A3331] text-[13.5px] font-normal leading-[1.65]">
                Hello! Looking to invest in <span className="font-semibold text-[#B87333]">New Town, Rajarhat or Kolkata</span>? Our senior advisors will guide you to verified, WBRERA-compliant luxury homes.
              </p>
              <a
                href={whatsappLink("Hi Astittva, I'd like advice on premium properties in Kolkata.")}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="whatsapp-start-chat"
                className="mt-4 w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-slate-950 text-[11.5px] tracking-[0.14em] uppercase py-3.5 rounded-[8px] transition-all font-semibold shadow-md shadow-emerald-500/20"
              >
                <WhatsAppIcon className="w-4 h-4" /> Start WhatsApp Chat
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.a
        href={`tel:${PHONE_E164}`}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        data-testid="phone-fab"
        aria-label={`Call ${PHONE_E164}`}
        className="relative w-12 h-12 sm:w-[50px] sm:h-[50px] rounded-full bg-gradient-to-br from-[#BD7732] to-[#9C5D24] shadow-[0_8px_24px_rgba(189,119,50,0.40)] flex items-center justify-center transition-all hover:scale-105 active:scale-95 border border-white/25 group"
      >
        <Phone className="w-5 h-5 text-white transition-transform group-hover:rotate-12" strokeWidth={2} />
      </motion.a>

      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => setOpen((v) => !v)}
        data-testid="whatsapp-fab"
        className="relative w-12 h-12 sm:w-[50px] sm:h-[50px] rounded-full bg-gradient-to-br from-[#25D366] to-[#1DA851] shadow-[0_8px_24px_rgba(37,211,102,0.40)] flex items-center justify-center transition-all hover:scale-105 active:scale-95 border border-white/25"
        aria-label="WhatsApp Concierge"
      >
        {open ? (
          <X className="w-5 h-5 text-white" strokeWidth={2.2} />
        ) : (
          <WhatsAppIcon className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
        )}
      </motion.button>
    </div>
  );
}
