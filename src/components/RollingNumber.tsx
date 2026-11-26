import type { CSSProperties } from 'react'
import './RollingNumber.css'

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

type Props = {
  text: string // an already formatted number, e.g. "€4,280.50"
}

// Shows a number where each digit sits on its own 0 to 9 strip.
// When the number changes, each strip slides to its new digit.
export function RollingNumber({ text }: Props) {
  const chars = [...text]

  return (
    <span className="roll">
      {/* Screen readers get the plain number, not ten digits per slot */}
      <span className="sr-only">{text}</span>
      <span className="roll-row" aria-hidden="true">
        {chars.map((char, i) => {
          // Count from the right, so the cents stay the same slot when the number grows
          const fromRight = chars.length - i
          if (!/\d/.test(char)) return <span key={fromRight} className="roll-char">{char}</span>
          return (
            <span key={fromRight} className="roll-digit" style={{ '--digit': char, '--slot': fromRight } as CSSProperties}>
              <span className="roll-strip">
                {DIGITS.map((d) => <span key={d}>{d}</span>)}
              </span>
            </span>
          )
        })}
      </span>
    </span>
  )
}
