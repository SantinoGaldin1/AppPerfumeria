// Agregar, ver y editar un perfume.
import { Link, useNavigate, useParams } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { IntensityBar } from '../components/IntensityBar.tsx'
import { PerfumeForm } from '../components/PerfumeForm.tsx'
import { useLoad } from '../components/useLoad.ts'
import { useSession } from '../components/useSession.ts'
import { es } from '../i18n/es.ts'
import { addPerfume, getItem, removeItem, updateItem } from '../services/collection.ts'

const t = es.perfume

export function AddPerfumePage() {
  const navigate = useNavigate()

  return (
    <main className="screen">
      <h1>{t.addTitle}</h1>
      <PerfumeForm
        canEditPerfume
        onSubmit={async (values) => {
          const error = await addPerfume(values)
          if (!error) await navigate('/')
          return error
        }}
      />
    </main>
  )
}

/** Carga el perfume de la URL y muestra los estados comunes a detalle y edición. */
function useItem() {
  const { id = '' } = useParams()
  const state = useLoad(() => getItem(id), id)

  let message: string | undefined
  if (!state) message = es.auth.loading
  else if (state.failed) message = t.errors.load
  else if (!state.data) message = t.errors.notFound

  const fallback = message && (
    <main className="screen">
      <p role="status">{message}</p>
      <Link to="/">{t.back}</Link>
    </main>
  )
  return { item: state?.data, fallback }
}

export function PerfumeDetailPage() {
  const { item, fallback } = useItem()
  const navigate = useNavigate()
  if (!item) return fallback

  const perfume = item.perfumes

  async function handleRemove() {
    if (!window.confirm(t.confirmRemove)) return
    try {
      await removeItem(item!.id)
      await navigate('/')
    } catch {
      window.alert(es.auth.errors.generic)
    }
  }

  return (
    <main className="screen">
      <Link to="/">← {t.back}</Link>
      <header className="detail__header" data-family={perfume.familias[0]}>
        <BottleIllustration />
        <p className="perfume-card__brand">{perfume.marca}</p>
        <h1>{perfume.nombre}</h1>
        <p>{perfume.concentracion}</p>
      </header>
      <dl className="card detail">
        <dt>{t.intensity}</dt>
        <dd>
          <IntensityBar intensity={perfume.intensidad} />
        </dd>
        <dt>{t.families}</dt>
        <dd>{perfume.familias.map((family) => t.familyNames[family]).join(', ')}</dd>
        {perfume.acordes.length > 0 && (
          <>
            <dt>{t.accords}</dt>
            <dd>{perfume.acordes.join(', ')}</dd>
          </>
        )}
        {item.nota_personal && (
          <>
            <dt>{t.note}</dt>
            <dd>{item.nota_personal}</dd>
          </>
        )}
      </dl>
      <Link className="button-primary" to="editar">
        {t.edit}
      </Link>
      <button className="button-secondary" type="button" onClick={handleRemove}>
        {t.remove}
      </button>
    </main>
  )
}

export function EditPerfumePage() {
  const { item, fallback } = useItem()
  const session = useSession()
  const navigate = useNavigate()
  if (!item || !session) return fallback

  // Misma regla que la política RLS: propio y sin verificar
  const canEditPerfume =
    item.perfumes.creado_por === session.user.id && item.perfumes.estado !== 'verificado'

  return (
    <main className="screen">
      <Link to={`/perfume/${item.id}`}>← {t.back}</Link>
      <h1>{t.editTitle}</h1>
      <PerfumeForm
        item={item}
        canEditPerfume={canEditPerfume}
        onSubmit={async (values) => {
          const error = await updateItem(item, values, canEditPerfume)
          if (!error) await navigate(`/perfume/${item.id}`)
          return error
        }}
      />
    </main>
  )
}
