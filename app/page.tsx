import SpeedPulseApp from "@/components/SpeedPulseApp";
import { webPageSchema } from "@/lib/seo";

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema("/")) }} />
      <SpeedPulseApp />
    </>
  );
}
