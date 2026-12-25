import { Bug, ChevronDown } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { sendReport } from '../services/reports.ts'

const t = es.report

/** Plegado en Perfil: la persona cuenta qué falló y le llega al administrador. */
export function ReportForm() {
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()
    if (message.trim().length < 10) return setStatus(t.short)
    setBusy(true)
    const problem = await sendReport(message)
    setBusy(false)
    if (problem === 'limit') return setStatus(t.limit)
    if (problem) return setStatus(es.auth.errors.generic)
    setMessage('')
    setStatus(t.sent)
  }

  return (
    <details className="card report">
      <summary>
        <Bug aria-hidden="true" />
        <span>{t.title}</span>
        <ChevronDown aria-hidden="true" />
      </summary>
      <form className="report__form" onSubmit={send}>
        <label>
          {t.label}
          <textarea
            className="input"
            rows={4}
            maxLength={500}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </label>
        {status && <p role="status">{status}</p>}
        <button className="button-primary" type="submit" disabled={busy}>
          {t.send}
        </button>
      </form>
    </details>
  )
}
