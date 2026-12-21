/* eslint-disable @next/next/no-img-element -- Local decorative social brand SVGs. */
import { homeCommand as copy } from "@/content/home-command";
import { profile, profileContactLinks, profileResume } from "@/content/profile";
import { EmailAction } from "@/components/email-action";
import { projects } from "@/content/projects";
import { research } from "@/content/research";
import { chapters } from "@/content/expedition";
import { TechnologyStack } from "@/components/technology-stack";

export function PersonnelProfile({ headingId }: { headingId: string }) {
  const resume = profileContactLinks.find(({ download }) => download);
  return <div className="command-wing command-personnel">
    <div className="command-glass command-identity"><p className="command-label">{copy.personnel}</p>
    <h1 id={headingId} tabIndex={-1}>{copy.name}</h1>
    <p className="command-role">{copy.role}</p>
    <p className="command-intro">{copy.introduction}</p>
    </div><div className="command-glass command-contact"><p className="command-education">{copy.education}</p>
    <p className="command-availability"><span aria-hidden="true" />{copy.availability}</p>
    <div className="command-actions"><a href="#projects">{copy.explore} <span aria-hidden="true">&#8599;</span></a>{resume && <a href={resume.href} download={profileResume.filename}>{copy.resume}</a>}</div>
    <div className="command-socials">{[
      { label: "GitHub", href: profile.links.github, icon: "github" },
      { label: "LinkedIn", href: profile.links.linkedin, icon: "linkedin" },
      { label: "Email", href: profile.links.email, icon: "gmail" },
    ].map(({ label, href, icon }) => { const contents = <><img className={`command-social-icon command-social-icon--${icon}`} src={`/icons/technology/${icon}.svg`} width={22} height={22} alt="" aria-hidden="true" />{label}</>; return label === "Email" ? <EmailAction key={icon}>{contents}</EmailAction> : <a key={icon} href={href}>{contents}</a>; })}</div></div>
  </div>;
}
export function EngineeringProfile() {
  return <aside className="command-wing command-engineering" aria-label={copy.engineering}>
    <div className="command-glass command-skills"><h2 className="command-label">{copy.engineering}</h2>
    <ul className="command-capabilities">{copy.capabilities.map(item => <li key={item}>{item}</li>)}</ul>
    <TechnologyStack tools={copy.tools} />
    </div><div className="command-glass command-projects"><h3 className="command-label">{copy.projects}</h3>
    {projects.slice(0, 2).map(project => <a className="command-highlight" key={project.slug} href={project.repoUrl}><strong>{project.slug === "support-resolution-agent" ? copy.northstar : project.title}</strong><span>{project.oneLiner}</span></a>)}
    </div><div className="command-glass command-research"><a className="command-highlight" href="#research"><strong>{copy.research}</strong><span>{research[0].summary} &middot; {research[0].venue}, {research[0].year}</span></a></div>
  </aside>;
}
export function ExpeditionMap() {
  return <nav className="command-map" aria-label={copy.map}><span className="command-label">{copy.map}</span><ol>{chapters.map((chapter, index) => <li key={chapter.id}><a href={`#${chapter.id}`} aria-current={chapter.id === "hero" ? "location" : undefined}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{chapter.label}</a></li>)}</ol></nav>;
}
export function HomeCommand() {
  return <>
    <PersonnelProfile headingId="chapter-introduction-heading" />
    <div className="command-instruments" aria-hidden="true"><svg viewBox="0 0 500 500" fill="none"><circle cx="250" cy="250" r="218" strokeDasharray="2 18" /><circle cx="250" cy="250" r="196" strokeDasharray="90 220" /><path d="M250 18v26M250 456v26M18 250h26M456 250h26" /></svg><span>{copy.station}</span></div>
    <EngineeringProfile />
    <ExpeditionMap />
  </>;
}
