import { FestPortalPage } from "@/components/FestPortalPage";
import { WORKSHOPS } from "@/data/fest";

export default function WorkshopsPage() {
  return (
    <FestPortalPage
      eyebrow="LABS • IGNITIA'27"
      title="WORKSHOPS"
      subtitle="Hands-on technical labs led by industry engineers, researchers, and creative technologists."
      items={WORKSHOPS}
    />
  );
}
