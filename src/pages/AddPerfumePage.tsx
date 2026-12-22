import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { PerfumeForm } from '../components/PerfumeForm.tsx'
import { PhotoPicker } from '../components/PhotoPicker.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { readLabel, type LabelReading } from '../services/ai/index.ts'
import { isSamePerfume } from '../lib/perfume.ts'
import { addPerfume, listCollection } from '../services/collection.ts'

const t = es.photo

type Step =
  | { name: 'photo'; error?: string }
  | { name: 'analyzing' }
  | { name: 'owned'; reading: LabelReading; itemId: string }
  // reading vacío = carga manual
  | { name: 'form'; reading?: LabelReading }

/** Agregar perfume: foto → la IA completa el formulario → el usuario revisa y guarda. */
export function AddPerfumePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>({ name: 'photo' })

  // Si no se puede cargar, no pasa nada: la base igual rechaza el repetido al guardar
  const owned = useLoad(listCollection)?.data

  async function analyze(file: File) {
    setStep({ name: 'analyzing' })
    // Si algo falla, se vuelve a la foto: la carga manual sigue disponible
    const result = await readLabel(file).catch(() => ({ error: t.errors.generic }))
    if (!('data' in result)) {
      setStep({ name: 'photo', error: result.error })
      return
    }
    // Avisar ya, antes de mostrar el formulario
    const match = owned?.find((item) => isSamePerfume(result.data, item.perfumes))
    setStep(
      match
        ? { name: 'owned', reading: result.data, itemId: match.id }
        : { name: 'form', reading: result.data },
    )
  }

  return (
    <main className="screen">
      <h1>{es.perfume.addTitle}</h1>

      {step.name === 'photo' && (
        <>
          {step.error && (
            <p className="auth__error" role="alert">
              {step.error}
            </p>
          )}
          <PhotoPicker onPick={analyze} />
          <button
            className="link-button"
            type="button"
            onClick={() => setStep({ name: 'form' })}
          >
            {t.manual}
          </button>
        </>
      )}

      {step.name === 'analyzing' && (
        <p className="analyzing" role="status">
          {t.analyzing}
        </p>
      )}

      {step.name === 'owned' && (
        <>
          <div className="card" role="status">
            <h2>
              {step.reading.marca} {step.reading.nombre}
            </h2>
            <p>{t.owned}</p>
          </div>
          <Link className="button-primary" to={`/perfume/${step.itemId}`}>
            {t.seeOwned}
          </Link>
          <button
            className="button-secondary"
            type="button"
            onClick={() => setStep({ name: 'photo' })}
          >
            {t.retry}
          </button>
          <button
            className="link-button"
            type="button"
            onClick={() => setStep({ name: 'form', reading: step.reading })}
          >
            {t.addAnyway}
          </button>
        </>
      )}

      {step.name === 'form' && (
        <>
          {step.reading && <p className="card">{t.review}</p>}
          <PerfumeForm
            canEditPerfume
            owned={owned}
            defaults={step.reading}
            onSubmit={async (values) => {
              const source = step.reading ? 'estimado_ia' : 'editado_por_usuario'
              const error = await addPerfume(values, source)
              if (!error) await navigate('/')
              return error
            }}
          />
          <button
            className="link-button"
            type="button"
            onClick={() => setStep({ name: 'photo' })}
          >
            {t.retry}
          </button>
        </>
      )}
    </main>
  )
}
