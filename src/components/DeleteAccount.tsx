import { useRef, useState, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { deleteAccount } from '../services/auth.ts'

const t = es.deleteAccount

/** "Eliminar cuenta": pide escribir la palabra para no borrar por error. */
export function DeleteAccount() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [word, setWord] = useState('')
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const close = () => dialog.current?.close()

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (word !== t.word) return
    setBusy(true)
    setFailed(false)
    try {
      await deleteAccount(word)
    } catch {
      setFailed(true)
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className="link-button"
        type="button"
        onClick={() => {
          setWord('')
          setFailed(false)
          dialog.current?.showModal()
        }}
      >
        {t.open}
      </button>
      <dialog className="sheet dialog" ref={dialog} aria-labelledby="delete-title">
        <form className="sheet__body" onSubmit={handleSubmit}>
          <h2 id="delete-title">{t.title}</h2>
          <p>{t.warning}</p>
          <input
            className="input"
            aria-label={t.type}
            placeholder={t.type}
            autoCapitalize="characters"
            autoComplete="off"
            value={word}
            onChange={(event) => setWord(event.target.value.toUpperCase())}
          />
          {failed && (
            <p className="auth__error" role="alert">
              {es.auth.errors.generic}
            </p>
          )}
          <button
            className="button-primary"
            type="submit"
            disabled={busy || word !== t.word}
          >
            {busy ? es.auth.loading : t.confirm}
          </button>
          <button className="button-secondary" type="button" onClick={close}>
            {t.cancel}
          </button>
        </form>
      </dialog>
    </>
  )
}
