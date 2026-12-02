import { Hero } from "../components/landing/Hero";
import { FlywheelCard, ProjectsPaid, TopProjects } from "../components/landing/Projects";
import { Toolkit } from "../components/landing/Toolkit";
import { DeveloperApi, Integrations, McpSection } from "../components/landing/Connect";
import { Journey } from "../components/landing/Journey";
import { TokenomicsSection } from "../components/TokenomicsSection";
import { Faq } from "../components/Faq";

export default function Home() {
  return (
    <>
      <Hero />
      <TopProjects />
      <ProjectsPaid />
      <FlywheelCard />
      <Toolkit />
      <Integrations />
      <McpSection />
      <DeveloperApi />
      <Journey />
      <TokenomicsSection />
      <Faq />
    </>
  );
}
