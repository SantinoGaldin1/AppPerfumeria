import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { listUsers, suspendUser } from '../services/admin.ts'
import { ConfirmButton } from './ConfirmButton.tsx'
import { useLoad } from './useLoad.ts'

const t = es.admin

/** Lista desplegable de usuarios: quién carga perfumes y suspender (o reactivar) a quien lo hace mal. */
export function AdminUsers() {
  const [query, setQuery] = useState('')
  const [failed, setFailed] = useState(false)
  const users = useLoad(() => listUsers(query), query)

  async function change(id: string, suspend: boolean) {
    setFailed(false)
    try {
      await suspendUser(id, suspend)
    } catch {
      setFailed(true)
    }
  }

  return (
    <details className="card admin__fold">
      <summary>
        <h2>{t.usersTitle}</h2>
        <ChevronDown aria-hidden="true" />
      </summary>
      <input
        className="input"
        type="search"
        aria-label={t.searchUser}
        placeholder={t.searchUser}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {(failed || users?.failed) && <p role="alert">{es.auth.errors.generic}</p>}
      <ul className="admin__scroll">
        {users?.data?.map((user) => (
          <li className="admin__user" key={user.id}>
            <span>
              {user.email}
              <small>
                {t.loaded(user.cargados, user.pendientes)}
                {user.suspendido && <b> · {t.suspended}</b>}
              </small>
            </span>
            {!user.es_administrador && (
              <ConfirmButton
                className="button-secondary"
                question={user.suspendido ? t.askRestore : t.askSuspend}
                confirm={user.suspendido ? t.restore : t.suspend}
                onConfirm={() => change(user.id, !user.suspendido)}
              >
                {user.suspendido ? t.restore : t.suspend}
              </ConfirmButton>
            )}
          </li>
        ))}
      </ul>
    </details>
  )
}
