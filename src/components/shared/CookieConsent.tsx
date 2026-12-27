import { useState } from "react";
import { Link } from "react-router";
import { X } from "lucide-react";

const STORAGE_KEY = "aibility_cookie_notice_v2";

export function CookieConsent() {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return true;
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const accept = (choice: "accepted" | "essential") => {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // Ignore storage error
    }
    setDismissed(true);
  };

  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-40 rounded-xl bg-[#101828] text-white border border-white/15 shadow-2xl p-4 sm:p-5"
      role="region"
      aria-label="Cookie notice"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 text-xs leading-relaxed text-slate-300">
          <p className="font-semibold text-white text-sm">Cookie & Storage Notice</p>
          <p>
            Aibility uses essential storage for authentication sessions and user preferences.{" "}
            <Link to="/cookies" className="underline text-[#C99A2E] hover:text-white">
              Cookie Policy
            </Link>
          </p>
        </div>
        <button
          type="button"
          onClick={() => accept("essential")}
          className="p-1 rounded text-slate-400 hover:text-white shrink-0"
          aria-label="Dismiss cookie notice"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-2 mt-3.5">
        <button
          type="button"
          onClick={() => accept("accepted")}
          className="px-3.5 py-1.5 rounded-lg bg-[#C99A2E] text-[#101828] text-xs font-semibold hover:bg-[#D8AA3F] transition-colors"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => accept("essential")}
          className="px-3.5 py-1.5 rounded-lg border border-white/20 text-slate-200 text-xs font-medium hover:bg-white/10 transition-colors"
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
