"use client";

import { useState } from "react";
import Link from "next/link";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ProjectActions } from "@/components/project-actions";
import { TechIcon, TechnologyStack } from "@/components/technology-stack";
import { projects, projectsCopy as copy } from "@/content/projects";
import { siteCopy } from "@/content/site";

/** Selection is local UI state; the existing chapter owns all travel and reveal. */
export function ProjectShowcase() {
  const [selected, setSelected] = useState(projects[0].slug);
  const project = projects.find(({ slug }) => slug === selected) ?? projects[0];

  return (
    <div className="project-showcase editorial-project chapter-only">
      <div
        className="showcase-selector"
        role="group"
        aria-label={copy.selectorLabel}
      >
        {projects.map((item) => (
          <button
            type="button"
            key={item.slug}
            className="cosmic-glass"
            aria-pressed={selected === item.slug}
            aria-controls="selected-project"
            onClick={() => setSelected(item.slug)}
          >
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <TechIcon name={item.stack[0]} />
            {item.showcase.name}
          </button>
        ))}
      </div>
      <article id="selected-project" aria-labelledby="selected-project-title">
        <div className="showcase-column showcase-column--overview">
          <header className="showcase-intro command-glass command-identity cosmic-glass">
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <h3 id="selected-project-title" aria-live="polite">
              {project.showcase.name}
            </h3>
            <p>{project.showcase.summary}</p>
            <div className="showcase-actions">
              <Link href={`/projects/${project.slug}`}>
                {copy.caseStudyLabel} <span aria-hidden="true">↗</span>
              </Link>
              <ProjectActions project={project} />
            </div>
            {project.liveUrl && project.showcase.liveNote && (
              <p className="showcase-access">{project.showcase.liveNote}</p>
            )}
          </header>
          <section
            className="command-glass command-contact cosmic-glass"
            aria-labelledby="showcase-problem-heading"
          >
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <h4 id="showcase-problem-heading">{siteCopy.problemHeading}</h4>
            <p>{project.problem}</p>
          </section>
          <section
            className="showcase-evidence command-glass command-contact cosmic-glass"
            aria-labelledby="showcase-evidence-heading"
          >
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <h4 id="showcase-evidence-heading">{copy.evidenceHeading}</h4>
            <p>{project.showcase.evidence}</p>
          </section>
        </div>
        <div className="showcase-column showcase-column--systems">
          <section
            className="showcase-architecture command-glass command-research cosmic-glass"
            aria-labelledby="showcase-architecture-heading"
          >
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <h4 id="showcase-architecture-heading">
              {siteCopy.architectureHeading}
            </h4>
            <ArchitectureDiagram project={project} compact />
          </section>
          <section
            className="command-glass command-projects cosmic-glass"
            aria-labelledby="showcase-contribution-heading"
          >
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <h4 id="showcase-contribution-heading">
              {copy.contributionHeading}
            </h4>
            <p>{project.showcase.contribution}</p>
          </section>
          <section
            className="showcase-technologies command-glass command-research cosmic-glass"
            aria-labelledby="showcase-stack-heading"
          >
            <span className="cosmic-glass-reflection" aria-hidden="true" />
            <h4 id="showcase-stack-heading">{siteCopy.stackHeading}</h4>
            <TechnologyStack tools={project.stack} className="showcase-stack" />
          </section>
        </div>
      </article>
    </div>
  );
}
