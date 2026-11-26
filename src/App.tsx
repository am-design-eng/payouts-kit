import { useEffect, useState } from 'react'
import { CaseStudy } from './CaseStudy'
import { PayoutStatusCard } from './components/PayoutStatusCard'
import { PayoutTimeline } from './components/PayoutTimeline'
import { PriceTable } from './components/PriceTable'
import { STATUSES, type PayoutStatus, type ViewState } from './types'
import { caseStudy } from './data/caseStudy'
import { sampleCurrentStep, sampleListings, samplePayout, sampleSales, sampleSteps } from './data/sample'
import './App.css'

const LABELS: Record<PayoutStatus, string> = {
  scheduled: 'Scheduled',
  processing: 'Processing',
  paid: 'Paid',
  failed: 'Failed',
}

const VIEWS: { value: ViewState; label: string }[] = [
  { value: 'ready', label: 'Ready' },
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'Empty' },
  { value: 'error', label: 'Error' },
]

// The page comes from the address, so each page has its own link and the back button works
const readPage = () => (window.location.hash === '#/case-study' ? 'case-study' : 'kit')

export default function App() {
  const [page, setPage] = useState(readPage)
  useEffect(() => {
    const onHashChange = () => setPage(readPage())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  useEffect(() => {
    document.title = page === 'kit' ? 'Payouts kit' : 'Case study | Payouts kit'
  }, [page])

  const [status, setStatus] = useState<PayoutStatus>('processing')
  const [amount, setAmount] = useState(samplePayout.amount)
  const [salesAdded, setSalesAdded] = useState(0)
  const [view, setView] = useState<ViewState>('ready')
  const [listings, setListings] = useState(sampleListings)

  // Pretend suggestions take a moment to arrive, as they would from a real service
  const [suggestionsLoading, setSuggestionsLoading] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setSuggestionsLoading(false), 1400)
    return () => clearTimeout(t)
  }, [])

  // "Try again" on an error: show loading for a moment, then the real thing
  const reload = () => {
    setView('loading')
    setTimeout(() => setView('ready'), 1200)
  }

  const addSale = () => {
    setAmount((a) => a + sampleSales[salesAdded % sampleSales.length])
    setSalesAdded((n) => n + 1)
  }

  return (
    <main className="app">
      <header className="app-head">
        <h1>Payouts kit</h1>
        <p>Components for showing sellers where their money is.</p>
        <nav className="app-nav" aria-label="Pages">
          <a href="#/" aria-current={page === 'kit' ? 'page' : undefined}>Components</a>
          <a href="#/case-study" aria-current={page === 'case-study' ? 'page' : undefined}>Case study</a>
        </nav>
      </header>

      {page === 'case-study' && <CaseStudy sections={caseStudy} />}

      {page === 'kit' && (
      <>

      {/* A radio group: arrow keys move between states, as screen reader users expect */}
      <div className="app-controls">
      <fieldset className="seg">
        <legend className="sr-only">Payout state</legend>
        {STATUSES.map((s) => (
          <label key={s} className="seg-opt">
            <input type="radio" name="status" value={s} checked={status === s} onChange={() => setStatus(s)} />
            <span>{LABELS[s]}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="seg">
        <legend className="sr-only">Data state</legend>
        {VIEWS.map((v) => (
          <label key={v.value} className="seg-opt">
            <input type="radio" name="view" value={v.value} checked={view === v.value} onChange={() => setView(v.value)} />
            <span>{v.label}</span>
          </label>
        ))}
      </fieldset>
      <button type="button" className="app-btn" onClick={addSale}>Add a sale</button>
      </div>

      {/* Screen reader users jump between headings. This one names the payout section */}
      <h2 className="sr-only">Payout</h2>
      <div className="app-grid">
        <PayoutStatusCard
          status={status}
          amount={amount}
          arrival={samplePayout.arrival}
          account={samplePayout.account}
          onRetry={() => setStatus('processing')}
          view={view}
          onReload={reload}
        />
        <PayoutTimeline steps={sampleSteps} currentStep={sampleCurrentStep[status]} status={status} view={view} onReload={reload} />
      </div>

      <h2 className="app-h2">Pricing</h2>
      <PriceTable
        listings={listings}
        onListingsChange={setListings}
        suggestionsLoading={suggestionsLoading}
        view={view}
        onReload={reload}
      />

      </>
      )}

      <footer className="app-foot">
        Sample data. Designed and built by Andrew Malone with Claude Code.
      </footer>
    </main>
  )
}
