import { ArrowDown, Plus, RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import { BackLink } from '../components/BackLink.tsx'
import { IntensityBar } from '../components/IntensityBar.tsx'
import { PerfumeArt } from '../components/PerfumeArt.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { bestPairs, rateLayering, type Rating } from '../lib/layering.ts'
import { formatAccords, matchesSearch, lookOf, photoOf } from '../lib/perfume.ts'
import { climateOf } from '../lib/recommendation.ts'
import { layeringSprays } from '../lib/sprays.ts'
import { listCollection, type CollectionItem } from '../services/collection.ts'
import { getLocation } from '../services/profile.ts'
import { getWeather } from '../services/weather/index.ts'

const t = es.combine
const perfumeOf = (item: CollectionItem) => item.perfumes

async function loadCombine() {
  const temperature = async () => {
    const city = await getLocation()
    return city ? (await getWeather(city)).temperature : undefined
  }
  const [items, degrees] = await Promise.all([
    listCollection(),
    temperature().catch(() => undefined), // el clima solo ajusta las cantidades
  ])
  return { items, degrees }
}

function Art({ item }: { item: CollectionItem }) {
  return (
    <PerfumeArt
      photo={photoOf(item, prefersDrawings())}
      family={item.perfumes.familias[0]}
      seed={item.perfumes.marca}
      {...lookOf(item)}
    />
  )
}

/** Combinar: se eligen dos perfumes y se explica si van juntos y cómo ponerlos. */
export function CombinePage() {
  const state = useLoad(loadCombine)
  const [params, setParams] = useSearchParams()
  const [active, setActive] = useState(0) // qué lugar se está eligiendo
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const location = useLocation()
  const data = state?.data
  const items = useMemo(() => data?.items ?? [], [data])
  // Compara todas las parejas: con cientos de perfumes, solo cuando cambia la colección
  const best = useMemo(() => bestPairs(items, perfumeOf), [items])
  // La elección vive en la dirección: al volver desde otra pantalla se conserva
  const picks = ['a', 'b'].map((key) => items.find((i) => i.id === params.get(key)))
  const [first, second] = picks
  const rating = first && second && rateLayering(first, second, perfumeOf)

  // Salir de la lista suma un paso al historial (así "Volver" regresa a ella);
  // los cambios siguientes lo reemplazan
  function choose(a?: string, b?: string) {
    const fromList = !params.size || !!location.state?.fromList
    if (!a && !b && location.state?.fromList) void navigate(-1)
    else
      setParams(
        { ...(a && { a }), ...(b && { b }) },
        { replace: params.size > 0, state: { fromList } },
      )
    setQuery('')
    window.scrollTo(0, 0)
  }

  function pick(item: CollectionItem) {
    const next = [first?.id, second?.id]
    next[picks[active] ? 1 - active : active] = item.id
    choose(next[0], next[1])
    setActive(next[0] ? 1 : 0)
  }

  function clear(slot: number) {
    setActive(slot)
    if (slot === 0) choose(undefined, second?.id)
    else choose(first?.id, undefined)
  }

  // Con uno elegido, los demás salen ordenados del que mejor combina al peor
  const chosen = first ?? second
  const options = items
    .filter(
      (item) => item !== first && item !== second && matchesSearch(item.perfumes, query),
    )
    .map((item) => ({
      item,
      rating: chosen && rateLayering(chosen, item, perfumeOf),
    }))
    .sort((x, y) => (y.rating?.score ?? 0) - (x.rating?.score ?? 0))
  const ideas = chosen ? [] : best

  return (
    <main className="screen combine">
      <BackLink to="/" />
      <h1>{t.title}</h1>
      <p className="combine__lead">{t.lead}</p>
      {!state && <Skeleton />}
      {state?.failed && <p role="alert">{es.perfume.errors.load}</p>}

      {state?.data && items.length < 2 && (
        <div className="card combine__empty">
          <p>{t.needTwo}</p>
          <Link className="button-primary" to="/agregar">
            {t.add}
          </Link>
        </div>
      )}

      {items.length >= 2 && (
        <>
          <div className="combine__slots">
            {picks.map((item, slot) =>
              item ? (
                <button
                  type="button"
                  className="combine__slot"
                  key={slot}
                  onClick={() => clear(slot)}
                  aria-label={t.change(item.perfumes.nombre)}
                >
                  <Art item={item} />
                  <strong>{item.perfumes.nombre}</strong>
                  <small>{item.perfumes.marca}</small>
                  <IntensityBar intensity={item.perfumes.intensidad} />
                  <span className="combine__change">
                    <RefreshCw aria-hidden="true" /> {t.swap}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  className="combine__slot combine__slot--empty"
                  key={slot}
                  aria-pressed={active === slot}
                  onClick={() => setActive(slot)}
                >
                  <Plus aria-hidden="true" />
                  <span>{t.slots[slot]}</span>
                </button>
              ),
            )}
          </div>

          {rating ? (
            <Result rating={rating} degrees={state?.data?.degrees} />
          ) : (
            <>
              {ideas.length > 0 && (
                <section>
                  <h2>{t.ideas}</h2>
                  <ul className="combine__list">
                    {ideas.map((idea) => (
                      <li key={idea.base.id + idea.top.id}>
                        <button
                          type="button"
                          className="combine__row"
                          onClick={() => choose(idea.base.id, idea.top.id)}
                        >
                          <span className="combine__duo">
                            <Art item={idea.base} />
                            <Art item={idea.top} />
                          </span>
                          <span className="combine__names">
                            {idea.base.perfumes.nombre} + {idea.top.perfumes.nombre}
                          </span>
                          <span className="combine__badge" data-level={idea.level}>
                            {t.levels[idea.level].badge}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <section>
                <h2>{chosen ? t.pickSecond : t.pickFirst}</h2>
                <input
                  className="input combine__search"
                  type="search"
                  aria-label={es.collection.search}
                  placeholder={es.collection.search}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
                {options.length === 0 && <p>{es.collection.noResults}</p>}
                <ul className="combine__list">
                  {options.map(({ item, rating }) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="combine__row"
                        onClick={() => pick(item)}
                      >
                        <Art item={item} />
                        <span className="combine__names">
                          {item.perfumes.nombre}
                          <small>{item.perfumes.marca}</small>
                        </span>
                        {rating && (
                          <span className="combine__badge" data-level={rating.level}>
                            {t.levels[rating.level].badge}
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </>
      )}

      <details className="card combine__help">
        <summary>{t.helpTitle}</summary>
        <ul>
          {t.help.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </details>
    </main>
  )
}

type ResultProps = { rating: Rating<CollectionItem>; degrees?: number }

/** El veredicto, el porqué y los pasos para ponérselos. */
function Result({ rating, degrees }: ResultProps) {
  const { base, top, level, shared, families, sameWeight } = rating
  const sprays = layeringSprays(
    { ...base.perfumes, proyeccion: base.proyeccion },
    { ...top.perfumes, proyeccion: top.proyeccion },
    climateOf(degrees),
    'diario',
  )
  const reasons = [
    sameWeight
      ? t.why.sameWeight
      : t.why.weights(base.perfumes.nombre, top.perfumes.nombre),
    shared.length
      ? t.why.accords(formatAccords(shared).replace(/\.$/, ''))
      : families.length
        ? t.why.families(
            families.map((f) => es.perfume.familyNames[f].toLowerCase()).join(', '),
          )
        : t.why.nothing,
  ]
  // Si no conviene, solo se dice por qué: el resto confundiría
  if (level === 'evitar') reasons.splice(0, reasons.length, t.why.heavy)

  return (
    <div className="combine__result" aria-live="polite">
      <section className="card combine__verdict" data-level={level}>
        <h2>{t.levels[level].title}</h2>
        <span className="combine__meter" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </span>
        <ul>
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </section>

      {level !== 'evitar' && (
        <section className="card">
          <h2>{t.howTitle}</h2>
          <ol className="combine__steps">
            <li>
              <Art item={base} />
              <p>
                <strong>{t.step.base(sprays.base)}</strong>
                {t.step.baseWhere(base.perfumes.nombre)}
              </p>
            </li>
            <li className="combine__wait">
              <ArrowDown aria-hidden="true" />
              {t.step.wait}
            </li>
            <li>
              <Art item={top} />
              <p>
                <strong>{t.step.top(sprays.top)}</strong>
                {t.step.topWhere(top.perfumes.nombre)}
              </p>
            </li>
          </ol>
          <Link className="button-secondary" to="/atomizar">
            {es.today.where}
          </Link>
        </section>
      )}
    </div>
  )
}
