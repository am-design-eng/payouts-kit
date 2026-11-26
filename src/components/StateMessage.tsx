import './StateMessage.css'

type Props = {
  title: string
  body: string
  tone?: 'neutral' | 'error'
  action?: { label: string; onClick: () => void }
}

// One shared look for "nothing here yet" and "something went wrong",
// so every component in the kit explains itself the same way.
export function StateMessage({ title, body, tone = 'neutral', action }: Props) {
  return (
    // role="alert" makes screen readers announce errors straight away
    <div className="sm" data-tone={tone} role={tone === 'error' ? 'alert' : undefined}>
      <p className="sm-title">{title}</p>
      <p className="sm-body">{body}</p>
      {action && <button type="button" onClick={action.onClick}>{action.label}</button>}
    </div>
  )
}
