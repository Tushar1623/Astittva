import { Outlet } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import MobileStickyBar from "@/components/MobileStickyBar";
import AmbientGlow from "@/components/AmbientGlow";
import { ContextualLeadProvider } from "@/context/ContextualLeadContext";

export default function PublicLayout() {
  return (
    <ContextualLeadProvider>
      <div className="relative bg-[#FFF8F4] text-[#201B15] min-h-screen overflow-x-hidden">
        <AmbientGlow />
        <div className="relative z-10">
          <Header />
          <main>
            <Outlet />
          </main>
          <Footer />
          <FloatingWhatsApp />
          <MobileStickyBar />
        </div>
      </div>
    </ContextualLeadProvider>
  );
}
