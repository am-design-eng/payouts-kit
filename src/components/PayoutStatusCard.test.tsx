import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { PayoutStatusCard } from './PayoutStatusCard'

const payout = { amount: 4280.5, arrival: 'Fri 28 Nov', account: 'DE89 •••• 3000' }

test('reads the amount and status in plain words', () => {
  render(<PayoutStatusCard status="processing" {...payout} />)

  expect(screen.getByText('€4,280.50')).toBeInTheDocument()
  expect(screen.getByText('Arrives Fri 28 Nov to DE89 •••• 3000')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: 'Payout progress' })).toHaveAttribute('aria-valuenow', '60')
})

test('a failed payout can be retried with the keyboard alone', async () => {
  const user = userEvent.setup()
  const onRetry = vi.fn()
  render(<PayoutStatusCard status="failed" {...payout} onRetry={onRetry} />)

  await user.tab()
  expect(screen.getByRole('button', { name: 'Retry payout' })).toHaveFocus()
  await user.keyboard('{Enter}')

  expect(onRetry).toHaveBeenCalledOnce()
})

test('the error state explains itself and offers a way out', async () => {
  const user = userEvent.setup()
  const onReload = vi.fn()
  render(<PayoutStatusCard status="processing" {...payout} view="error" onReload={onReload} />)

  expect(screen.getByRole('alert')).toHaveTextContent("We couldn't load your payout")
  await user.tab()
  await user.keyboard('{Enter}')

  expect(onReload).toHaveBeenCalledOnce()
})
