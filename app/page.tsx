import { Activities } from "@/components/island/Activities";
import { AgendaSection } from "@/components/island/AgendaSection";
import { Closing } from "@/components/island/Closing";
import { Hero } from "@/components/island/Hero";
import { IslandProvider } from "@/components/island/IslandProvider";
import { Jobs } from "@/components/island/Jobs";
import { News } from "@/components/island/News";
import { Places } from "@/components/island/Places";
import { Sea } from "@/components/island/Sea";
import { Services } from "@/components/island/Services";
import { SiteHeader } from "@/components/island/SiteHeader";
import { Assistant } from "@/components/island/Assistant";
import { DashboardSection } from "@/components/island/DashboardSection";
import { WindBeaches } from "@/components/island/WindBeaches";

/* Portada · sistema "app moderna clara" (ver app/globals.css). */
export default function Home() {
  return (
    <IslandProvider>
      <SiteHeader />
      <main>
        <Hero />
        <Sea scene="orilla">
          <DashboardSection />
          <News />
        </Sea>
        <Sea scene="bajo">
          <WindBeaches />
        </Sea>
        <Sea scene="costa">
          <Activities />
        </Sea>
        <AgendaSection />
        <Sea scene="mesa">
          <Places />
        </Sea>
        <Sea scene="puerto">
          <Services />
          <Jobs />
        </Sea>
      </main>
      <Closing />
      <Assistant />
    </IslandProvider>
  );
}
