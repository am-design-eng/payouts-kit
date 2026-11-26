import type { CaseStudySection } from './data/caseStudy'
import './CaseStudy.css'

type Props = {
  sections: CaseStudySection[]
}

// One block per component: the problem, the decisions with their reasons, and what's next.
export function CaseStudy({ sections }: Props) {
  return (
    <div className="cs">
      <p className="cs-intro">
        Three components built around one seller question: where is my money? Here is the problem each one
        solves, and why it works the way it does.
      </p>

      {sections.map((section, i) => (
        <article key={section.id} className="cs-section" aria-labelledby={`cs-${section.id}`}>
          <p className="cs-count" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
          <div>
            <h2 id={`cs-${section.id}`}>{section.name}</h2>

            <h3>The problem</h3>
            <p>{section.problem}</p>

            <h3>Decisions</h3>
            <ol className="cs-decisions">
              {section.decisions.map((d) => (
                <li key={d.decision}>
                  <strong>{d.decision}</strong>
                  <span>{d.reason}</span>
                </li>
              ))}
            </ol>

            <h3>What's next</h3>
            <p>{section.next}</p>
          </div>
        </article>
      ))}
    </div>
  )
}
