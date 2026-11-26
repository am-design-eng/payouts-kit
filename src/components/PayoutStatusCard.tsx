import { useId } from 'react'
import { formatEuroFixed, type PayoutStatus, type ViewState } from '../types'
import { StateMessage } from './StateMessage'
import { RollingNumber } from './RollingNumber'
import './PayoutStatusCard.css'

type Props = {
  status: PayoutStatus
  amount: number
  arrival: string // e.g. "Fri 28 Nov"
  account: string // e.g. "DE89 •••• 3000"
  onRetry?: () => void
  view?: ViewState // loading, empty or error. Defaults to ready
  onReload?: () => void
}

// Everything that changes per state lives in one table,
// so adding a fifth state later means adding one row.
const COPY: Record<PayoutStatus, { badge: string; line: (p: Props) => string; progress: number }> = {
  scheduled: { badge: 'Scheduled', line: (p) => `Sends on ${p.arrival} to ${p.account}`, progress: 15 },
  processing: { badge: 'Processing', line: (p) => `Arrives ${p.arrival} to ${p.account}`, progress: 60 },
  paid: { badge: 'Paid', line: (p) => `Arrived ${p.arrival} in ${p.account}`, progress: 100 },
  failed: { badge: 'Failed', line: () => 'Your bank returned this payout.', progress: 60 },
}

export function PayoutStatusCard(props: Props) {
  const { status, amount, onRetry, view = 'ready', onReload } = props
  const copy = COPY[status]
  // A unique id, so two cards on one page don't clash
  const titleId = useId()

  if (view !== 'ready') {
    return (
      <article className="psc" aria-labelledby={titleId} aria-busy={view === 'loading'}>
        <header className="psc-head">
          <h3 id={titleId} className="psc-label">Next payout</h3>
        </header>
        {view === 'loading' && (
          <div role="status">
            <span className="sr-only">Loading your payout</span>
            <span className="skel" style={{ width: 150, height: 34, margin: '14px 0 10px' }} />
            <span className="skel" style={{ width: 230, height: 14 }} />
            <span className="skel" style={{ height: 4, marginTop: 27 }} />
          </div>
        )}
        {view === 'empty' && (
          <StateMessage title="No payout yet" body="Your first payout is scheduled as soon as an order is delivered." />
        )}
        {view === 'error' && (
          <StateMessage
            tone="error"
            title="We couldn't load your payout"
            body="Your money is safe. This is a problem on our side."
            action={onReload && { label: 'Try again', onClick: onReload }}
          />
        )}
      </article>
    )
  }

  return (
    <article className="psc" data-status={status} aria-labelledby={titleId}>
      <header className="psc-head">
        <h3 id={titleId} className="psc-label">Next payout</h3>
        <span className="psc-badge">{copy.badge}</span>
      </header>

      {/* aria-live reads the new amount aloud when a sale lands */}
      <p className="psc-amount" aria-live="polite" aria-atomic="true"><RollingNumber text={formatEuroFixed(amount)} /></p>

      {/* aria-live tells screen readers when the status changes */}
      <p className="psc-line" aria-live="polite">{copy.line(props)}</p>

      <div
        className="psc-track"
        role="progressbar"
        aria-label="Payout progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={copy.progress}
      >
        <div className="psc-fill" style={{ width: `${copy.progress}%` }} />
      </div>

      {status === 'failed' && (
        <div className="psc-error">
          <p>Check your IBAN, then try again. Your money is safe in your wallet.</p>
          <button type="button" onClick={onRetry}>Retry payout</button>
        </div>
      )}
    </article>
  )
}
