import { useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Layers, Cpu, GraduationCap, Users } from "lucide-react";

interface HeroVisualProps {
  mediaUrl?: string;
  mediaAlt?: string;
}

const FOCUS_NODES = [
  {
    id: "products",
    label: "In-House AI Products",
    caption: "Ascend · GuruShakti · ClinicDoot · TapBill · AI Calling Agent · Automations",
    href: "/products",
    icon: Cpu,
  },
  {
    id: "programs",
    label: "Practical AI Programs",
    caption: "35–45 Day AI Cohort · Hackathon Cohort · Cybersecurity · ORBIT Aerospace",
    href: "/programs",
    icon: Layers,
  },
  {
    id: "colleges",
    label: "For Colleges & Youth Connect",
    caption: "Campus AI Sessions · Youth Connect · CodeBharat · Student Hackathons",
    href: "/for-colleges",
    icon: GraduationCap,
  },
  {
    id: "community",
    label: "Builder Community & Highlights",
    caption: "Vijayapura Meetups · @aibility.ai · Monthly Achievements Journal",
    href: "/highlights",
    icon: Users,
  },
];

export function HeroArchitectureVisual({ mediaUrl, mediaAlt }: HeroVisualProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (mediaUrl) {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-[#17243A] shadow-2xl">
        <img
          src={mediaUrl}
          alt={mediaAlt || "Aibility training and product ecosystem"}
          className="w-full h-[360px] sm:h-[430px] object-cover"
        />
        <div className="p-4 sm:p-5 bg-[#0F1624]/90 backdrop-blur-sm border-t border-white/10 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C99A2E]">
              Believe · Build · Belong
            </p>
            <p className="text-sm text-white font-medium mt-0.5">
              Practical AI education & in-house product engineering
            </p>
          </div>
          <Link
            to="/highlights"
            className="text-xs font-semibold text-[#C99A2E] hover:text-white inline-flex items-center gap-1 shrink-0"
          >
            Highlights <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const activeNode = FOCUS_NODES[activeIndex];

  return (
    <div className="relative rounded-2xl border border-white/15 bg-[#151F32] p-5 sm:p-7 shadow-2xl overflow-hidden">
      {/* Subtle geometric backdrop lines */}
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none opacity-20"
        viewBox="0 0 400 400"
        fill="none"
      >
        <circle cx="320" cy="70" r="140" stroke="#C99A2E" strokeWidth="0.75" strokeDasharray="4 6" />
        <circle cx="320" cy="70" r="90" stroke="#3B6BFF" strokeWidth="0.75" />
        <line x1="0" y1="310" x2="400" y2="310" stroke="white" strokeOpacity="0.15" />
      </svg>

      <div className="relative z-10 space-y-5">
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C99A2E]">
              Aibility Ecosystem Map
            </span>
            <p className="text-xs text-slate-400 mt-0.5">
              Explore what we build, teach, and champion across campuses
            </p>
          </div>
          <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/10 text-slate-200">
            Vijayapura · Pune
          </span>
        </div>

        <div className="space-y-2.5">
          {FOCUS_NODES.map((node, idx) => {
            const Icon = node.icon;
            const isSelected = idx === activeIndex;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3.5 ${
                  isSelected
                    ? "bg-white/10 border-[#C99A2E]/70 shadow-sm"
                    : "bg-white/[0.03] border-white/10 hover:bg-white/[0.06]"
                }`}
              >
                <div
                  className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected
                      ? "bg-[#C99A2E] text-[#101828]"
                      : "bg-white/10 text-slate-300"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {node.label}
                    </span>
                    <ArrowUpRight
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isSelected ? "text-[#C99A2E]" : "text-slate-500"
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {node.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 flex items-center justify-between border-t border-white/10 text-xs">
          <span className="text-slate-400">
            Note: Official product screenshots can be uploaded via Admin Media Library.
          </span>
          <Link
            to={activeNode.href}
            className="text-[#C99A2E] hover:text-white font-semibold inline-flex items-center gap-1 shrink-0 ml-3"
          >
            Open <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
