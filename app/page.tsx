import { MainHero } from "./components/MainHero";
import { SelectedWorks } from "./components/SelectedWorks";
import { HeroProjectsReveal } from "./components/HeroProjectsReveal";
import { AboutServicesTransition } from "./components/AboutServicesTransition";
import { TechStack } from "./components/TechStack";
import { GrigolettiFaq, GrigolettiPostProjects } from "./components/GrigolettiPostProjects";
import { AboutMeCta } from "./components/AboutMeCta";
import { GlobeCta } from "./components/GlobeCta";
import { MarqueeBrand } from "./components/MarqueeBrand";

export default function HomePage() {
  return (
    <div>
      <HeroProjectsReveal hero={<MainHero />} projects={<SelectedWorks />} />
      <AboutServicesTransition about={<AboutMeCta />} services={<TechStack />} />
      <GrigolettiPostProjects />
      <GlobeCta />
      <MarqueeBrand />
      <GrigolettiFaq />
    </div>
  );
}
