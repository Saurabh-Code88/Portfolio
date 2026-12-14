import type { Metadata } from "next";
import Link from "next/link";
import { ToolkitSection } from "@/components/toolkit-section";
import { ProjectsSection } from "@/components/projects-section";
import { ResearchSection } from "@/components/research-section";
import { ExperienceSection } from "@/components/experience-section";
import { ContactSection } from "@/components/contact-section";
import { expeditionCopy } from "@/content/expedition";

export const metadata: Metadata = { title: expeditionCopy.readingTitle };

export default function ReadingPage() {
  return (
    <main id="main-content" className="inner-page" tabIndex={-1}>
      <h1>{expeditionCopy.readingTitle}</h1>
      <Link className="back-link" href="/">{expeditionCopy.returnToJourney}</Link>
      <ToolkitSection />
      <ProjectsSection />
      <ResearchSection />
      <ExperienceSection />
      <ContactSection />
    </main>
  );
}
