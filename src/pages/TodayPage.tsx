import {
  ChevronDown,
  Droplets,
  PersonStanding,
  RefreshCw,
  Shuffle,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { LayeringSteps } from '../components/LayeringSteps.tsx'
import { PerfumeArt } from '../components/PerfumeArt.tsx'
import { SkyIcon } from '../components/SkyIcon.tsx'
import { SprayZones } from '../components/SprayZones.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { UseButton } from '../components/UseButton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { isRecent, localDate } from '../lib/diary.ts'
import { suggestLayering } from '../lib/layering.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { formatAccords, lookOf, photoOf } from '../lib/perfume.ts'
import {
  climateOf,
  feedbackPoints,
  isNight,
  OCCASIONS,
  opinionKey,
  rankPerfumes,
  skyOf,
  suits,
  type Occasion,
} from '../lib/recommendation.ts'
import { layeringSprays, spraysFor, sprayZones, type Presence } from '../lib/sprays.ts'
import { listCollection } from '../services/collection.ts'
import { addUse, listUses } from '../services/diary.ts'
import { listOpinions, rate } from '../services/feedback.ts'
import { getLocation } from '../services/profile.ts'
import { getWeather } from '../services/weather/index.ts'

const t = es.today

// "Diario" se elige como Ahora (clima y hora actuales) o Noche, para adelantarse
const CHOICES = [
  'ahora',
  'noche',
  ...OCCASIONS.filter((name) => name !== 'diario'),
] as const
type Choice = 'ahora' | 'noche' | Exclude<Occasion, 'diario'>

/** El clima es opcional: si falla, la recomendación sigue funcionando. */
async function loadWeather() {
  try {
    const city = await getLocation()
    return city && { city: city.name, ...(await getWeather(city)) }
  } catch {
    return null
  }
}

async function loadToday() {
  const [items, weather, uses, opinions] = await Promise.all([
    listCollection(),
    loadWeather(),
    listUses().catch(() => []), // sin Diario igual se recomienda
    listOpinions().catch(() => []),
  ])
  return { items, weather, uses, opinions }
}

/** Hoy: el perfume recomendado según el clima, la hora y la ocasión. */
export function TodayPage() {
  const state = useLoad(loadToday)
  const [picked, setChoice] = useState<Choice>('ahora')
  const [skip, setSkip] = useState(0) // cuántas veces se pidió otra sugerencia
  const [presence, setPresence] = useState<Presence>('normal')

  const now = new Date()
  // Número de día en la hora local: cambia a medianoche
  const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000)
  const { items = [], weather, uses = [], opinions = [] } = state?.data ?? {}
  const [message, setMessage] = useState('')
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const today = localDate(now)
  const recent = new Set(
    uses
      .filter((use) => isRecent(use.fecha, today))
      .flatMap((use) => [use.perfumes.id, use.encima?.id ?? use.perfumes.id]),
  )
  const sky = weather ? skyOf(weather.code) : undefined
  const nightNow = isNight(now.getHours())
  // De noche, "Noche" sería lo mismo que "Ahora": no se muestra
  const choice = picked === 'noche' && nightNow ? 'ahora' : picked
  const occasion: Occasion = choice === 'ahora' || choice === 'noche' ? 'diario' : choice
  const night = choice === 'noche' || nightNow
  // Pidiendo la noche desde el día, vale el pronóstico y no la temperatura de ahora
  const forecast = night && !nightNow ? weather?.evening : undefined
  const context = {
    temperature: forecast ?? weather?.temperature,
    rain: sky === 'lluvia' || sky === 'tormenta',
    night,
    occasion,
  }
  const ranked = rankPerfumes(
    items,
    (item) => ({
      ...item.perfumes,
      recentlyUsed: recent.has(item.perfumes.id),
      feedback: feedbackPoints(opinions, item.perfumes.id, context),
    }),
    context,
    day,
  )
  const pick = ranked[skip % (ranked.length || 1)]
  const climate = climateOf(context.temperature)
  const layering = pick && suggestLayering(pick, ranked, (item) => item.perfumes)
  const bottle = (item: (typeof items)[number]) => ({
    ...item.perfumes,
    proyeccion: item.proyeccion,
  })
  const family = pick?.perfumes.familias[0]
  const dose = pick ? spraysFor(bottle(pick), climate, occasion, presence) : 0
  const sprays =
    layering &&
    layeringSprays(
      bottle(layering.base),
      bottle(layering.top),
      climate,
      occasion,
      presence,
    )

  // "Lo usé" desde la notificación: llega como /hoy?usar=<perfume>
  const toUse = pathname === '/hoy' ? new URLSearchParams(search).get('usar') : null
  const owned = items.find((item) => item.perfumes.id === toUse)
  useEffect(() => {
    if (!owned) return
    void navigate('/hoy', { replace: true })
    addUse(owned.perfumes.id).then(
      () => setMessage(t.used(owned.perfumes.nombre)),
      () => setMessage(es.auth.errors.generic),
    )
  }, [owned, navigate])

  const situation = { ocasion: opinionKey(context), clima: climate ?? 'sin_dato' }
  const opinion =
    pick &&
    opinions.find(
      (o) =>
        o.perfume_id === pick.perfumes.id &&
        o.ocasion === situation.ocasion &&
        o.clima === situation.clima,
    )

  async function giveOpinion(gusta: boolean) {
    try {
      await rate({ perfume_id: pick.perfumes.id, ...situation, gusta })
      setSkip(0)
      setMessage(gusta ? t.liked : t.disliked)
    } catch {
      setMessage(es.auth.errors.generic)
    }
  }

  return (
    <main className="screen">
      <ScreenTitle title={es.nav.today} />
      <p className="today__date">
        {now.toLocaleDateString('es-AR', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })}
      </p>
      {!state && <Skeleton />}
      {state?.failed && <p role="alert">{es.perfume.errors.load}</p>}

      {state?.data && (
        <>
          {weather && sky ? (
            <section className="card today__weather">
              <SkyIcon code={weather.code} night={nightNow} />
              <strong>{Math.round(weather.temperature)}°</strong>
              <div>
                <b>{t.sky[sky]}</b>
                <small>{weather.city.split(',')[0]}</small>
                <small>{t.range(Math.round(weather.min), Math.round(weather.max))}</small>
              </div>
            </section>
          ) : (
            <p className="today__date">
              {t.noWeather} <Link to="/perfil">{t.addLocation}</Link>
            </p>
          )}

          <div className="filters" role="group" aria-label={t.occasionLabel}>
            {CHOICES.filter((name) => name !== 'noche' || !nightNow).map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={choice === name}
                onClick={() => {
                  setChoice(name)
                  setSkip(0)
                }}
              >
                {t.occasions[name]}
              </button>
            ))}
          </div>

          {forecast !== undefined && (
            <p className="today__date" role="status">
              {t.forecast(Math.round(forecast))}
            </p>
          )}

          {!pick ? (
            <div className="empty">
              <BottleIllustration />
              <p>{t.empty}</p>
              <Link className="button-primary" to="/agregar">
                {es.collection.addFirst}
              </Link>
            </div>
          ) : (
            <>
              {!suits(pick.perfumes, context) && (
                <p className="today__date" role="status">
                  {t.noMatch}
                </p>
              )}
              {/* Todo lo del perfume elegido en una sola tarjeta */}
              <section className="card today__pick" aria-live="polite">
                <h2 className="today__badge">
                  <Sparkles aria-hidden="true" /> {t.title}
                </h2>
                <Link className="today__perfume" to={`/perfume/${pick.id}`}>
                  <PerfumeArt
                    photo={photoOf(pick, prefersDrawings())}
                    family={pick.perfumes.familias[0]}
                    seed={pick.perfumes.marca}
                    {...lookOf(pick)}
                    glow
                  />
                  <span className="today__brand">{pick.perfumes.marca}</span>
                  <strong className="today__name">{pick.perfumes.nombre}</strong>
                </Link>
                <p>
                  {t.reason(
                    climate ? t.climateWhy[climate] : t.noClimate,
                    family ? t.familyWhy[family] : '',
                  )}
                </p>
                {pick.duracion === 'corta' && <p>{es.bottle.shortTip}</p>}

                <p className="today__dose">
                  <Droplets aria-hidden="true" /> <b>{t.times(dose)}</b>
                </p>
                <div className="segmented" role="group" aria-label={t.presenceLabel}>
                  {(['tranquila', 'normal', 'presencia'] as const).map((name) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={presence === name}
                      onClick={() => setPresence(name)}
                    >
                      {t.presence[name]}
                    </button>
                  ))}
                </div>
                <SprayZones zones={sprayZones(dose)} />
                <Link className="button-secondary today__button" to="/atomizar">
                  <PersonStanding aria-hidden="true" /> {t.seeBody}
                </Link>
                <UseButton perfumeId={pick.perfumes.id} />
              </section>

              <div className="today__opinion" role="group" aria-label={t.opinionLabel}>
                <button
                  type="button"
                  aria-label={t.like}
                  aria-pressed={opinion?.gusta === true}
                  onClick={() => giveOpinion(true)}
                >
                  <ThumbsUp aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={t.dislike}
                  aria-pressed={opinion?.gusta === false}
                  onClick={() => giveOpinion(false)}
                >
                  <ThumbsDown aria-hidden="true" />
                </button>
                {ranked.length > 1 && (
                  <button type="button" onClick={() => setSkip(skip + 1)}>
                    <RefreshCw aria-hidden="true" /> {t.another}
                  </button>
                )}
              </div>
              {message && (
                <p className="today__date" role="status">
                  {message}
                </p>
              )}

              {/* La combinación queda plegada: se abre si interesa */}
              {layering && sprays && (
                <details className="card today__layering">
                  <summary>
                    <span>
                      <b>{t.layering.title}</b>
                      <small>
                        {layering.base.perfumes.nombre} + {layering.top.perfumes.nombre}
                      </small>
                    </span>
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <LayeringSteps
                    base={layering.base}
                    top={layering.top}
                    sprays={sprays}
                  />
                  {layering.shared.length > 0 && (
                    <p>
                      {t.layering.shared} {formatAccords(layering.shared)}
                    </p>
                  )}
                  <UseButton
                    perfumeId={layering.base.perfumes.id}
                    topId={layering.top.perfumes.id}
                  />
                  <Link
                    className="button-secondary today__button"
                    to={`/combinar?a=${layering.base.id}&b=${layering.top.id}`}
                  >
                    <Shuffle aria-hidden="true" /> {t.layering.open}
                  </Link>
                </details>
              )}
            </>
          )}
        </>
      )}
    </main>
  )
}
