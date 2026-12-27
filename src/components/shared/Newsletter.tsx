import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Check, Loader2, ArrowRight } from "lucide-react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saveContactMessage = useMutation(api.cms.saveContactMessage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await saveContactMessage({
        name: "Highlights Subscriber",
        email: email.trim(),
        service: "Updates Subscription",
        formKey: "newsletter",
        message: "Subscribed for Aibility Highlights & cohort announcements.",
      });
      setSubscribed(true);
      setEmail("");
    } catch {
      setError("Could not subscribe right now. Please try via Contact.");
    } finally {
      setLoading(false);
    }
  };

  if (subscribed) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-sm text-emerald-700 dark:text-emerald-300">
        <Check className="h-4 w-4" />
        <span>Thank you. You're subscribed for Aibility updates.</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 max-w-md w-full">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email for cohort & product updates"
        aria-label="Email address"
        className="flex-1 h-11 px-3.5 rounded-lg border border-[#CBD5E1] bg-white text-[#101828] text-sm focus:outline-none focus:border-[#C99A2E]"
      />
      <button
        type="submit"
        disabled={loading}
        className="h-11 px-5 rounded-lg bg-[#101828] text-white text-sm font-semibold hover:bg-[#17243A] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Subscribe <ArrowRight className="h-4 w-4" /></>}
      </button>
      {error && <p className="text-xs text-red-500 mt-1 sm:col-span-2">{error}</p>}
    </form>
  );
}
