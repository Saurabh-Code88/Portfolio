/* eslint-disable @next/next/no-img-element -- Supplied authentic local organization and credential assets. */
import { certifications, education, experience, experienceCopy } from "@/content/experience";
import { siteCopy } from "@/content/site";
import { expeditionCopy } from "@/content/expedition";

export function ExperienceSection() {
  return (
    <section className="content-section" id="experience" aria-labelledby="experience-heading">
      <div className="section-heading">
        <div>
          <p className="section-kicker">{siteCopy.experienceEyebrow}</p>
          <h2 id="experience-heading"><span className="portfolio-original">{siteCopy.experienceHeading}</span><span className="chapter-only">{expeditionCopy.experience}</span></h2>
        </div>
      </div>

      <div className="experience-layout">
        <div className="experience-column">
          {experience.map((role) => (
            <article className="experience-entry" key={`${role.organization}-${role.role}`}>
              <img className="organization-logo" src={role.logo} width={48} height={48} alt="" />
              <p className="experience-date">
                {role.startDate} – {role.endDate}
              </p>
              <h3>{role.role}</h3>
              <p className="experience-company">{role.organization}</p>
              {role.employment && <p className="experience-meta">{role.employment} / {role.location}</p>}
              {role.skills && <p className="experience-skills">{role.skills.join(" / ")}</p>}
              <ul>
                {role.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className="education-column">
          <section aria-labelledby="education-heading">
            <h3 id="education-heading">{siteCopy.educationHeading}</h3>
            {education.map((record) => (
              <article className="compact-entry" key={record.institution}>
                <img className="organization-logo" src={record.logo} width={48} height={48} alt="" />
                <h4>{record.qualification}</h4>
                <p>{record.institution}, {record.location}</p>
                <p className="experience-date">
                  {record.startYear} – {record.endYear}
                </p>
              </article>
            ))}
          </section>
          <section aria-labelledby="certifications-heading">
            <h3 id="certifications-heading">{siteCopy.certificationsHeading}</h3>
            {certifications.map((certification) => (
              <article className="compact-entry" key={certification.name}>
                <img className="organization-logo" src={certification.logo} width={48} height={48} alt="" />
                <h4>{certification.name}</h4>
                <p>{certification.issuer}, {certification.year}</p>
                <a className="certificate-link" href={certification.certificateUrl} target="_blank" rel="noopener noreferrer" aria-label={`${experienceCopy.certificateLabel}: ${certification.name}`}>{experienceCopy.certificateLabel} <span aria-hidden="true">&#8599;</span></a>
              </article>
            ))}
          </section>
        </div>
      </div>
    </section>
  );
}
