import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test } from 'vitest'
import type { Listing } from '../types'
import { PriceTable } from './PriceTable'

const listings: Listing[] = [
  {
    id: 'a', name: 'iPhone 13', grade: 'Good', price: 409, floor: 360,
    suggestion: { price: 389, confidence: 'high', basis: 'Based on 14 similar listings today.', reasons: ['The cheapest similar listing is €392.'] },
  },
  { id: 'b', name: 'Galaxy S22', grade: 'Excellent', price: 345, floor: 300 },
]

// The table doesn't keep its own data, so the test holds it, like the app does
function Harness() {
  const [rows, setRows] = useState(listings)
  return <PriceTable listings={rows} onListingsChange={setRows} />
}

const priceButton = (name: string) => screen.getByRole('button', { name: new RegExp(`Edit price for ${name}`) })

test('edit a price with the keyboard: Enter saves and focus returns to the price', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  priceButton('iPhone 13').focus()
  await user.keyboard('{Enter}')
  await user.keyboard('399{Enter}')

  expect(priceButton('iPhone 13')).toHaveTextContent('€399')
  expect(priceButton('iPhone 13')).toHaveFocus()
})

test('Escape cancels the edit and focus returns to the price', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  priceButton('iPhone 13').focus()
  await user.keyboard('{Enter}')
  await user.keyboard('999{Escape}')

  expect(priceButton('iPhone 13')).toHaveTextContent('€409')
  expect(priceButton('iPhone 13')).toHaveFocus()
})

test('a price below the minimum is refused, with the reason', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  priceButton('iPhone 13').focus()
  await user.keyboard('{Enter}')
  await user.keyboard('100{Enter}')

  expect(screen.getByRole('alert')).toHaveTextContent('Below your minimum of €360')
  expect(screen.getByRole('textbox', { name: 'Price for iPhone 13' })).toBeInvalid()
})

test('the Undo button puts the old price back', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  priceButton('Galaxy S22').focus()
  await user.keyboard('{Enter}')
  await user.keyboard('330{Enter}')
  await user.click(screen.getByRole('button', { name: /Undo/ }))

  expect(priceButton('Galaxy S22')).toHaveTextContent('€345')
  expect(screen.getByRole('status')).toHaveTextContent('Undone. Galaxy S22 is back to €345')
})

test('Ctrl+Z undoes the last change', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  priceButton('Galaxy S22').focus()
  await user.keyboard('{Enter}')
  await user.keyboard('330{Enter}')
  expect(priceButton('Galaxy S22')).toHaveTextContent('€330')
  await user.keyboard('{Control>}z{/Control}')

  expect(priceButton('Galaxy S22')).toHaveTextContent('€345')
})

test('a suggestion never changes the price on its own', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  await user.click(screen.getByRole('button', { name: 'Why this price?' }))
  expect(screen.getByText('The cheapest similar listing is €392.')).toBeInTheDocument()
  expect(screen.getByText('High confidence')).toBeInTheDocument()
  expect(priceButton('iPhone 13')).toHaveTextContent('€409')

  await user.click(screen.getByRole('button', { name: /Apply suggested price €389/ }))
  expect(priceButton('iPhone 13')).toHaveTextContent('€389')
})

test('a dismissed suggestion says so, and undo brings it back', async () => {
  const user = userEvent.setup()
  render(<Harness />)

  await user.click(screen.getByRole('button', { name: 'Dismiss suggestion for iPhone 13' }))
  expect(screen.getByText('Suggestion dismissed')).toBeInTheDocument()
  expect(priceButton('iPhone 13')).toHaveTextContent('€409')

  await user.keyboard('{Control>}z{/Control}')
  expect(screen.getByRole('button', { name: 'Why this price?' })).toBeInTheDocument()
})
