import { projectsCopy } from "@/content/projects";
import type { Project } from "@/content/projects";

export function ProjectActions({ project }: { project: Project }) {
  return (
    <div className="project-actions">
      <a href={project.repoUrl} target="_blank" rel="noreferrer">
        {projectsCopy.sourceLabel}
        <span aria-hidden="true"> ↗</span>
      </a>
      {project.liveUrl ? (
        <a href={project.liveUrl} target="_blank" rel="noreferrer">
          {projectsCopy.liveLabel}
          <span aria-hidden="true"> ↗</span>
        </a>
      ) : null}
    </div>
  );
}
