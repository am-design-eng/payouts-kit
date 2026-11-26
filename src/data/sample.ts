// All the fake data for the demo lives here.
// The components know nothing about it. They only get it through props.
import type { Listing, PayoutStatus, TimelineStep } from '../types'

export const samplePayout = {
  amount: 4280.5,
  arrival: 'Fri 28 Nov',
  account: 'DE89 •••• 3000',
}

export const sampleSteps: TimelineStep[] = [
  { label: 'Order delivered', date: 'Mon 17 Nov' },
  { label: 'Return window closed', date: 'Mon 24 Nov' },
  { label: 'Payout scheduled', date: 'Tue 25 Nov' },
  { label: 'Sent to your bank', date: 'Wed 26 Nov' },
  { label: 'In your account', date: 'Fri 28 Nov' },
]

// Which step is "now" for each payout status
export const sampleCurrentStep: Record<PayoutStatus, number> = {
  scheduled: 2,
  processing: 3,
  paid: 5, // past the last step: everything is done
  failed: 3,
}

export const sampleListings: Listing[] = [
  {
    id: 'a', name: 'iPhone 13, 128 GB', grade: 'Good', price: 409, floor: 360,
    suggestion: {
      price: 389, confidence: 'high', basis: 'Based on 14 similar listings today.',
      reasons: ['The cheapest similar listing is €392.', 'At €389 you would be the lowest price.', 'This is €29 above your minimum.'],
    },
  },
  { id: 'b', name: 'Galaxy S22, 256 GB', grade: 'Excellent', price: 345, floor: 300 },
  {
    id: 'c', name: 'Pixel 7, 128 GB', grade: 'Fair', price: 219, floor: 190,
    suggestion: {
      price: 235, confidence: 'medium', basis: 'Based on 4 similar listings today. That is not many.',
      reasons: ['The next cheapest listing is €239.', 'You could earn €16 more per sale and stay cheapest.'],
    },
  },
  { id: 'd', name: 'iPhone 12 mini, 64 GB', grade: 'Good', price: 259, floor: 240 },
]

// Each press of "Add a sale" adds the next one to the payout
export const sampleSales = [389, 219.5, 345, 1259.99]
