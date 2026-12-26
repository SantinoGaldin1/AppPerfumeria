import { Image } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ArtChoice } from '../components/ArtChoice.tsx'
import { Analyzing } from '../components/Analyzing.tsx'
import { ConfirmPerfume } from '../components/ConfirmPerfume.tsx'
import { NameSearch } from '../components/NameSearch.tsx'
import { PhotoEditor } from '../components/PhotoEditor.tsx'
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
  searchByName,
  searchPerfume,
  type Candidate,
  type LabelReading,
} from '../services/ai/index.ts'
import { isSamePerfume } from '../lib/perfume.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import {
  addPerfume,
  addToList,
  findInCatalog,
  listCollection,
  type CatalogPerfume,
} from '../services/collection.ts'

const t = es.photo

type Step =
  | { name: 'photo'; error?: string }
  | { name: 'analyzing'; message: string }
  // Candidatos de "Buscar con IA"; reading es lo que se había leído antes, si hubo,
  // y typed el nombre escrito cuando se buscó sin foto
  | { name: 'candidates'; list: Candidate[]; reading?: LabelReading; typed?: string }
  | { name: 'owned'; reading: LabelReading; itemId: string }
  // Ya está en el catálogo: se pregunta antes de agregarlo
  | { name: 'confirm'; reading?: LabelReading; found: CatalogPerfume[] }
  // reading vacío = carga manual
  | { name: 'form'; reading?: LabelReading; typed?: string }

/** Agregar perfume: foto → la IA completa el formulario → el usuario revisa y guarda. */
export function AddPerfumePage() {
  const navigate = useNavigate()
  // Desde la Wishlist se llega con ?lista=wishlist: todo se guarda allá
  const wish = useSearchParams()[0].get('lista') === 'wishlist'
  const list = wish ? 'deseados' : 'coleccion'
  const after = wish ? '/wishlist' : '/'
  const [step, setStep] = useState<Step>({ name: 'photo' })

  // Si no se puede cargar, no pasa nada: la base igual rechaza el repetido al guardar
  const owned = useLoad(listCollection)?.data

  const [photo, setPhoto] = useState('')
  // Foto o dibujo para este perfume; null mientras no se toque
  const [drawing, setDrawing] = useState<boolean | null>(null)
  // Se guarda la última foto para buscar con IA sin tener que sacarla de nuevo
  const [file, setFile] = useState<File>()
  // En la carga manual: la foto elegida que se está encuadrando (no usa la IA)
  const [picked, setPicked] = useState<Blob>()

  function pickPhoto(event: ChangeEvent<HTMLInputElement>) {
    setPicked(event.target.files?.[0])
    event.target.value = ''
  }
  // Cada paso empieza desde arriba: en el celular la pantalla podía quedar scrolleada
  const screen = useRef<HTMLElement>(null)
  useEffect(() => {
    // Sin scrollIntoView: eso metía el título debajo de la isla dinámica
    screen.current?.parentElement?.scrollTo(0, 0)
    window.scrollTo(0, 0)
  }, [step.name])

  // La Wishlist no guarda foto: ahí no se ofrece quitar el fondo
  const editPhoto = wish ? undefined : setPhoto

  // Gira a mano en el dispositivo: no gasta cuota de la IA
  async function rotate() {
    setPhoto(await cropPhoto(photo, [], 90))
  }

  const artChoice = photo && !wish && (
    <ArtChoice drawing={drawing ?? prefersDrawings()} onChange={setDrawing} />
  )

  function restart() {
    setDrawing(null)
    setPhoto('')
    setFile(undefined)
    setStep({ name: 'photo' })
  }

  async function search(picked: File, reading?: LabelReading) {
    setDrawing(null)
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

  async function searchName(query: string) {
    setFile(undefined)
    setPhoto('')
    setStep({ name: 'analyzing', message: t.searching })
    const result = await searchByName(query).catch(() => ({ error: t.errors.generic }))
    setStep(
      'data' in result
        ? { name: 'candidates', list: result.data, typed: query }
        : { name: 'photo', error: result.error },
    )
  }

  const nameSearch = (
    <NameSearch
      onPick={(perfume) => setStep({ name: 'confirm', found: [perfume] })}
      onAi={searchName}
    />
  )

  async function analyze(picked: File) {
    setDrawing(null)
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
    const match = owned?.find((item) => isSamePerfume(result.data, item.perfumes))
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

  return (
    <main className="screen" ref={screen}>
      <h1>{wish ? es.wishlist.add : es.perfume.addTitle}</h1>

      {step.name === 'photo' && (
        <>
          {step.error && (
            <p className="auth__error" role="alert">
              {step.error}
            </p>
          )}
          {/* En la Wishlist no se suele tener el frasco: el nombre va primero */}
          {wish && nameSearch}
          <PhotoPicker onPick={analyze} />
          {!wish && nameSearch}
          {!wish && (
            <Link className="button-secondary" to="/agregar-varios">
              {es.many.open}
            </Link>
          )}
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
        <ResultPhoto
          photo={photo}
          onRotate={rotate}
          onEdit={step.name === 'form' ? editPhoto : undefined}
        />
      )}

      {step.name === 'form' && artChoice}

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
          artChoice={artChoice}
          candidates={step.found}
          photo={photo}
          onRotate={rotate}
          onEdit={editPhoto}
          onYes={async (index) => {
            // Lo que la IA vio en la foto sirve de dibujo para este frasco
            const error = await addToList(step.found[index].id, '', list, photo, {
              ...step.reading,
              ver_dibujo: drawing,
            })
            if (!error) await navigate(after)
            return error
          }}
          onManual={() => setStep({ name: 'form', reading: step.reading })}
          onSearch={file && (() => search(file, step.reading))}
        />
      )}

      {step.name === 'candidates' && (
        <ConfirmPerfume
          artChoice={artChoice}
          candidates={step.list.map((candidate) => ({
            ...candidate,
            notice: owned?.some((item) => isSamePerfume(candidate, item.perfumes))
              ? t.owned
              : undefined,
          }))}
          photo={photo}
          onRotate={rotate}
          onEdit={editPhoto}
          onYes={async (index) => {
            const values = { ...step.list[index], nota_personal: '' }
            const error = await addPerfume(values, 'estimado_ia', list, photo, drawing)
            if (!error) await navigate(after)
            return error
          }}
          onManual={() =>
            setStep({ name: 'form', reading: step.reading, typed: step.typed })
          }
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
          {!file && !wish && (
            <label className="button-secondary photo__button">
              <Image aria-hidden="true" />
              {photo ? es.perfume.changePhoto : es.perfume.addPhoto}
              <input type="file" accept="image/*" onChange={pickPhoto} />
            </label>
          )}
          {picked && (
            <PhotoEditor
              cutout
              source={picked}
              onSave={async (edited) => setPhoto(edited)}
              onClose={() => setPicked(undefined)}
            />
          )}
          <PerfumeForm
            canEditPerfume
            owned={owned}
            defaults={step.reading ?? (step.typed ? { nombre: step.typed } : undefined)}
            onSubmit={async (values) => {
              const source = step.reading ? 'estimado_ia' : 'editado_por_usuario'
              const error = await addPerfume(values, source, list, photo, drawing)
              if (!error) await navigate(after)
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
          {file && (
            <button className="link-button" type="button" onClick={restart}>
              {t.retry}
            </button>
          )}
        </>
      )}
    </main>
  )
}
