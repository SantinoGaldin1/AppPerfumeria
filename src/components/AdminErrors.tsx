import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { cache } from '../lib/cache.ts'
import { timeAgo } from '../lib/notices.ts'
import { clearErrors, listErrors } from '../services/errors.ts'
import { ConfirmButton } from './ConfirmButton.tsx'
import { useLoad } from './useLoad.ts'

const t = es.admin

/** Lista plegable de los errores de los últimos días, los repetidos juntos. */
export function AdminErrors() {
  const errors = useLoad(listErrors)?.data
  const [failed, setFailed] = useState(false)

  async function clear() {
    setFailed(false)
    try {
      await clearErrors()
      cache.refresh()
    } catch {
      setFailed(true)
    }
  }

  return (
    <details className="card admin__fold">
      <summary>
        <h2>
          {t.errors}{' '}
          {!!errors?.length && <span className="review__count">{errors.length}</span>}
        </h2>
        <ChevronDown aria-hidden="true" />
      </summary>
      {errors?.length === 0 && <p>{t.noErrors}</p>}
      <ul className="admin__scroll">
        {errors?.map((item) => (
          <li className="admin__user" key={item.mensaje + item.ruta}>
            <span>
              {item.mensaje}
              <small>{t.errorInfo(item.veces, item.ruta, timeAgo(item.ultima))}</small>
            </span>
          </li>
        ))}
      </ul>
      {failed && <p role="alert">{es.auth.errors.generic}</p>}
      {!!errors?.length && (
        <ConfirmButton
          className="button-secondary"
          question={t.askClearErrors}
          confirm={t.clearErrors}
          onConfirm={clear}
        >
          {t.clearErrors}
        </ConfirmButton>
      )}
    </details>
  )
}
