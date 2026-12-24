import { Clock } from 'lucide-react'
import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { es } from '../i18n/es.ts'
import { formatMinutes } from '../lib/notices.ts'

const t = es.push
const range = (length: number) => Array.from({ length }, (_, i) => i)

type ColumnProps = {
  label: string
  count: number
  value: number
  onChange: (value: number) => void
}

/** Una rueda de números que se desliza. */
function Column({ label, count, value, onChange }: ColumnProps) {
  return (
    <fieldset className="time__column">
      <legend>{label}</legend>
      <div>
        {range(count).map((number) => (
          <button
            type="button"
            key={number}
            aria-pressed={number === value}
            onClick={() => onChange(number)}
          >
            {String(number).padStart(2, '0')}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

type Props = { value: number; onChange: (value: number) => void; disabled?: boolean }

/** Selector de hora y minutos propio de la app, en un panel chico al medio. */
export function TimePicker({ value, onChange, disabled }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(value)
  const hour = Math.floor(draft / 60)
  const minute = draft % 60

  function open() {
    setDraft(value)
    dialog.current?.showModal()
    // Las dos ruedas arrancan mostrando lo elegido
    requestAnimationFrame(() =>
      dialog.current
        ?.querySelectorAll('[aria-pressed="true"]')
        .forEach((button) => button.scrollIntoView({ block: 'center' })),
    )
  }

  return (
    <>
      <button className="time__value" type="button" disabled={disabled} onClick={open}>
        <Clock aria-hidden="true" />
        {formatMinutes(value)}
      </button>
      {createPortal(
        <dialog
          className="time"
          ref={dialog}
          aria-label={t.hour}
          onClick={(event) => event.target === dialog.current && dialog.current?.close()}
        >
          <div className="time__body">
            <strong>{formatMinutes(draft)}</strong>
            <div className="time__columns">
              <Column
                label={t.hours}
                count={24}
                value={hour}
                onChange={(next) => setDraft(next * 60 + minute)}
              />
              <Column
                label={t.minutes}
                count={60}
                value={minute}
                onChange={(next) => setDraft(hour * 60 + next)}
              />
            </div>
            <button
              className="button-primary"
              type="button"
              onClick={() => {
                dialog.current?.close()
                onChange(draft)
              }}
            >
              {t.done}
            </button>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  )
}
