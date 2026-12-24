import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { getPush, savePush, type Hours } from '../services/push.ts'
import { useLoad } from './useLoad.ts'

const t = es.push
const HOURS = Array.from({ length: 24 }, (_, hour) => hour)

/** Interruptor y hora de las notificaciones: la diaria, o la del administrador. */
export function NotifySettings({ admin }: { admin?: boolean }) {
  const loaded = useLoad(getPush)?.data
  const [saved, setSaved] = useState<Hours>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const hours = saved ?? loaded
  const key = admin ? 'hora_admin' : 'hora'
  const value = hours?.[key] ?? null

  async function save(next: number | null) {
    if (!hours) return
    setBusy(true)
    setError('')
    const updated = { hora: hours.hora, hora_admin: hours.hora_admin, [key]: next }
    const problem = await savePush(updated)
    if (problem) setError(t[problem])
    else setSaved(updated)
    setBusy(false)
  }

  return (
    <section className="card push">
      <h2>{admin ? t.adminTitle : t.title}</h2>
      <p>{admin ? t.adminText : t.text}</p>
      {loaded && !loaded.available ? (
        <p>{t.unavailable}</p>
      ) : (
        <>
          <label className="push__switch">
            <input
              type="checkbox"
              role="switch"
              checked={value !== null}
              disabled={!hours || busy}
              onChange={(event) => save(event.target.checked ? 8 : null)}
            />
            {t.enable}
          </label>
          {value !== null && (
            <label className="push__hour">
              {t.hour}
              <select
                className="input"
                value={value}
                disabled={busy}
                onChange={(event) => save(Number(event.target.value))}
              >
                {HOURS.map((hour) => (
                  <option key={hour} value={hour}>
                    {hour}:00
                  </option>
                ))}
              </select>
            </label>
          )}
        </>
      )}
      {error && (
        <p className="auth__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
