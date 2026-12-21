import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import { HelmetProvider } from "react-helmet-async";

import { AuthProvider } from "@/context/AuthContext";
import ScrollToTop from "@/components/ScrollToTop";
import ProtectedRoute from "@/components/ProtectedRoute";
import ErrorBoundary from "@/components/ErrorBoundary";

import PublicLayout from "@/layouts/PublicLayout";
import HomePage from "@/pages/HomePage";

// Route-level code-splitting: load public pages and admin pages on demand
const PropertiesPage = lazy(() => import("@/pages/PropertiesPage"));
const PropertyDetailPage = lazy(() => import("@/pages/PropertyDetailPage"));
const AboutPage = lazy(() => import("@/pages/AboutPage"));
const ContactPage = lazy(() => import("@/pages/ContactPage"));
const MarketIntelligencePage = lazy(() => import("@/pages/MarketIntelligencePage"));
const BlogsListPage = lazy(() => import("@/pages/BlogsListPage"));
const BlogDetailPage = lazy(() => import("@/pages/BlogDetailPage"));
const ResalePage = lazy(() => import("@/pages/ResalePage"));
const ResaleDetailPage = lazy(() => import("@/pages/ResaleDetailPage"));
const CareerPage = lazy(() => import("@/pages/CareerPage"));
const JobsListPage = lazy(() => import("@/pages/careers/JobsListPage"));
const JobDetailPage = lazy(() => import("@/pages/careers/JobDetailPage"));
const JobApplyPage = lazy(() => import("@/pages/careers/JobApplyPage"));
const ApplicationSuccessPage = lazy(() => import("@/pages/careers/ApplicationSuccessPage"));
const CalculatorsLandingPage = lazy(() => import("@/pages/calculators/CalculatorsLandingPage"));
const GuideDetailFallback = null;
const ReviewsPage = lazy(() => import("@/pages/ReviewsPage"));
const ForDevelopersPage = lazy(() => import("@/pages/ForDevelopersPage"));
const GuidesPage = lazy(() => import("@/pages/GuidesPage"));
const CalculatorDetailPage = lazy(() => import("@/pages/calculators/CalculatorDetailPage"));
const LocationDetailPage = lazy(() => import("@/pages/LocationDetailPage"));
const AgentLandingPage = lazy(() => import("@/pages/AgentLandingPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const AdminLoginPage = lazy(() => import("@/pages/admin/AdminLoginPage"));
const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));
const AdminDashboardPage = lazy(() => import("@/pages/admin/AdminDashboardPage"));
const AdminPropertiesPage = lazy(() => import("@/pages/admin/AdminPropertiesPage"));
const AdminPropertyFormPage = lazy(() => import("@/pages/admin/AdminPropertyFormPage"));
const AdminResalePropertiesPage = lazy(() => import("@/pages/admin/AdminResalePropertiesPage"));
const AdminResalePropertyFormPage = lazy(() => import("@/pages/admin/AdminResalePropertyFormPage"));
const AdminResaleLeadsPage = lazy(() => import("@/pages/admin/AdminResaleLeadsPage"));
const AdminLeadsPage = lazy(() => import("@/pages/admin/AdminLeadsPage"));
const AdminPropertyLeadsPage = lazy(() => import("@/pages/admin/AdminPropertyLeadsPage"));
const AdminCareerApplicationsPage = lazy(() => import("@/pages/admin/AdminCareerApplicationsPage"));
const AdminUsersPage = lazy(() => import("@/pages/admin/AdminUsersPage"));
const AdminBlogsPage = lazy(() => import("@/pages/admin/AdminBlogsPage"));
const AdminBlogFormPage = lazy(() => import("@/pages/admin/AdminBlogFormPage"));
const AdminRecruitmentDashboardPage = lazy(() => import("@/pages/admin/AdminRecruitmentDashboardPage"));
const AdminRecruitmentJobsPage = lazy(() => import("@/pages/admin/AdminRecruitmentJobsPage"));
const AdminRecruitmentJobFormPage = lazy(() => import("@/pages/admin/AdminRecruitmentJobFormPage"));
const AdminRecruitmentApplicationsPage = lazy(() => import("@/pages/admin/AdminRecruitmentApplicationsPage"));

function RouteFallback() {
  return (
    <div
      className="w-full min-h-[75vh] bg-[#FFF8F4] flex items-center justify-center"
      aria-busy="true"
      data-testid="route-loading"
    >
      <div className="w-8 h-8 rounded-full border-2 border-[#DAC1BF] border-t-[#4B0F0F] animate-spin" />
      <span className="sr-only">Loading page…</span>
    </div>
  );
}

