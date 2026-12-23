import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { localDate } from '../lib/diary.ts'
import { addUse, listUses } from '../services/diary.ts'
import { useLoad } from './useLoad.ts'

/** "Lo uso hoy": anota el perfume en el Diario. */
export function UseButton({ perfumeId }: { perfumeId: string }) {
  const uses = useLoad(listUses)?.data
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const today = localDate(new Date())
  const used = uses?.some((use) => use.fecha === today && use.perfumes.id === perfumeId)

  async function record() {
    setBusy(true)
    setFailed(false)
    try {
      await addUse(perfumeId)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className="button-primary"
        type="button"
        disabled={busy || used}
        onClick={record}
      >
        {used ? es.diary.used : es.diary.use}
      </button>
      {failed && (
        <p className="auth__error" role="alert">
          {es.auth.errors.generic}
        </p>
      )}
    </>
  )
}
