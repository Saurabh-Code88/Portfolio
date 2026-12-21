import { TechIcon, TechnologyStack } from "@/components/technology-stack";
import { research, researchCopy, type Research } from "@/content/research";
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
            <div className="research-column research-column--context">
              <header>
                <h3 id="research-editorial-title">{paper.title}</h3>
                <p className="research-editorial__status">
                  {siteCopy.acceptedAtPrefix} {paper.venue}, {paper.year}
                </p>
              </header>
              <p className="research-scope">{paper.scope}</p>
              <section>
                <h4>{researchCopy.motivationLabel}</h4>
                <p>{paper.chapterMotivation}</p>
              </section>
              <section>
                <h4>{researchCopy.objectiveLabel}</h4>
                <p>{paper.objective}</p>
              </section>
              {paper.contribution && (
                <section>
                  <h4>{researchCopy.contributionLabel}</h4>
                  <p>{paper.contribution}</p>
                </section>
              )}
              <section className="research-implications">
                <h4>{researchCopy.implicationsLabel}</h4>
                <p>{paper.chapterImplications}</p>
              </section>
              <Link className="journey-reading-link" href="/reading#research">
                {researchCopy.detailsLabel}{" "}
                <span aria-hidden="true">&#8599;</span>
              </Link>
            </div>
            <div className="research-column research-column--evidence">
              <section>
                <h4>{researchCopy.methodologyLabel}</h4>
                <p>{paper.chapterMethodology}</p>
                <figure
                  className="research-comparison"
                  aria-label={researchCopy.comparisonLabel}
                >
                  <ul>
                    {paper.comparison.map((model) => (
                      <li key={model.name}>
                        <strong>
                          {model.technology && (
                            <TechIcon name={model.technology} />
                          )}
                          {model.name}
                        </strong>
                        <span>{model.role}</span>
                      </li>
                    ))}
                  </ul>
                  <figcaption>{researchCopy.comparisonLabel}</figcaption>
                </figure>
              </section>
              <section>
                <h4>{researchCopy.evaluationLabel}</h4>
                <p>{paper.chapterEvaluation}</p>
              </section>
              <ResearchResults paper={paper} />
              <section>
                <h4>{researchCopy.findingLabel}</h4>
                <p>{paper.conciseFinding}</p>
              </section>
              <p className="research-disclosure">{paper.disclosure}</p>
            </div>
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
              <h4>{researchCopy.motivationLabel}</h4>
              <p>{paper.motivation}</p>
              <h4>{researchCopy.objectiveLabel}</h4>
              <p>{paper.objective}</p>
              <h4>{researchCopy.methodologyLabel}</h4>
              <p>{paper.methodology}</p>
              <h4>{researchCopy.evaluationLabel}</h4>
              <p>{paper.evaluation}</p>
              <h4>{researchCopy.implicationsLabel}</h4>
              <p>{paper.implications}</p>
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
              <ResearchResults paper={paper} />
              <p>{paper.disclosure}</p>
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

function ResearchResults({ paper }: { paper: Research }) {
  return (
    <figure className="research-results">
      <table>
        <caption>{researchCopy.resultsLabel}</caption>
        <thead>
          <tr>
            <th scope="col">{researchCopy.indexLabel}</th>
            {[
              researchCopy.ennLabel,
              researchCopy.qiskitLabel,
              researchCopy.qsharpLabel,
            ].map((label) => (
              <th scope="col" key={label}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {paper.results.map((row) => (
            <tr key={row.index}>
              <th scope="row">{row.index}</th>
              {[row.enn, row.qiskit, row.qsharp].map((value, index) => (
                <td key={index}>
                  {value.toFixed(4)}
                  <span
                    aria-hidden="true"
                    className={`research-result-bar research-result-bar--${index}`}
                    style={{ width: `${(value / 0.65) * 100}%` }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption>{researchCopy.resultsSource}</figcaption>
    </figure>
  );
}
