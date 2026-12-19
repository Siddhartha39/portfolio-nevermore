import { FestPortalPage } from "@/components/FestPortalPage";
import { HACKATHONS } from "@/data/fest";

export default function HackathonsPage() {
  return (
    <FestPortalPage
      eyebrow="SPRINT • IGNITIA'27"
      title="HACKATHONS"
      subtitle="Build through the night. Pick a problem statement, form your squad, and ship something real."
      items={HACKATHONS}
    />
  );
}
