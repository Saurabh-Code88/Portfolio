import { TechIcon, TechnologyStack } from "@/components/technology-stack";
import { research, researchCopy } from "@/content/research";
import { siteCopy } from "@/content/site";
import { expeditionCopy } from "@/content/expedition";
import Link from "next/link";

export function ResearchSection() {
  return (
    <section
      className="content-section"
      id="research"
      aria-labelledby="research-heading"
    >
      <div className="section-heading">
        <div>
          <p className="section-kicker">{researchCopy.eyebrow}</p>
          <h2 id="research-heading">{siteCopy.researchHeading}</h2>
        </div>
      </div>
      <div className="research-editorial chapter-only">
        {research.map((paper) => (
          <article key={paper.title} aria-labelledby="research-editorial-title">
            <header>
              <h3 id="research-editorial-title">{paper.title}</h3>
              <p className="research-editorial__status">
                {siteCopy.acceptedAtPrefix} {paper.venue}, {paper.year}
              </p>
            </header>
            <section aria-labelledby="research-objective-heading">
              <h4 id="research-objective-heading">
                {researchCopy.objectiveLabel}
              </h4>
              <p>{paper.objective}</p>
            </section>
            <section aria-labelledby="research-method-heading">
              <h4 id="research-method-heading">
                {researchCopy.methodologyLabel}
              </h4>
              <figure
                className="research-comparison"
                aria-label={researchCopy.comparisonLabel}
              >
                <ul>
                  {paper.comparison.map((model) => (
                    <li key={model.name}>
                      {model.technology && <TechIcon name={model.technology} />}
                      <strong>{model.name}</strong>
                      <span>{model.role}</span>
                    </li>
                  ))}
                </ul>
                <figcaption className="research-comparison__description">
                  {paper.methodology}
                </figcaption>
              </figure>
            </section>
            {paper.contribution && (
              <section>
                <h4>{researchCopy.contributionLabel}</h4>
                <p>{paper.contribution}</p>
              </section>
            )}
            <section aria-labelledby="research-finding-heading">
              <h4 id="research-finding-heading">{researchCopy.findingLabel}</h4>
              <p>{paper.conciseFinding}</p>
            </section>
            <Link className="journey-reading-link" href="/reading#research">
              {researchCopy.detailsLabel} <span aria-hidden="true">↗</span>
            </Link>
          </article>
        ))}
      </div>
      {research.map((paper) => (
        <article className="research-panel" key={paper.title}>
          <div className="research-panel__header">
            <div>
              <h3>{paper.title}</h3>
              <span className="chapter-only research-objective">
                {expeditionCopy.objective}
              </span>
              <p>{paper.summary}</p>
            </div>
            <p className="research-venue">
              {siteCopy.acceptedAtPrefix} {paper.venue}, {paper.year}
            </p>
          </div>
          <div className="research-panel__details">
            <div className="research-methodology">
              <h4>{researchCopy.objectiveLabel}</h4>
              <p>{paper.objective}</p>
              <h4>{researchCopy.methodologyLabel}</h4>
              <p>{paper.methodology}</p>
              {paper.contribution && (
                <>
                  <h4>{researchCopy.contributionLabel}</h4>
                  <p>{paper.contribution}</p>
                </>
              )}
            </div>
            <div>
              <h4>
                <span className="portfolio-original">
                  {researchCopy.findingLabel}
                </span>
                <span className="chapter-only">{expeditionCopy.outcome}</span>
              </h4>
              <p>{paper.finding}</p>
            </div>
            <div>
              <h4>{researchCopy.technologyLabel}</h4>
              <div className="chapter-only">
                <TechnologyStack tools={paper.stack} />
              </div>
              <ul className="tag-list portfolio-original">
                {paper.stack.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>{researchCopy.coAuthorsLabel}</h4>
              <p>{paper.coAuthors.join(", ")}</p>
            </div>
            <div>
              <h4>{researchCopy.advisorLabel}</h4>
              <p>
                {paper.advisor}, {paper.institution}
              </p>
            </div>
          </div>
        </article>
      ))}
      <Link
        className="chapter-only journey-reading-link"
        href="/reading#research"
      >
        {expeditionCopy.readChapter}
      </Link>
    </section>
  );
}
