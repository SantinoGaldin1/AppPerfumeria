import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { Analyzing } from '../components/Analyzing.tsx'
import { ConfirmPerfume } from '../components/ConfirmPerfume.tsx'
import { PerfumeForm } from '../components/PerfumeForm.tsx'
import { PhotoPicker } from '../components/PhotoPicker.tsx'
import { PhotosLink } from '../components/PhotosLink.tsx'
import { ResultPhoto } from '../components/ResultPhoto.tsx'
import { SearchCard } from '../components/SearchCard.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { cropPhoto } from '../services/image.ts'
import {
  readLabel,
  searchPerfume,
  type Candidate,
  type LabelReading,
} from '../services/ai/index.ts'
import { isSamePerfume } from '../lib/perfume.ts'
import {
  addPerfume,
  addToCollection,
  findInCatalog,
  listCollection,
  type CatalogPerfume,
} from '../services/collection.ts'

const t = es.photo

type Step =
  | { name: 'photo'; error?: string }
  | { name: 'analyzing'; message: string }
  // Candidatos de "Buscar con IA"; reading es lo que se había leído antes, si hubo
  | { name: 'candidates'; list: Candidate[]; reading?: LabelReading }
  | { name: 'owned'; reading: LabelReading; itemId: string }
  // Ya está en el catálogo: se pregunta antes de agregarlo
  | { name: 'confirm'; reading: LabelReading; found: CatalogPerfume[] }
  // reading vacío = carga manual
  | { name: 'form'; reading?: LabelReading }

/** Agregar perfume: foto → la IA completa el formulario → el usuario revisa y guarda. */
export function AddPerfumePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>({ name: 'photo' })

  // Si no se puede cargar, no pasa nada: la base igual rechaza el repetido al guardar
  const owned = useLoad(listCollection)?.data

  const [photo, setPhoto] = useState('')
  // Se guarda la última foto para buscar con IA sin tener que sacarla de nuevo
  const [file, setFile] = useState<File>()
  // Cada paso empieza desde arriba: en el celular la pantalla podía quedar scrolleada
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [step.name])

  // Gira a mano en el dispositivo: no gasta cuota de la IA
  async function rotate() {
    setPhoto(await cropPhoto(photo.split(',')[1], [], 90))
  }

  function restart() {
    setPhoto('')
    setFile(undefined)
    setStep({ name: 'photo' })
  }

  async function search(picked: File, reading?: LabelReading) {
    setFile(picked)
    setPhoto('')
    setStep({ name: 'analyzing', message: t.searching })
    const result = await searchPerfume(picked).catch(() => ({
      error: t.errors.generic,
    }))
    if (!('data' in result)) {
      setStep({ name: 'photo', error: result.error })
      return
    }
    setPhoto(result.photo)
    setStep({ name: 'candidates', list: result.data, reading })
  }

  async function analyze(picked: File) {
    setFile(picked)
    setPhoto('')
    setStep({ name: 'analyzing', message: t.analyzing })
    // Si algo falla, se vuelve a la foto: la carga manual sigue disponible
    const result = await readLabel(picked).catch(() => ({ error: t.errors.generic }))
    if (!('data' in result)) {
      setStep({ name: 'photo', error: result.error })
      return
    }
    setPhoto(result.photo)
    // Avisar ya, antes de mostrar el formulario
    // Si vino del botón "+", la colección puede no haber llegado todavía
    const mine = owned ?? (await listCollection().catch(() => []))
    const match = mine.find((item) => isSamePerfume(result.data, item.perfumes))
    if (match) {
      setStep({ name: 'owned', reading: result.data, itemId: match.id })
      return
    }
    // Si la búsqueda falla, se sigue con el formulario: no se pierde la lectura
    const found = await findInCatalog(result.data).catch(() => [])
    setStep(
      found.length
        ? { name: 'confirm', reading: result.data, found }
        : { name: 'form', reading: result.data },
    )
  }

  // Foto sacada desde el botón "+": se analiza sola, una única vez
  const location = useLocation()
  const fromMenu = (location.state as { photo?: File } | null)?.photo
  const handled = useRef<File>(undefined)
  useEffect(() => {
    if (!fromMenu || handled.current === fromMenu) return
    handled.current = fromMenu
    // Se borra del historial para que recargar no vuelva a gastar una lectura
    void navigate('.', { replace: true, state: null })
    void analyze(fromMenu)
    // "analyze" se crea en cada render; solo importa que llegue otra foto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromMenu])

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
          <SearchCard file={file} onSearch={search} />
        </>
      )}

      {step.name === 'analyzing' && <Analyzing message={step.message} />}

      {photo && (step.name === 'owned' || step.name === 'form') && (
        <ResultPhoto photo={photo} onRotate={rotate} />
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
          <button className="button-secondary" type="button" onClick={restart}>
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

      {step.name === 'confirm' && (
        <ConfirmPerfume
          candidates={step.found}
          photo={photo}
          onRotate={rotate}
          onYes={async (index) => {
            const error = await addToCollection(step.found[index].id)
            if (!error) await navigate('/')
            return error
          }}
          onManual={() => setStep({ name: 'form', reading: step.reading })}
          onSearch={file && (() => search(file, step.reading))}
        />
      )}

      {step.name === 'candidates' && (
        <ConfirmPerfume
          candidates={step.list.map((candidate) => ({
            ...candidate,
            notice: owned?.some((item) => isSamePerfume(candidate, item.perfumes))
              ? t.owned
              : undefined,
          }))}
          photo={photo}
          onRotate={rotate}
          onYes={async (index) => {
            const values = { ...step.list[index], nota_personal: '' }
            const error = await addPerfume(values, 'estimado_ia')
            if (!error) await navigate('/')
            return error
          }}
          onManual={() => setStep({ name: 'form', reading: step.reading })}
        />
      )}

      {step.name === 'form' && (
        <>
          {step.reading && (
            <>
              <p className="card">{t.review}</p>
              <PhotosLink marca={step.reading.marca} nombre={step.reading.nombre} />
            </>
          )}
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
          {file && (
            <button
              className="link-button"
              type="button"
              onClick={() => search(file, step.reading)}
            >
              {t.notThis}
            </button>
          )}
          <button className="link-button" type="button" onClick={restart}>
            {t.retry}
          </button>
        </>
      )}
    </main>
  )
}
