import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { subscribeEarlyAccess } from "@/lib/early-access.functions";
import { ArrowRight, Check, Loader2 } from "lucide-react";

export function EarlyAccessForm({
  feature,
  placeholder = "you@company.com",
  cta = "Get notified",
}: {
  feature?: string;
  placeholder?: string;
  cta?: string;
}) {
  const subscribe = useServerFn(subscribeEarlyAccess);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setMessage("");
    try {
      await subscribe({ data: { email, feature } });
      setState("ok");
      setEmail("");
    } catch (err) {
      setState("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (state === "ok") {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-4 py-2 text-[13px] text-emerald-300">
        <Check className="size-4" /> You're on the list — we'll email you.
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-md">
      <div className="flex items-stretch gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1 focus-within:border-primary/40 transition-colors">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-4 text-[14px] text-foreground placeholder:text-muted focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-[13px] font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
        >
          {state === "loading" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              {cta} <ArrowRight className="size-3.5" />
            </>
          )}
        </button>
      </div>
      {state === "error" && (
        <p className="mt-2 text-[12px] text-red-400">{message}</p>
      )}
    </form>
  );
}
