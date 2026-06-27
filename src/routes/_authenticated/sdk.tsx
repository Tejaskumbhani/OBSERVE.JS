import { createFileRoute, redirect } from "@tanstack/react-router";

// SDK installation lives under /workspace/sdk — keep one canonical implementation.
export const Route = createFileRoute("/_authenticated/sdk")({
  ssr: false,
  beforeLoad: () => {
    throw redirect({ to: "/workspace/sdk" });
  },
});
