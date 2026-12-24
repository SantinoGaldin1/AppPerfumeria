import { Hourglass } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { es } from '../i18n/es.ts'
import { nextReset, timeUntil } from '../lib/quota.ts'
import { LIMIT_EVENT, type LimitKind } from '../services/ai/limit.ts'

const t = es.limit

/** Cartel de "llegaste al límite": qué se agotó, cuándo vuelve y qué hacer mientras. */
export function LimitNotice() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [notice, setNotice] = useState<{ kind: LimitKind; at: Date; left: string }>()

  useEffect(() => {
    function show(event: Event) {
      const at = nextReset()
      setNotice({
        kind: (event as CustomEvent<LimitKind>).detail,
        at,
        left: timeUntil(at),
      })
      dialog.current?.showModal()
    }
    window.addEventListener(LIMIT_EVENT, show)
    return () => window.removeEventListener(LIMIT_EVENT, show)
  }, [])

  const close = () => dialog.current?.close()

  return (
    <dialog
      className="sheet limit"
      ref={dialog}
      aria-labelledby="limit-title"
      onClick={(event) => event.target === dialog.current && close()}
    >
      {notice && (
        <div className="sheet__body">
          <Hourglass aria-hidden="true" />
          <h2 id="limit-title">{t.title}</h2>
          <p>{t.what[notice.kind]}</p>
          <p className="limit__time">
            <strong>{t.in(notice.left)}</strong>
            {t.at(
              notice.at.toLocaleTimeString('es-AR', {
                hour: '2-digit',
                minute: '2-digit',
                hourCycle: 'h23',
              }),
            )}
          </p>
          <p>{t.meanwhile}</p>
          <button className="button-primary" type="button" onClick={close}>
            {t.ok}
          </button>
        </div>
      )}
    </dialog>
  )
}
