import { ChevronLeft, ChevronRight, Droplet } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { localDate, monthGrid } from '../lib/diary.ts'

const t = es.diary

type Props = {
  selected: string
  /** Días que tienen algo anotado */
  marked: Set<string>
  onSelect: (date: string) => void
}

/** Un mes; los días futuros no se pueden elegir. */
export function Calendar({ selected, marked, onSelect }: Props) {
  const today = localDate(new Date())
  // Meses hacia atrás desde el actual
  const [back, setBack] = useState(0)
  const shown = new Date()
  shown.setDate(1)
  shown.setMonth(shown.getMonth() - back)
  const cells = monthGrid(shown.getFullYear(), shown.getMonth())
  const count = cells.filter((date) => date && marked.has(date)).length

  return (
    <section className="card calendar">
      <div className="calendar__head">
        <button type="button" aria-label={t.previous} onClick={() => setBack(back + 1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <h2>{shown.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' })}</h2>
        <button
          type="button"
          aria-label={t.next}
          disabled={back === 0}
          onClick={() => setBack(back - 1)}
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="calendar__grid">
        {t.weekdays.map((day, i) => (
          <span key={i} aria-hidden="true">
            {day}
          </span>
        ))}
        {cells.map((date, i) => {
          if (!date) return <i key={i} />
          const day = String(Number(date.slice(8)))
          return (
            <button
              type="button"
              key={date}
              className={[
                'calendar__day',
                marked.has(date) && 'calendar__day--used',
                date === today && 'calendar__day--today',
              ]
                .filter(Boolean)
                .join(' ')}
              aria-pressed={date === selected}
              aria-label={marked.has(date) ? t.marked(day) : day}
              disabled={date > today}
              onClick={() => onSelect(date)}
            >
              {day}
              {/* Gota si hay algo anotado; un punto en los días que ya pasaron */}
              {marked.has(date) ? (
                <Droplet className="calendar__drop" aria-hidden="true" />
              ) : (
                date <= today && <i className="calendar__dot" aria-hidden="true" />
              )}
            </button>
          )
        })}
      </div>
      {count > 0 && (
        <p className="calendar__month">
          {t.month} <b>{t.days(count)}</b>
          <progress value={count} max={cells.filter(Boolean).length} aria-hidden="true" />
        </p>
      )}
    </section>
  )
}
