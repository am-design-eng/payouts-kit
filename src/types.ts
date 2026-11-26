// The four states a payout can be in. Every component in the kit reads this.
export type PayoutStatus = 'scheduled' | 'processing' | 'paid' | 'failed'

// One step in the payout timeline
export type TimelineStep = {
  label: string // e.g. "Sent to your bank"
  date: string // e.g. "Wed 26 Nov"
}

export type Confidence = 'high' | 'medium' | 'low'

// A price suggestion. It always says how sure it is and why
export type Suggestion = {
  price: number
  confidence: Confidence
  basis: string // what the suggestion is based on, in plain words
  reasons: string[] // 2 or 3 plain reasons
}

export type Listing = {
  id: string
  name: string
  grade: string
  price: number
  floor: number // the seller's minimum price
  suggestion?: Suggestion
  // What happened to the suggestion, so the cell can say so honestly
  suggestionOutcome?: 'applied' | 'dismissed'
}

// Every component can be loading, empty or broken, not just ready
export type ViewState = 'ready' | 'loading' | 'empty' | 'error'

export const STATUSES: PayoutStatus[] = ['scheduled', 'processing', 'paid', 'failed']

// Format money the way sellers read it: "€4,280.50"
// Whole amounts drop the cents ("€389"), others keep them ("€329.50")
export const formatEuro = (amount: number) =>
  new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)

// For amounts that change on screen: always two decimals, so the width stays stable
export const formatEuroFixed = (amount: number) =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 }).format(amount)
