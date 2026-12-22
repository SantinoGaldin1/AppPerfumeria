import { useState } from 'react'
import { useNavigate } from 'react-router'
import { PerfumeForm } from '../components/PerfumeForm.tsx'
import { PhotoPicker } from '../components/PhotoPicker.tsx'
import { es } from '../i18n/es.ts'
import { readLabel, type LabelReading } from '../services/ai/index.ts'
import { addPerfume } from '../services/collection.ts'

const t = es.photo

type Step =
  | { name: 'photo'; error?: string }
  | { name: 'analyzing' }
  // reading vacío = carga manual
  | { name: 'form'; reading?: LabelReading }

/** Agregar perfume: foto → la IA completa el formulario → el usuario revisa y guarda. */
export function AddPerfumePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>({ name: 'photo' })

  async function analyze(file: File) {
    setStep({ name: 'analyzing' })
    // Si algo falla, se vuelve a la foto: la carga manual sigue disponible
    const result = await readLabel(file).catch(() => ({ error: t.errors.generic }))
    setStep(
      'data' in result
        ? { name: 'form', reading: result.data }
        : { name: 'photo', error: result.error },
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

      {step.name === 'form' && (
        <>
          {step.reading && <p className="card">{t.review}</p>}
          <PerfumeForm
            canEditPerfume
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
