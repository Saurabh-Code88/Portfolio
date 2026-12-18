import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchitectureDiagram } from "@/components/architecture-diagram";
import { ProjectActions } from "@/components/project-actions";
import { projects, projectsCopy } from "@/content/projects";
import { siteCopy } from "@/content/site";
import { TechnologyStack } from "@/components/technology-stack";

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  return project
    ? { title: `${project.showcase.name} | Saurabh Pramanik` }
    : {};
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) notFound();

  const architectureDescription = project.architecture.split(/\s+Diagram:/i)[0];

  return (
    <main id="main-content" className="inner-page project-detail" tabIndex={-1}>
      <header className="project-detail__header">
        <Link className="back-link" href="/projects">
          ← {siteCopy.allProjectsLabel}
        </Link>
        <p className="section-kicker">{siteCopy.projectDetailLabel}</p>
        <h1>{project.showcase.name}</h1>
        <p className="project-detail__intro">{project.showcase.summary}</p>
      </header>

      <section
        className="detail-section"
        aria-labelledby="architecture-heading"
      >
        <h2 id="architecture-heading">{siteCopy.architectureHeading}</h2>
        <ArchitectureDiagram project={project} />
        <p className="architecture-description">{architectureDescription}</p>
      </section>

      <section className="detail-section" aria-labelledby="problem-heading">
        <h2 id="problem-heading">{siteCopy.problemHeading}</h2>
        <p>{project.problem}</p>
      </section>

      <section className="detail-section" aria-labelledby="result-heading">
        <h2 id="result-heading">{siteCopy.resultHeading}</h2>
        {project.highlights.length > 0 && (
          <>
            <h3>{projectsCopy.highlightsHeading}</h3>
            <ul className="result-list">
              {project.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </>
        )}
        {project.metric && (
          <p className="project-metric">
            <span>{project.metric.label}: </span>
            {project.metric.value}
          </p>
        )}
        {project.highlights.length === 0 && !project.metric && (
          <p>{projectsCopy.noResultNote}</p>
        )}
      </section>

      <section
        className="detail-section"
        aria-labelledby="contribution-heading"
      >
        <h2 id="contribution-heading">{projectsCopy.contributionHeading}</h2>
        <p>{project.showcase.contribution}</p>
        <h3>{projectsCopy.evidenceHeading}</h3>
        <p>{project.showcase.evidence}</p>
        <a href={project.showcase.evidenceUrl} target="_blank" rel="noreferrer">
          {projectsCopy.evidenceLink} ↗
        </a>
      </section>

      {project.showcase.screenshot && (
        <section className="detail-section" aria-labelledby="workspace-heading">
          <h2 id="workspace-heading">{projectsCopy.screenshotHeading}</h2>
          <figure className="project-screenshot">
            <a
              href={project.showcase.screenshot.src}
              target="_blank"
              rel="noreferrer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- Existing repository capture, lazy-loaded only on the case study. */}
              <img
                src={project.showcase.screenshot.src}
                alt={project.showcase.screenshot.alt}
                loading="lazy"
              />
            </a>
            <figcaption>{project.showcase.screenshot.caption}</figcaption>
          </figure>
        </section>
      )}

      <section className="detail-section" aria-labelledby="stack-heading">
        <h2 id="stack-heading">{siteCopy.stackHeading}</h2>
        <TechnologyStack tools={project.stack} className="showcase-stack" />
      </section>

      <ProjectActions project={project} />
      {project.liveUrl && project.showcase.liveNote && (
        <p>{project.showcase.liveNote}</p>
      )}
    </main>
  );
}
