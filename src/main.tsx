import "@vly-ai/integrations";
import { Toaster } from "@/components/ui/sonner";
import { VlyToolbar } from "../vly-toolbar-readonly.tsx";
import { InstrumentationProvider } from "@/instrumentation.tsx";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";
import { StrictMode, lazy, Suspense, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router";
import { ThemeProvider } from "./context/ThemeContext";
import { DesignSystemProvider } from "./components/shared/DesignSystemProvider";
import { Navbar } from "./components/shared/Navbar";
import { Footer } from "./components/shared/Footer";
import { BackToTop } from "./components/shared/BackToTop";
import { LoadingScreen } from "./components/shared/LoadingScreen";
import { CookieConsent } from "./components/shared/CookieConsent";
import { WhatsAppButton } from "./components/shared/WhatsAppButton";
import "./index.css";
import "./types/global.d.ts";
import { ErrorBoundary } from "./components/shared/ErrorBoundary";

// Public Pages (lazy code-split)
const Landing = lazy(() => import("./pages/Landing.tsx"));
const Products = lazy(() => import("./pages/Products.tsx"));
const ProductDetail = lazy(() => import("./pages/ProductDetail.tsx"));
const Programs = lazy(() => import("./pages/Programs.tsx"));
const ProgramDetail = lazy(() => import("./pages/ProgramDetail.tsx"));
const HackathonCohort = lazy(() => import("./pages/HackathonCohort.tsx"));
const ForColleges = lazy(() => import("./pages/ForColleges.tsx"));
const Community = lazy(() => import("./pages/Community.tsx"));
const Highlights = lazy(() => import("./pages/Highlights.tsx"));
const HighlightDetail = lazy(() => import("./pages/HighlightDetail.tsx"));
const About = lazy(() => import("./pages/About.tsx"));
const Blog = lazy(() => import("./pages/Blog.tsx"));
const Contact = lazy(() => import("./pages/Contact.tsx"));
const LegalPage = lazy(() => import("./pages/LegalPage.tsx"));
const CustomPage = lazy(() => import("./pages/CustomPage.tsx"));
const AuthPage = lazy(() => import("./pages/Auth.tsx"));
const NotFound = lazy(() => import("./pages/NotFound.tsx"));

// Admin Pages
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout.tsx"));
const AdminDashboard = lazy(() => import("./pages/admin/Dashboard.tsx"));
const AdminLiveBuilder = lazy(() => import("./pages/admin/AdminLiveBuilder.tsx"));
const AdminDesignPage = lazy(() =>
  import("./pages/admin/AdminDesignNav.tsx").then((m) => ({ default: m.AdminDesignPage })),
);
const AdminNavigationFooterPage = lazy(() =>
  import("./pages/admin/AdminDesignNav.tsx").then((m) => ({
    default: m.AdminNavigationFooterPage,
  })),
);
const AdminProductsPage = lazy(() =>
  import("./pages/admin/AdminDomainManagers.tsx").then((m) => ({
    default: m.AdminProductsPage,
  })),
);
const AdminProgramsPage = lazy(() =>
  import("./pages/admin/AdminDomainManagers.tsx").then((m) => ({
    default: m.AdminProgramsPage,
  })),
);
const AdminCollegesPage = lazy(() =>
  import("./pages/admin/AdminDomainManagers.tsx").then((m) => ({
    default: m.AdminCollegesPage,
  })),
);
const AdminCommunityPage = lazy(() =>
  import("./pages/admin/AdminDomainManagers.tsx").then((m) => ({
    default: m.AdminCommunityPage,
  })),
);
const AdminHighlightsPage = lazy(() =>
  import("./pages/admin/AdminDomainManagers.tsx").then((m) => ({
    default: m.AdminHighlightsPage,
  })),
);
const AdminLeadershipPage = lazy(() =>
  import("./pages/admin/AdminDomainManagers.tsx").then((m) => ({
    default: m.AdminLeadershipPage,
  })),
);
const AdminMediaLibraryPage = lazy(() =>
  import("./pages/admin/AdminMediaOps.tsx").then((m) => ({
    default: m.AdminMediaLibraryPage,
  })),
);
const AdminVideos3DPage = lazy(() =>
  import("./pages/admin/AdminMediaOps.tsx").then((m) => ({
    default: m.AdminVideos3DPage,
  })),
);
const AdminSeoPage = lazy(() =>
  import("./pages/admin/AdminMediaOps.tsx").then((m) => ({
    default: m.AdminSeoPage,
  })),
);
const AdminRbacAuditPage = lazy(() =>
  import("./pages/admin/AdminMediaOps.tsx").then((m) => ({
    default: m.AdminRbacAuditPage,
  })),
);
const AdminServices = lazy(() => import("./pages/admin/ServicesPage.tsx"));
const AdminProjects = lazy(() => import("./pages/admin/ProjectsPage.tsx"));
const AdminBlog = lazy(() => import("./pages/admin/BlogPage.tsx"));
const AdminTeam = lazy(() => import("./pages/admin/TeamPage.tsx"));
const AdminTestimonials = lazy(() => import("./pages/admin/TestimonialsPage.tsx"));
const AdminSettings = lazy(() => import("./pages/admin/SettingsPage.tsx"));
const AdminMessages = lazy(() => import("./pages/admin/MessagesPage.tsx"));

function RouteLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#101828] text-slate-300 text-sm">
      Loading Aibility...
    </div>
  );
}

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL as string);

