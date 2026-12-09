import { Outlet } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import AmbientGlow from "@/components/AmbientGlow";

export default function PublicLayout() {
  return (
    <div className="relative bg-[#FAF8F5] text-[#1C1C1C] min-h-screen overflow-x-hidden">
      <AmbientGlow />
      <div className="relative z-10">
        <Header />
        <main>
          <Outlet />
        </main>
        <Footer />
        <FloatingWhatsApp />
      </div>
    </div>
  );
}
