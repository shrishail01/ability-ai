import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  LayoutDashboard,
  Layers,
  Palette,
  Navigation,
  Cpu,
  GraduationCap,
  Building2,
  Users,
  Sparkles,
  Image,
  Film,
  Mail,
  Globe,
  ShieldCheck,
  Settings,
  LogOut,
  Loader2,
  Lock,
  User,
  ArrowLeft,
  Menu,
  X,
  ExternalLink,
  Award,
} from "lucide-react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import logoImg from "../../assets/logo.png";

interface NavGroup {
  group: string;
  items: Array<{
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    roles?: string[];
  }>;
}

const ADMIN_NAV_GROUPS: NavGroup[] = [
  {
    group: "Overview",
    items: [{ label: "Dashboard", href: "/admin", icon: LayoutDashboard }],
  },
  {
    group: "Page & Design",
    items: [
      { label: "Live Page Builder", href: "/admin/builder", icon: Layers },
      { label: "Design & Styles", href: "/admin/design", icon: Palette },
      { label: "Navigation & Footer", href: "/admin/navigation", icon: Navigation },
    ],
  },
  {
    group: "Domain Content",
    items: [
      { label: "Products Suite", href: "/admin/products", icon: Cpu },
      { label: "Programs & Cohorts", href: "/admin/programs", icon: GraduationCap },
      { label: "For Colleges", href: "/admin/colleges", icon: Building2 },
      { label: "Community & Events", href: "/admin/community", icon: Users },
      { label: "Highlights Journal", href: "/admin/highlights", icon: Sparkles },
      { label: "Leadership & Proof", href: "/admin/leadership", icon: Award },
    ],
  },
  {
    group: "Media & 3D",
    items: [
      { label: "Media Library", href: "/admin/media", icon: Image },
      { label: "Videos & 3D Models", href: "/admin/videos-3d", icon: Film },
    ],
  },
  {
    group: "Operations",
    items: [
      { label: "Inquiries & Forms", href: "/admin/messages", icon: Mail },
      { label: "SEO Manager", href: "/admin/seo", icon: Globe },
      { label: "Site Settings", href: "/admin/settings", icon: Settings },
      { label: "RBAC & Audit Logs", href: "/admin/rbac", icon: ShieldCheck },
    ],
  },
];

export default function AdminLayout() {
  const { isLoading, isAuthenticated, user, signIn, signOut } = useAuth();
  const location = useLocation();
  const actor = useQuery(api.cmsBuilder.getCurrentAdminActor);
  const verifyAdmin = useMutation(api.cms.verifyAndPromoteToAdmin);

  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setIsLoggingIn(true);
    try {
      if (!isAuthenticated) {
        await signIn("anonymous");
      }
      await verifyAdmin({
        username: usernameInput.trim(),
        password: passwordInput,
      });
    } catch (err) {
      setLoginError(
        err instanceof Error ? err.message : "Invalid admin credentials",
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (isLoading || (isAuthenticated && actor === undefined)) {
    return (
      <div className="min-h-screen bg-[#101828] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#C99A2E]" />
      </div>
    );
  }

  const hasAdminAccess =
    isAuthenticated &&
    ((actor && Boolean(actor.adminRole) && actor.isActive !== false) ||
      user?.role === "admin");

  if (!hasAdminAccess) {
    return (
      <div className="min-h-screen bg-[#101828] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full"
        >
          <div className="bg-white border border-[#E4E8F0] rounded-2xl p-8 shadow-2xl">
            <div className="flex justify-center mb-6">
              <img
                src={logoImg}
                alt="Aibility"
                className="h-8 w-auto object-contain"
              />
            </div>

            <div className="text-center mb-6">
              <h1 className="text-2xl font-extrabold text-[#101828]">
                Aibility CMS Admin
              </h1>
              <p className="text-sm text-[#667085] mt-1">
                Sign in with administrator credentials to manage pages, products, highlights, and media.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label
                  htmlFor="admin-username"
                  className="text-xs font-semibold uppercase tracking-wider text-[#667085]"
                >
                  Username
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-3.5 h-4 w-4 text-[#667085]" />
                  <Input
                    id="admin-username"
                    type="text"
                    required
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    placeholder="Enter admin username"
                    className="pl-10 h-11"
                    disabled={isLoggingIn}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="admin-password"
                  className="text-xs font-semibold uppercase tracking-wider text-[#667085]"
                >
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3.5 h-4 w-4 text-[#667085]" />
                  <Input
                    id="admin-password"
                    type="password"
                    required
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••"
                    className="pl-10 h-11"
                    disabled={isLoggingIn}
                  />
                </div>
              </div>

              {loginError && (
                <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-3 text-center font-medium">
                  {loginError}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoggingIn}
                className="w-full h-11 bg-[#101828] text-white hover:bg-[#17243A]"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Open Admin Workspace"
                )}
              </Button>
            </form>

            <div className="mt-6 pt-4 border-t border-[#E4E8F0] text-center">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#667085] hover:text-[#101828]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to aibility.co.in
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  const effectiveRoleLabel =
    actor?.adminRole?.replace("_", " ").toUpperCase() || "SUPER ADMIN";

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden bg-[#101828] text-white px-4 h-16 flex items-center justify-between border-b border-white/10">
        <Link to="/" className="flex items-center gap-2">
          <span className="h-8 px-2 rounded bg-white flex items-center">
            <img src={logoImg} alt="Aibility" className="h-4 w-auto" />
          </span>
          <span className="text-xs font-semibold text-[#C99A2E]">CMS</span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="p-2 rounded-lg border border-white/15"
          aria-label="Toggle admin menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? "block" : "hidden"
        } lg:flex lg:w-64 bg-[#101828] text-slate-200 flex-col shrink-0 border-r border-white/10`}
      >
        <div className="hidden lg:flex p-5 border-b border-white/10 items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="h-8 px-2.5 rounded bg-white flex items-center">
              <img src={logoImg} alt="Aibility" className="h-4 w-auto" />
            </span>
          </Link>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#C99A2E]/20 text-[#C99A2E]">
            CMS v2
          </span>
        </div>

        <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
          {ADMIN_NAV_GROUPS.map((group) => (
            <div key={group.group} className="space-y-1">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 mb-1.5">
                {group.group}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#C99A2E] text-[#101828] font-semibold"
                        : "text-slate-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="px-2">
            <p className="text-xs font-semibold text-white truncate">
              {user?.email || user?.name || "Administrator"}
            </p>
            <p className="text-[10px] font-semibold tracking-wider text-[#C99A2E] mt-0.5">
              {effectiveRoleLabel}
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/"
              className="flex-1 py-2 px-3 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-center inline-flex items-center justify-center gap-1"
            >
              Live Site <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => signOut()}
              className="py-2 px-3 rounded-lg border border-white/15 hover:bg-white/10 text-xs inline-flex items-center gap-1"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Workspace Body */}
      <main className="flex-1 min-w-0 overflow-auto">
        <div className="p-5 sm:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
