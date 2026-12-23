import { Camera, Pencil } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { es } from '../i18n/es.ts'
import { saveProfile } from '../services/profile.ts'
import { PhotoEditor } from './PhotoEditor.tsx'

const t = es.profile

type Props = { name: string; photo?: string | null }

/** El lápiz sobre la foto de perfil: cambiar la foto y el nombre. */
export function ProfileEditor({ name, photo }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [value, setValue] = useState(name)
  const [source, setSource] = useState<Blob>()
  const [failed, setFailed] = useState(false)

  async function save(changes: Parameters<typeof saveProfile>[0]) {
    setFailed(false)
    try {
      await saveProfile(changes)
    } catch {
      setFailed(true)
      throw new Error('profile')
    }
  }

  function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) setSource(file)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!value.trim()) return
    save({ nombre: value.trim() }).then(
      () => dialog.current?.close(),
      () => {},
    )
  }

  return (
    <>
      <button
        className="profile__edit"
        type="button"
        aria-label={t.edit}
        onClick={() => {
          setValue(name)
          setFailed(false)
          dialog.current?.showModal()
        }}
      >
        <Pencil aria-hidden="true" />
      </button>
      <dialog className="sheet" ref={dialog} aria-label={t.edit}>
        <form className="sheet__body" onSubmit={handleSubmit}>
          <h2>{t.edit}</h2>
          <label className="button-secondary photo__button profile__file">
            <Camera aria-hidden="true" />
            {t.choosePhoto}
            <input type="file" accept="image/*" onChange={handleFile} />
          </label>
          {photo && (
            <button
              className="link-button"
              type="button"
              onClick={() => save({ foto: null }).catch(() => {})}
            >
              {t.removePhoto}
            </button>
          )}
          <input
            className="input"
            aria-label={t.name}
            placeholder={t.name}
            maxLength={40}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          {failed && (
            <p className="auth__error" role="alert">
              {es.auth.errors.generic}
            </p>
          )}
          <button className="button-primary" type="submit" disabled={!value.trim()}>
            {es.perfume.save}
          </button>
          <button
            className="button-secondary"
            type="button"
            onClick={() => dialog.current?.close()}
          >
            {es.photoEditor.cancel}
          </button>
        </form>
      </dialog>
      {source && (
        <PhotoEditor
          source={source}
          onSave={(foto) => save({ foto })}
          onClose={() => setSource(undefined)}
        />
      )}
    </>
  )
}
