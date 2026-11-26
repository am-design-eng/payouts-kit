import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { RollingNumber } from './RollingNumber'

test('screen readers get the plain number, not the rolling digits', () => {
  const { container } = render(<RollingNumber text="€4,280.50" />)

  expect(screen.getByText('€4,280.50')).toBeInTheDocument()
  expect(container.querySelector('.roll-row')).toHaveAttribute('aria-hidden', 'true')
})

test('each digit gets its own strip, so the width never changes', () => {
  const { container } = render(<RollingNumber text="€4,280.50" />)

  // 4, 2, 8, 0, 5, 0 are digits. €, comma and dot are not
  expect(container.querySelectorAll('.roll-digit')).toHaveLength(6)
})
