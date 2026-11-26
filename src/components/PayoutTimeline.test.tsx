import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import type { TimelineStep } from '../types'
import { PayoutTimeline } from './PayoutTimeline'

const steps: TimelineStep[] = [
  { label: 'Order delivered', date: 'Mon 17 Nov' },
  { label: 'Sent to your bank', date: 'Wed 26 Nov' },
  { label: 'In your account', date: 'Fri 28 Nov' },
]

test('marks the current step and says what is done and what is expected', () => {
  render(<PayoutTimeline steps={steps} currentStep={1} status="processing" />)
  const items = screen.getAllByRole('listitem')

  expect(items[0]).toHaveTextContent('Order delivered')
  expect(items[0]).toHaveTextContent(', done')
  expect(items[1]).toHaveAttribute('aria-current', 'step')
  expect(items[2]).toHaveTextContent('Expected Fri 28 Nov')
})

test('a failed payout names the problem on the step where it happened', () => {
  render(<PayoutTimeline steps={steps} currentStep={1} status="failed" />)

  expect(screen.getAllByRole('listitem')[1]).toHaveTextContent('Returned by your bank')
})

test('no steps shows the empty state without being told to', () => {
  render(<PayoutTimeline steps={[]} currentStep={0} status="scheduled" />)

  expect(screen.getByText('Nothing to track yet')).toBeInTheDocument()
})

test('the error state can be retried with the keyboard alone', async () => {
  const user = userEvent.setup()
  const onReload = vi.fn()
  render(<PayoutTimeline steps={steps} currentStep={1} status="processing" view="error" onReload={onReload} />)

  await user.tab()
  expect(screen.getByRole('button', { name: 'Try again' })).toHaveFocus()
  await user.keyboard('{Enter}')

  expect(onReload).toHaveBeenCalledOnce()
})
