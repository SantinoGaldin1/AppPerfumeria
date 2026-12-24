import { useState } from 'react'
import { Link } from 'react-router'
import { es } from '../i18n/es.ts'
import { listCollection } from '../services/collection.ts'
import { getPush, savePush, testPush, type Hours } from '../services/push.ts'
import { TimePicker } from './TimePicker.tsx'
import { useLoad } from './useLoad.ts'

const t = es.push
const DEFAULT = 8 * 60 // las 8:00

/** Interruptor y hora de las notificaciones: la diaria, o la del administrador. */
export function NotifySettings({ admin }: { admin?: boolean }) {
  const loaded = useLoad(getPush)?.data
  const items = useLoad(listCollection)?.data
  const [saved, setSaved] = useState<Hours>()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const hours = saved ?? loaded
  const key = admin ? 'minuto_admin' : 'minuto'
  const value = hours?.[key] ?? null

  async function save(next: number | null) {
    if (!hours) return
    setBusy(true)
    setError('')
    const updated = {
      minuto: hours.minuto,
      minuto_admin: hours.minuto_admin,
      [key]: next,
    }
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
              onChange={(event) => save(event.target.checked ? DEFAULT : null)}
            />
            {t.enable}
          </label>
          {value !== null && (
            <>
              {/* La diaria recomienda un perfume: sin ninguno no llega */}
              {!admin && items?.length === 0 && (
                <p className="push__empty" role="status">
                  {t.empty} <Link to="/agregar">{t.addFirst}</Link>
                </p>
              )}
              <div className="push__hour">
                <span>{t.hour}</span>
                <TimePicker value={value} disabled={busy} onChange={save} />
              </div>
              <button
                className="button-secondary"
                type="button"
                onClick={async () => {
                  const shown = await testPush(t.testTitle, t.testBody).catch(() => false)
                  setError(shown ? '' : t.denied)
                }}
              >
                {t.test}
              </button>
            </>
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
