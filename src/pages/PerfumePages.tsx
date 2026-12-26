// Ver y editar un perfume.
import { formatAccords, lookOf, photoOf } from '../lib/perfume.ts'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArtChoice } from '../components/ArtChoice.tsx'
import { BackLink } from '../components/BackLink.tsx'
import { BottleDetails } from '../components/BottleDetails.tsx'
import { ConfirmButton } from '../components/ConfirmButton.tsx'
import { CorrectionForm } from '../components/CorrectionForm.tsx'
import { LookPicker } from '../components/LookPicker.tsx'
import { IntensityBar } from '../components/IntensityBar.tsx'
import { PerfumeForm } from '../components/PerfumeForm.tsx'
import { PerfumeArt } from '../components/PerfumeArt.tsx'
import { PhotoButton } from '../components/PhotoButton.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { UseButton } from '../components/UseButton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { useSession } from '../components/useSession.ts'
import { es } from '../i18n/es.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { getItem, removeItem, saveBottle, updateItem } from '../services/collection.ts'

const t = es.perfume

/** Carga el perfume de la URL y muestra los estados comunes a detalle y edición. */
function useItem() {
  const { id = '' } = useParams()
  const state = useLoad(() => getItem(id), id)

  if (!state) {
    const loading = (
      <main className="screen">
        <Skeleton />
      </main>
    )
    return { item: undefined, fallback: loading }
  }

  let message: string | undefined
  if (state.failed) message = t.errors.load
  else if (!state.data) message = t.errors.notFound

  const fallback = message && (
    <main className="screen">
      <p role="status">{message}</p>
      <BackLink to="/" />
    </main>
  )
  return { item: state?.data, fallback }
}

export function PerfumeDetailPage() {
  const { item, fallback } = useItem()
  const navigate = useNavigate()
  const [failed, setFailed] = useState(false)
  if (!item) return fallback

  const perfume = item.perfumes

  async function handleRemove() {
    setFailed(false)
    try {
      await removeItem(item!.id)
      await navigate('/')
    } catch {
      setFailed(true)
    }
  }

  return (
    <main className="screen">
      <BackLink to="/" />
      <header className="detail__header">
        <PerfumeArt
          photo={photoOf(item, prefersDrawings())}
          family={perfume.familias[0]}
          seed={perfume.marca}
          {...lookOf(item)}
        />
        <p className="perfume-card__brand">{perfume.marca}</p>
        <h1>{perfume.nombre}</h1>
        <p>{perfume.concentracion}</p>
        {item.dupe_de && (item.es_dupe || item.no_original) && (
          <p>{es.bottle.reference(item.es_dupe === true, item.dupe_de)}</p>
        )}
      </header>
      <PhotoButton itemId={item.id} photo={item.foto} />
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
            <dd>{formatAccords(perfume.acordes)}</dd>
          </>
        )}
        {item.nota_personal && (
          <>
            <dt>{t.note}</dt>
            <dd>{item.nota_personal}</dd>
          </>
        )}
      </dl>
      <BottleDetails item={item} />
      {item.foto && (
        <ArtChoice
          drawing={item.ver_dibujo ?? prefersDrawings()}
          onChange={(ver_dibujo) => {
            setFailed(false)
            saveBottle(item.id, { ver_dibujo }).catch(() => setFailed(true))
          }}
        />
      )}
      <LookPicker
        seed={perfume.marca}
        family={perfume.familias[0]}
        value={{ forma: item.forma ?? '', color: item.color ?? '' }}
        onChange={(look) => {
          setFailed(false)
          saveBottle(item.id, {
            forma: (look.forma || null) as typeof item.forma,
            color: (look.color || null) as typeof item.color,
          }).catch(() => setFailed(true))
        }}
      />
      <CorrectionForm item={item} />
      {/* Las acciones juntas; "Lo uso hoy" es la principal */}
      <Link className="button-secondary" to="editar">
        {t.edit}
      </Link>
      <UseButton perfumeId={perfume.id} />
      <ConfirmButton
        className="button-secondary"
        question={t.confirmRemove}
        confirm={t.remove}
        onConfirm={handleRemove}
      >
        {t.remove}
      </ConfirmButton>
      {failed && (
        <p className="auth__error" role="alert">
          {es.auth.errors.generic}
        </p>
      )}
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
      <BackLink to={`/perfume/${item.id}`} />
      <h1>{t.editTitle}</h1>
      <PerfumeForm
        // Al editar el catálogo se muestran sus datos, no la corrección propia
        item={{ ...item, perfumes: { ...item.perfumes, ...item.original } }}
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
