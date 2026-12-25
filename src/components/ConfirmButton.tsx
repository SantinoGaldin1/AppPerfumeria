import { useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { es } from '../i18n/es.ts'

type Props = {
  className?: string
  children: ReactNode
  /** La pregunta que se muestra antes de hacerlo */
  question: string
  /** Texto del botón que confirma */
  confirm: string
  onConfirm: () => void
  disabled?: boolean
}

/** Botón que pregunta "¿Seguro?" en un panel propio antes de actuar. */
export function ConfirmButton(props: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const close = () => dialog.current?.close()

  return (
    <>
      <button
        className={props.className}
        type="button"
        disabled={props.disabled}
        onClick={() => dialog.current?.showModal()}
      >
        {props.children}
      </button>
      {/* Fuera del menú que lo contiene, para no heredar sus estilos */}
      {createPortal(
        <dialog
          className="sheet dialog"
          ref={dialog}
          aria-labelledby={title}
          onClick={(event) => event.target === dialog.current && close()}
        >
          <div className="sheet__body">
            <h2 id={title}>{props.question}</h2>
            <button
              className="button-primary"
              type="button"
              onClick={() => {
                close()
                props.onConfirm()
              }}
            >
              {props.confirm}
            </button>
            <button className="button-secondary" type="button" onClick={close}>
              {es.deleteAccount.cancel}
            </button>
          </div>
        </dialog>,
        document.body,
      )}
    </>
  )
}
