import { FestPortalPage } from "@/components/FestPortalPage";
import { EVENTS } from "@/data/fest";

export default function EventsPage() {
  return (
    <FestPortalPage
      eyebrow="PORTALS • IGNITIA'27"
      title="EVENTS"
      subtitle="Keynotes, pro-nights, and showcases across three electric days inside the Astral Forge."
      items={EVENTS}
    />
  );
}
