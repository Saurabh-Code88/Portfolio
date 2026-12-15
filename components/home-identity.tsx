import { homeIdentity, profile, profileContactLinks } from "@/content/profile";

export function HomeIdentity({ headingId }: { headingId: string }) {
  const resume = profileContactLinks.find(({ download }) => download);
  return (
    <>
      <p className="home-availability">{homeIdentity.availability}</p>
      <h1 id={headingId} tabIndex={-1}>{profile.name}.</h1>
      <p className="home-role">{homeIdentity.role}</p>
      <p className="home-description">{homeIdentity.introduction}</p>
      <p className="home-education">{homeIdentity.education}</p>
      <div className="home-actions">
        <a className="home-primary" href="#projects">{homeIdentity.explore}<span aria-hidden="true"> ?</span></a>
        {resume && <a href={resume.href} download>{homeIdentity.resume}</a>}
      </div>
      <div className="home-socials">
        {profileContactLinks.filter(({ label }) => ["GitHub", "LinkedIn", "Email"].includes(label))
          .sort((a, b) => ["GitHub", "LinkedIn", "Email"].indexOf(a.label) - ["GitHub", "LinkedIn", "Email"].indexOf(b.label))
          .map(({ label, href }) => <a key={label} href={href}>{label}</a>)}
      </div>
    </>
  );
}
