import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { listAppeals, resolveAppeal } from '../services/notices.ts'
import { ConfirmButton } from './ConfirmButton.tsx'
import { useLoad } from './useLoad.ts'

const t = es.admin

/** Apelaciones pendientes: solo aparece si hay alguna. */
export function AdminAppeals() {
  const appeals = useLoad(listAppeals)?.data
  const [failed, setFailed] = useState(false)

  async function resolve(id: string, accept: boolean) {
    setFailed(false)
    try {
      await resolveAppeal(id, accept)
    } catch {
      setFailed(true)
    }
  }

  if (!appeals?.length) return null
  return (
    <section className="card admin__alert">
      <h2>{t.appeals(appeals.length)}</h2>
      {failed && <p role="alert">{es.auth.errors.generic}</p>}
      <ul>
        {appeals.map((item) => (
          <li className="admin__user" key={item.id}>
            <span>
              {item.email}
              <small>“{item.mensaje}”</small>
            </span>
            <ConfirmButton
              className="button-primary"
              question={t.askAccept}
              confirm={t.accept}
              onConfirm={() => resolve(item.id, true)}
            >
              {t.accept}
            </ConfirmButton>
            <ConfirmButton
              className="button-secondary"
              question={t.askReject}
              confirm={t.reject}
              onConfirm={() => resolve(item.id, false)}
            >
              {t.reject}
            </ConfirmButton>
          </li>
        ))}
      </ul>
    </section>
  )
}