function App() {
  return (
    <div className="App min-h-screen">
      <HelmetProvider>
        <BrowserRouter>
          <AuthProvider>
            <ScrollToTop />
            <ErrorBoundary>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Public routes */}
                  <Route element={<PublicLayout />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/properties" element={<PropertiesPage />} />
                    <Route path="/properties/:slug" element={<PropertyDetailPage />} />
                    <Route path="/locations/em-bypass" element={<LocationDetailPage locationKey="em-bypass" />} />
                    <Route path="/locations/new-alipore" element={<LocationDetailPage locationKey="new-alipore" />} />
                    <Route path="/locations/new-town-rajarhat" element={<LocationDetailPage locationKey="new-town-rajarhat" />} />
                    <Route path="/locations" element={<Navigate to="/guides" replace />} />
                    <Route path="/locations/:slug" element={<LocationDetailPage />} />
                    <Route path="/new-town-real-estate-agent" element={<AgentLandingPage pageKey="new-town-real-estate-agent" />} />
                    <Route path="/rajarhat-property-consultant" element={<AgentLandingPage pageKey="rajarhat-property-consultant" />} />
                    <Route path="/salt-lake-real-estate-agent" element={<AgentLandingPage pageKey="salt-lake-real-estate-agent" />} />
                    <Route path="/news" element={<MarketIntelligencePage />} />
                    <Route path="/market-intelligence" element={<Navigate to="/news" replace />} />
                    <Route path="/blogs" element={<BlogsListPage />} />
                    <Route path="/blogs/https-astittva-in-aramya-greens" element={<Navigate to="/blogs/plots-in-kolkata-aramya-greens-hatisala" replace />} />
                    <Route path="/blogs/https-astittva-in-properties-6a2bae6d21559a810744d29a" element={<Navigate to="/blogs/luxury-flats-rajarhat-new-town" replace />} />
                    <Route path="/blogs/how-to-check-wbrera-registration-before-booking-a-flat" element={<Navigate to="/blogs/wbrera-explained-kolkata-homebuyer-checklist" replace />} />
                    <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                    <Route path="/resale" element={<ResalePage />} />
                    <Route path="/resale/:id" element={<ResaleDetailPage />} />
                    <Route path="/guides" element={<GuidesPage />} />
                    <Route path="/calculators" element={<CalculatorsLandingPage />} />
                    <Route path="/calculators/:slug" element={<CalculatorDetailPage />} />
                    <Route path="/career" element={<CareerPage />} />
                    <Route path="/careers/jobs" element={<JobsListPage />} />
                    <Route path="/careers/jobs/:slug" element={<JobDetailPage />} />
                    <Route path="/careers/jobs/:slug/apply" element={<JobApplyPage />} />
                    <Route path="/careers/application-success" element={<ApplicationSuccessPage />} />
                    <Route path="/about" element={<AboutPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/reviews" element={<ReviewsPage />} />
                    <Route path="/for-developers" element={<ForDevelopersPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>

                  {/* Admin authentication */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route
                    path="/admin/bridge"
                    element={
                      <div className="min-h-screen flex items-center justify-center p-6 bg-[#faf8f5] text-[#1c1c1c]">
                        <p className="text-sm">Token-based bridge links are disabled. Use a one-time exchange code at /admin_auth_bridge.html.</p>
                      </div>
                    }
                  />

                  {/* Admin protected console */}
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute>
                        <AdminLayout />
                      </ProtectedRoute>
                    }
                  >
                    <Route index element={<AdminDashboardPage />} />
                    <Route path="properties" element={<AdminPropertiesPage />} />
                    <Route path="properties/new" element={<AdminPropertyFormPage />} />
                    <Route path="properties/:id/edit" element={<AdminPropertyFormPage />} />
                    <Route path="resale" element={<AdminResalePropertiesPage />} />
                    <Route path="resale/new" element={<AdminResalePropertyFormPage />} />
                    <Route path="resale/:id/edit" element={<AdminResalePropertyFormPage />} />
                    <Route path="leads" element={<AdminPropertyLeadsPage />} />
                    <Route path="leads/property" element={<AdminPropertyLeadsPage />} />
                    <Route path="leads/resale" element={<AdminResaleLeadsPage />} />
                    <Route path="leads/careers" element={<AdminCareerApplicationsPage />} />
                    <Route path="blogs" element={<AdminBlogsPage />} />
                    <Route path="blogs/new" element={<AdminBlogFormPage />} />
                    <Route path="blogs/:id/edit" element={<AdminBlogFormPage />} />
                    <Route path="recruitment" element={<AdminRecruitmentDashboardPage />} />
                    <Route path="recruitment/jobs" element={<AdminRecruitmentJobsPage />} />
                    <Route path="recruitment/jobs/new" element={<AdminRecruitmentJobFormPage />} />
                    <Route path="recruitment/jobs/:id/edit" element={<AdminRecruitmentJobFormPage />} />
                    <Route path="recruitment/applications" element={<AdminRecruitmentApplicationsPage />} />
                    {/* Direct aliases for /admin/jobs */}
                    <Route path="jobs" element={<AdminRecruitmentJobsPage />} />
                    <Route path="jobs/new" element={<AdminRecruitmentJobFormPage />} />
                    <Route path="jobs/:id/edit" element={<AdminRecruitmentJobFormPage />} />
                    <Route path="jobs/applications" element={<AdminRecruitmentApplicationsPage />} />
                    <Route
                      path="users"
                      element={
                        <ProtectedRoute roles={["admin"]}>
                          <AdminUsersPage />
                        </ProtectedRoute>
                      }
                    />
                  </Route>
                </Routes>
              </Suspense>
            </ErrorBoundary>
            <Toaster
              position="bottom-right"
              theme="dark"
              toastOptions={{
                style: {
                  background: "#1B1B1B",
                  color: "#F8F5F1",
                  border: "1px solid rgba(184,115,51,0.4)",
                  borderRadius: "2px",
                },
              }}
            />
          </AuthProvider>
        </BrowserRouter>
      </HelmetProvider>
    </div>
  );
}

export default App;