function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  useEffect(() => {
    window.parent.postMessage(
      { type: "iframe-route-change", path: location.pathname },
      "*",
    );
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    } else {
      setTimeout(() => {
        const id = location.hash.replace("#", "");
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    }
  }, [location.pathname, location.hash]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data?.type === "navigate") {
        if (event.data.direction === "back") window.history.back();
        if (event.data.direction === "forward") window.history.forward();
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return (
    <>
      <Navbar />
      {children}
      <Footer />
      <BackToTop />
      <WhatsAppButton />
      <CookieConsent />
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <VlyToolbar />
    <InstrumentationProvider>
      <ConvexAuthProvider client={convex}>
        <ThemeProvider>
          <DesignSystemProvider>
            <ErrorBoundary>
              <BrowserRouter>
                <LoadingScreen />
                <Suspense fallback={<RouteLoading />}>
                  <Routes>
                    <Route path="/" element={<Layout><Landing /></Layout>} />
                    <Route path="/products" element={<Layout><Products /></Layout>} />
                    <Route path="/products/:slug" element={<Layout><ProductDetail /></Layout>} />
                    <Route path="/programs" element={<Layout><Programs /></Layout>} />
                    <Route path="/programs/:slug" element={<Layout><ProgramDetail /></Layout>} />
                    <Route path="/hackathon-cohort" element={<Layout><HackathonCohort /></Layout>} />
                    <Route path="/for-colleges" element={<Layout><ForColleges /></Layout>} />
                    <Route path="/community" element={<Layout><Community /></Layout>} />
                    <Route path="/highlights" element={<Layout><Highlights /></Layout>} />
                    <Route path="/highlights/:slug" element={<Layout><HighlightDetail /></Layout>} />
                    <Route path="/about" element={<Layout><About /></Layout>} />
                    <Route path="/blog" element={<Layout><Blog /></Layout>} />
                    <Route path="/contact" element={<Layout><Contact /></Layout>} />
                    <Route path="/privacy" element={<Layout><LegalPage docKey="privacy" /></Layout>} />
                    <Route path="/terms" element={<Layout><LegalPage docKey="terms" /></Layout>} />
                    <Route path="/cookies" element={<Layout><LegalPage docKey="cookies" /></Layout>} />
                    <Route path="/pages/:customSlug" element={<Layout><CustomPage /></Layout>} />

                    {/* Legacy routes preserved via clean redirects */}
                    <Route path="/services" element={<Navigate to="/programs" replace />} />
                    <Route path="/portfolio" element={<Navigate to="/products" replace />} />

                    <Route path="/auth" element={<Layout><AuthPage redirectAfterAuth="/" /></Layout>} />

                    {/* Admin Workspace */}
                    <Route path="/admin" element={<AdminLayout />}>
                      <Route index element={<AdminDashboard />} />
                      <Route path="builder" element={<AdminLiveBuilder />} />
                      <Route path="design" element={<AdminDesignPage />} />
                      <Route path="navigation" element={<AdminNavigationFooterPage />} />
                      <Route path="products" element={<AdminProductsPage />} />
                      <Route path="programs" element={<AdminProgramsPage />} />
                      <Route path="colleges" element={<AdminCollegesPage />} />
                      <Route path="community" element={<AdminCommunityPage />} />
                      <Route path="highlights" element={<AdminHighlightsPage />} />
                      <Route path="leadership" element={<AdminLeadershipPage />} />
                      <Route path="media" element={<AdminMediaLibraryPage />} />
                      <Route path="videos-3d" element={<AdminVideos3DPage />} />
                      <Route path="messages" element={<AdminMessages />} />
                      <Route path="seo" element={<AdminSeoPage />} />
                      <Route path="settings" element={<AdminSettings />} />
                      <Route path="rbac" element={<AdminRbacAuditPage />} />
                      {/* Legacy CMS routes */}
                      <Route path="services" element={<AdminServices />} />
                      <Route path="projects" element={<AdminProjects />} />
                      <Route path="blog" element={<AdminBlog />} />
                      <Route path="team" element={<AdminTeam />} />
                      <Route path="testimonials" element={<AdminTestimonials />} />
                    </Route>

                    <Route path="*" element={<Layout><NotFound /></Layout>} />
                  </Routes>
                </Suspense>
              </BrowserRouter>
            </ErrorBoundary>
            <Toaster />
          </DesignSystemProvider>
        </ThemeProvider>
      </ConvexAuthProvider>
    </InstrumentationProvider>
  </StrictMode>,
);
