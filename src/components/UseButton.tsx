import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { localDate } from '../lib/diary.ts'
import { addLayering, addUse, listUses } from '../services/diary.ts'
import { useLoad } from './useLoad.ts'

/** "Lo uso hoy": anota en el Diario el perfume o, con topId, la combinación. */
export function UseButton({ perfumeId, topId }: { perfumeId: string; topId?: string }) {
  const uses = useLoad(listUses)?.data
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  const today = localDate(new Date())
  const used = uses?.some(
    (use) =>
      use.fecha === today &&
      (topId
        ? use.perfumes.id === perfumeId && use.encima_id === topId
        : use.perfumes.id === perfumeId || use.encima_id === perfumeId),
  )

  async function record() {
    setBusy(true)
    setFailed(false)
    try {
      await (topId ? addLayering(perfumeId, topId) : addUse(perfumeId))
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className={topId ? 'button-secondary' : 'button-primary'}
        type="button"
        disabled={busy || used}
        onClick={record}
      >
        {used ? es.diary.used : topId ? es.diary.useCombo : es.diary.use}
      </button>
      {failed && (
        <p className="auth__error" role="alert">
          {es.auth.errors.generic}
        </p>
      )}
    </>
  )
}
