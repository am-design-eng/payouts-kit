// The words for the case study page. Edit them here, not in the page component.
export type CaseStudySection = {
  id: string
  name: string
  problem: string
  decisions: { decision: string; reason: string }[]
  next: string
}

export const caseStudy: CaseStudySection[] = [
  {
    id: 'status-card',
    name: 'Payout status card',
    problem:
      'A payout can be scheduled, processing, paid or failed. A failed payout is stressful. The card has to say what is happening, and what to do, in one glance.',
    decisions: [
      {
        decision: 'One table drives all four states.',
        reason: 'The badge, the sentence and the progress bar change together, so a state can never be half updated. A fifth state is one new row.',
      },
      {
        decision: 'The amount rolls digit by digit, and its width never changes.',
        reason: 'A new sale gets noticed without the layout jumping. With reduced motion on, the number just swaps.',
      },
      {
        decision: 'A failed payout says the money is safe before it asks for anything.',
        reason: 'Reassure first, then give one clear action. A worried seller should not have to hunt for the next step.',
      },
    ],
    next: 'Partial payouts, and a payout that is on hold for a review.',
  },
  {
    id: 'timeline',
    name: 'Payout timeline',
    problem:
      '"Processing" does not say how far along the money is. Sellers need to see what has happened, where it is now, and what comes next.',
    decisions: [
      {
        decision: 'Future dates say "Expected".',
        reason: 'A date that is not certain should not look certain. One word keeps the promise honest.',
      },
      {
        decision: 'A failure shows on the step where it happened.',
        reason: 'The seller sees how far the money got, not only that something broke.',
      },
      {
        decision: 'Status is never colour alone.',
        reason: 'Each step also carries text for screen readers: done, in progress or failed.',
      },
    ],
    next: 'Link each step to the order or bank reference behind it.',
  },
  {
    id: 'price-table',
    name: 'Price table',
    problem:
      'Sellers change prices often, and a wrong price costs real money. AI suggestions can help, but only if the seller can check them and stays in control.',
    decisions: [
      {
        decision: 'Prices edit in place. Enter saves, Escape cancels, and focus goes back to the price.',
        reason: 'A seller can work down the whole list without touching the mouse.',
      },
      {
        decision: 'Every change can be undone, for 5 seconds with a button or any time with Cmd/Ctrl+Z.',
        reason: 'Undo is faster and kinder than an "are you sure?" dialog on every edit.',
      },
      {
        decision: 'A suggestion shows its confidence and its reasons, and never applies itself.',
        reason: 'It is the seller\'s money. The model advises, the seller decides.',
      },
    ],
    next: 'Editing several prices at once, and more than one step of undo.',
  },
]
