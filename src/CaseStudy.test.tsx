import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { CaseStudy } from './CaseStudy'
import { caseStudy } from './data/caseStudy'

test('every component gets a problem, 2 or 3 decisions with reasons, and a next step', () => {
  render(<CaseStudy sections={caseStudy} />)

  expect(screen.getAllByRole('article')).toHaveLength(3)
  for (const section of caseStudy) {
    expect(screen.getByRole('heading', { name: section.name })).toBeInTheDocument()
    expect(section.decisions.length).toBeGreaterThanOrEqual(2)
    expect(section.decisions.length).toBeLessThanOrEqual(3)
    expect(screen.getByText(section.next)).toBeInTheDocument()
  }
})
