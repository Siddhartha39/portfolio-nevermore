import { FestPortalPage } from "@/components/FestPortalPage";
import { COMPETITIONS } from "@/data/fest";

export default function CompetitionsPage() {
  return (
    <FestPortalPage
      eyebrow="ARENAS • IGNITIA'27"
      title="COMPETITIONS"
      subtitle="High-stakes engineering, robotics, cybersecurity, and algorithmic showdowns."
      items={COMPETITIONS}
    />
  );
}
