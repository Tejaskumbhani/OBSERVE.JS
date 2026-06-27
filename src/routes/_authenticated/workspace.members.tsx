import { createFileRoute } from "@tanstack/react-router";
import { TeamSection } from "@/components/team-section";
import { PageHeader } from "@/components/workspace/shell";

export const Route = createFileRoute("/_authenticated/workspace/members")({
  component: MembersPage,
});

function MembersPage() {
  return (
    <div>
      <PageHeader
        title="Members"
        description="Invite teammates and manage roles within this workspace."
      />
      <div className="rounded-xl border border-white/8 bg-white/[0.018] p-1">
        <div className="p-4">
          <TeamSection />
        </div>
      </div>
    </div>
  );
}
