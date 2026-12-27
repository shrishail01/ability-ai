import { Link } from "react-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  DEFAULT_COLLEGE_PROGRAMS,
  DEFAULT_COMMUNITY_ITEMS,
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_HOMEPAGE_SECTIONS,
  DEFAULT_LEADERSHIP,
  DEFAULT_NAVIGATION_ITEMS,
  DEFAULT_PRODUCTS,
  DEFAULT_PROGRAMS,
  DEFAULT_SYSTEM_PAGES,
} from "../../lib/defaultCmsData";
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  Film,
  GraduationCap,
  Image,
  Layers,
  Mail,
  Sparkles,
  Users,
  Database,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCmsRuntime } from "../../components/shared/DesignSystemProvider";

export default function AdminDashboard() {
  const summary = useQuery(api.cmsDomain.getFullCmsDashboardSummary);
  const { siteSettings, footer } = useCmsRuntime();
  const [initializing, setInitializing] = useState(false);

  const upsertPage = useMutation(api.cmsBuilder.upsertPage);
  const upsertSection = useMutation(api.cmsBuilder.upsertSection);
  const upsertNav = useMutation(api.cmsBuilder.upsertNavigationItem);
  const upsertFooter = useMutation(api.cmsBuilder.upsertFooterConfig);
  const upsertProduct = useMutation(api.cmsDomain.upsertProduct);
  const upsertProgram = useMutation(api.cmsDomain.upsertProgram);
  const upsertCollege = useMutation(api.cmsDomain.upsertCollegeProgram);
  const upsertCommunity = useMutation(api.cmsDomain.upsertCommunityItem);
  const upsertLeader = useMutation(api.cmsDomain.upsertLeadershipProfile);

  const handleInitializeDatabase = async () => {
    setInitializing(true);
    try {
      for (const p of DEFAULT_SYSTEM_PAGES) {
        await upsertPage(p);
      }
      for (const s of DEFAULT_HOMEPAGE_SECTIONS) {
        await upsertSection(s);
      }
      for (const n of DEFAULT_NAVIGATION_ITEMS) {
        await upsertNav(n);
      }
      await upsertFooter(DEFAULT_FOOTER_CONFIG);

      if ((summary?.products ?? 0) === 0) {
        for (const prod of DEFAULT_PRODUCTS) {
          await upsertProduct(prod);
        }
      }
      if ((summary?.programs ?? 0) === 0) {
        for (const prog of DEFAULT_PROGRAMS) {
          await upsertProgram(prog);
        }
      }
      if ((summary?.colleges ?? 0) === 0) {
        for (const col of DEFAULT_COLLEGE_PROGRAMS) {
          await upsertCollege(col);
        }
      }
      if ((summary?.community ?? 0) === 0) {
        for (const comm of DEFAULT_COMMUNITY_ITEMS) {
          await upsertCommunity(comm);
        }
      }
      for (const leader of DEFAULT_LEADERSHIP) {
        await upsertLeader(leader);
      }

      toast.success("Aibility CMS v2 defaults initialized into Convex database.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to initialize database.");
    } finally {
      setInitializing(false);
    }
  };

  const metrics = [
    { label: "Pages", value: summary?.pages ?? 0, href: "/admin/builder", icon: Layers },
    { label: "Products", value: summary?.products ?? 0, href: "/admin/products", icon: Cpu },
    { label: "Programs", value: summary?.programs ?? 0, href: "/admin/programs", icon: GraduationCap },
    { label: "Colleges", value: summary?.colleges ?? 0, href: "/admin/colleges", icon: Users },
    { label: "Highlights", value: summary?.highlights ?? 0, href: "/admin/highlights", icon: Sparkles },
    { label: "Media Assets", value: summary?.mediaAssets ?? 0, href: "/admin/media", icon: Image },
    { label: "Videos & 3D", value: (summary?.videos ?? 0) + (summary?.models3d ?? 0), href: "/admin/videos-3d", icon: Film },
    { label: "Inquiries", value: summary?.inquiries ?? 0, href: "/admin/messages", icon: Mail },
  ];

  // Missing verified data checklist (never fabricated!)
  const checklist = [
    {
      label: "WhatsApp Community Invite URL / Official Number",
      done: Boolean(footer.whatsappUrl?.startsWith("http") || siteSettings.contact_phone),
      href: "/admin/navigation",
    },
    {
      label: "Udyam / MSME Registration Number",
      done: Boolean(footer.registrationNumber || siteSettings.udyam_number),
      href: "/admin/navigation",
    },
    {
      label: "First Monthly Achievement in Aibility Highlights",
      done: (summary?.highlights ?? 0) > 0,
      href: "/admin/highlights",
    },
    {
      label: "Real Product Screenshots & Verified Demo URLs",
      done: (summary?.mediaAssets ?? 0) > 0,
      href: "/admin/media",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101828]">
            Aibility Control Center
          </h1>
          <p className="text-sm text-[#667085] mt-1">
            Manage every page, section, style preset, product, program, highlight, video, and 3D model dynamically.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleInitializeDatabase}
            disabled={initializing}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white text-xs sm:text-sm font-semibold text-[#101828] hover:bg-[#F8FAFC]"
          >
            {initializing ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#C99A2E]" />
            ) : (
              <Database className="h-4 w-4 text-[#C99A2E]" />
            )}
            <span>Sync Default Schema Content to DB</span>
          </button>

          <Link
            to="/admin/builder"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#101828] text-white text-xs sm:text-sm font-semibold hover:bg-[#17243A]"
          >
            <Layers className="h-4 w-4 text-[#C99A2E]" />
            <span>Open Live Page Builder</span>
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <Link
              key={m.label}
              to={m.href}
              className="bg-white rounded-xl border border-[#E4E8F0] p-5 hover:border-[#C99A2E] transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <Icon className="h-5 w-5 text-[#C99A2E]" />
                <span className="text-xs font-medium text-[#667085]">Manage →</span>
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-[#101828]">
                {m.value}
              </p>
              <p className="text-xs uppercase tracking-wider text-[#667085] mt-1">
                {m.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Admin Verification & Setup Checklist */}
      <div className="bg-white rounded-2xl border border-[#E4E8F0] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#101828]">
            Verified Company Assets & Launch Checklist
          </h2>
          <p className="text-sm text-[#667085] mt-1">
            Aibility never invents missing details. Complete these items directly in Admin once official assets are ready.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {checklist.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="p-4 rounded-xl border border-[#E4E8F0] bg-[#F8FAFC] hover:border-[#C99A2E] flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                {item.done ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
                )}
                <span className="text-sm font-medium text-[#101828]">
                  {item.label}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#C99A2E] shrink-0">
                {item.done ? "Ready" : "Configure →"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
