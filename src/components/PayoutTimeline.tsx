import { useId } from 'react'
import type { PayoutStatus, TimelineStep, ViewState } from '../types'
import { StateMessage } from './StateMessage'
import './PayoutTimeline.css'

type Props = {
  steps: TimelineStep[]
  currentStep: number // index of the step happening now. Past the last step means all done
  status: PayoutStatus
  failedLabel?: string // replaces the current step's label when the payout failed
  view?: ViewState // loading, empty or error. Defaults to ready
  onReload?: () => void
}

export function PayoutTimeline({ steps, currentStep: current, status, failedLabel = 'Returned by your bank', view: viewProp = 'ready', onReload }: Props) {
  // No steps shows the empty state on its own, no extra prop needed
  const view = viewProp === 'ready' && steps.length === 0 ? 'empty' : viewProp
  // A unique id, so two timelines on one page don't clash
  const titleId = useId()

  if (view !== 'ready') {
    return (
      <section className="ptl" aria-labelledby={titleId} aria-busy={view === 'loading'}>
        <h3 id={titleId} className="ptl-title">Where your money is</h3>
        {view === 'loading' && (
          <div role="status" className="ptl-skel">
            <span className="sr-only">Loading the timeline</span>
            {steps.map((step, i) => (
              <span key={step.label} className="ptl-skel-row">
                <span className="skel" style={{ width: 10, height: 10, borderRadius: 99 }} />
                <span className="skel" style={{ width: 120 + (i % 3) * 30, height: 14 }} />
                <span className="skel" style={{ width: 70, height: 14 }} />
              </span>
            ))}
          </div>
        )}
        {view === 'empty' && (
          <StateMessage title="Nothing to track yet" body="Each step shows up here once a payout is scheduled." />
        )}
        {view === 'error' && (
          <StateMessage
            tone="error"
            title="We couldn't load the timeline"
            body="Your payout is not affected."
            action={onReload && { label: 'Try again', onClick: onReload }}
          />
        )}
      </section>
    )
  }

  return (
    <section className="ptl" aria-labelledby={titleId} data-status={status}>
      <h3 id={titleId} className="ptl-title">Where your money is</h3>
      <ol className="ptl-list">
        {steps.map((step, i) => {
          const state = i < current ? 'done' : i === current ? 'now' : 'next'
          const failedHere = status === 'failed' && i === current
          return (
            <li
              key={step.label}
              className="ptl-step"
              data-state={failedHere ? 'failed' : state}
              aria-current={state === 'now' ? 'step' : undefined}
            >
              <span className="ptl-dot" aria-hidden="true" />
              <span className="ptl-label">{failedHere ? failedLabel : step.label}</span>
              <span className="ptl-date">{state === 'next' ? 'Expected ' + step.date : step.date}</span>
              <span className="sr-only">
                {failedHere ? ', failed' : state === 'done' ? ', done' : state === 'now' ? ', in progress' : ''}
              </span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
