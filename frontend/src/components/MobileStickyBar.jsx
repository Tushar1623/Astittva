import { useLocation } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { PHONE_E164, whatsappLink } from "@/lib/site";
import { useContextualLead } from "@/context/ContextualLeadContext";
import { getContextualWhatsAppMessage } from "@/lib/contextualWhatsApp";

export default function MobileStickyBar() {
  const { pathname } = useLocation();
  const { pageMeta } = useContextualLead();

  if (String(pathname || "").startsWith("/admin")) {
    return null;
  }

  const activeMeta = pageMeta?.pathname === pathname ? pageMeta : {};
  const waMessage = getContextualWhatsAppMessage({
    pathname,
    projectName: activeMeta.projectName,
    locationName: activeMeta.locationName,
    blogTitle: activeMeta.blogTitle,
    calculatorName: activeMeta.calculatorName,
  });
  const waHref = whatsappLink(waMessage);

  return (
    <div
      data-nosnippet=""
      data-testid="mobile-sticky-bar"
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-[#FFF8F4]/98 backdrop-blur-md border-t border-[#DAC1BF] shadow-[0_-6px_24px_rgba(44,0,2,0.14)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="grid grid-cols-2 w-full">
        <a
          href={`tel:${PHONE_E164}`}
          data-testid="mobile-sticky-call"
          className="min-h-[52px] px-2.5 py-2.5 bg-white hover:bg-[#FDF2E7] text-[#31070C] text-[12px] font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 border-r border-[#DAC1BF] transition-colors"
        >
          <Phone className="w-4 h-4 text-[#8A501C] shrink-0" />
          <span>Call Now</span>
        </a>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="mobile-sticky-whatsapp"
          className="min-h-[52px] px-2.5 py-2.5 bg-[#15803D] hover:bg-[#166534] text-white text-[11.5px] font-extrabold uppercase tracking-wide inline-flex items-center justify-center gap-1.5 transition-colors text-center leading-tight"
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span>WhatsApp for Price Sheet</span>
        </a>
      </div>
    </div>
  );
}
