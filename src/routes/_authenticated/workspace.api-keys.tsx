import { createFileRoute } from "@tanstack/react-router";
import { Webhook } from "lucide-react";
import { PageHeader, ComingSoon } from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/api-keys")({
  component: ApiKeysPage,
});

function ApiKeysPage() {
  return (
    <div>
      <PageHeader
        title="API keys"
        description="Server-side keys for the REST and ingest APIs. Separate from project tracking keys."
        actions={
          <button
            disabled
            className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.03] border border-white/10 px-3 py-1.5 text-[13px] text-muted cursor-not-allowed"
          >
            <Webhook className="size-3.5" /> New key
          </button>
        }
      />
      <ComingSoon
        title="Programmatic API access"
        description="Mint long-lived bearer tokens scoped to read events, manage projects, or stream replays from your backend."
        bullets={[
          "Read & write scopes per key",
          "IP allow-listing per key",
          "Automatic rotation reminders",
          "Audit trail of every API call",
        ]}
      />
    </div>
  );
}
