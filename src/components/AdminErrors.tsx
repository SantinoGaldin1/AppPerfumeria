import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { cache } from '../lib/cache.ts'
import { errorKind } from '../lib/errors.ts'
import { timeAgo } from '../lib/notices.ts'
import { clearErrors, listErrors } from '../services/errors.ts'
import { ConfirmButton } from './ConfirmButton.tsx'
import { useLoad } from './useLoad.ts'

const t = es.admin

/** '/perfume/abc' → "Perfume". */
const screenName = (path: string) =>
  t.screens[path.split('/')[1] ?? ''] ?? t.screens.other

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
        {errors?.map((item) => {
          const kind = errorKind(item.mensaje)
          return (
            <li className="error-item" key={item.mensaje + item.ruta}>
              <strong>{t.errorKinds[kind].title}</strong>
              <p>{t.errorKinds[kind].help}</p>
              <p className="error-item__where">
                {t.errorInfo(item.veces, screenName(item.ruta), timeAgo(item.ultima))}
              </p>
              {/* El texto original, para arreglarlo */}
              <details>
                <summary>{t.technical}</summary>
                <code>{item.mensaje}</code>
              </details>
            </li>
          )
        })}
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
