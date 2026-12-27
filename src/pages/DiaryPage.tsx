import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { Calendar } from '../components/Calendar.tsx'
import { FamilyFilter } from '../components/FamilyFilter.tsx'
import { lookOf, photoOf } from '../lib/perfume.ts'
import { PerfumeArt } from '../components/PerfumeArt.tsx'
import { RecordSheet } from '../components/RecordSheet.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { localDate, mostUsed } from '../lib/diary.ts'
import { FAMILIES, type Family } from '../lib/perfume.ts'
import { prefersDrawings } from '../lib/preferences.ts'
import { listCollection } from '../services/collection.ts'
import { listUses, removeUse, type Use } from '../services/diary.ts'

const t = es.diary

/** "Hoy", "Ayer" o la fecha escrita. */
function dayName(fecha: string) {
  const day = new Date()
  if (fecha === localDate(day)) return t.today
  day.setDate(day.getDate() - 1)
  if (fecha === localDate(day)) return t.yesterday
  // Con hora al mediodía: solo la fecha se leería como UTC y mostraría el día anterior
  return new Date(`${fecha}T12:00`).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

/** Qué perfume se usó cada día, y cuáles se usan más. */
export function DiaryPage() {
  const state = useLoad(listUses)
  const items = useLoad(listCollection)?.data
  const [view, setView] = useState<'history' | 'top'>('history')
  const [selected, setSelected] = useState(() => localDate(new Date()))
  const [chosen, setChosen] = useState<Family[]>([])
  const [failed, setFailed] = useState(false)

  const uses = state?.data
  const ofDay = uses?.filter((use) => use.fecha === selected) ?? []
  const photos = new Map(
    items?.map((item) => [item.perfumes.id, photoOf(item, prefersDrawings())]),
  )
  const looks = new Map(items?.map((item) => [item.perfumes.id, lookOf(item)]))
  const familiesOf = (use: Use) => [
    ...use.perfumes.familias,
    ...(use.encima?.familias ?? []),
  ]
  const families = FAMILIES.filter((family) =>
    uses?.some((use) => familiesOf(use).includes(family)),
  )
  const filtered = (uses ?? []).filter(
    (use) => !chosen.length || familiesOf(use).some((f) => chosen.includes(f)),
  )

  const art = (perfume: Use['perfumes']) => (
    <PerfumeArt
      photo={photos.get(perfume.id)}
      family={perfume.familias[0]}
      seed={perfume.marca}
      {...looks.get(perfume.id)}
    />
  )
  const nameOf = (use: Use) =>
    [use.perfumes.nombre, use.encima?.nombre].filter(Boolean).join(' + ')
  // Una combinación es una sola entrada, distinta de sus perfumes sueltos
  const keyOf = (use: Use) => use.perfumes.id + (use.encima_id ?? '')

  const entry = (use: Use, extra: ReactNode, key: string) => (
    <li className="card" key={key}>
      {art(use.perfumes)}
      {use.encima && art(use.encima)}
      <span className="diary__name">
        <small>{use.encima ? t.combination : use.perfumes.marca}</small>
        {nameOf(use)}
      </span>
      {extra}
    </li>
  )

  return (
    <main className="screen diary">
      <ScreenTitle title={es.nav.diary} />
      {!state && <Skeleton />}
      {(state?.failed || failed) && <p role="alert">{es.auth.errors.generic}</p>}

      {uses && (
        <>
          <div className="segmented" role="group" aria-label={t.views}>
            {(['history', 'top'] as const).map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={view === name}
                onClick={() => setView(name)}
              >
                {t[name]}
              </button>
            ))}
          </div>

          {view === 'history' ? (
            <>
              <Calendar
                selected={selected}
                marked={new Set(uses.map((use) => use.fecha))}
                onSelect={setSelected}
              />
              <h3>{dayName(selected)}</h3>
              {!ofDay.length && <p>{uses.length ? t.nothing : t.empty}</p>}
              <ul>
                {ofDay.map((use) =>
                  entry(
                    use,
                    <button
                      className="diary__remove"
                      type="button"
                      aria-label={t.remove(nameOf(use))}
                      onClick={() => {
                        setFailed(false)
                        removeUse(use.id).catch(() => setFailed(true))
                      }}
                    >
                      <X aria-hidden="true" />
                    </button>,
                    use.id,
                  ),
                )}
              </ul>
              {/* Sin perfumes todavía no hay qué anotar: se ofrece cargar el primero */}
              {items?.length === 0 ? (
                <Link className="button-primary" to="/agregar">
                  {es.collection.addFirst}
                </Link>
              ) : (
                <RecordSheet
                  date={selected}
                  label={selected === localDate(new Date()) ? t.add : t.addDay}
                  used={
                    new Set(
                      ofDay.filter((use) => !use.encima).map((use) => use.perfumes.id),
                    )
                  }
                />
              )}
            </>
          ) : (
            <>
              {families.length > 0 && (
                <FamilyFilter options={families} chosen={chosen} onChange={setChosen} />
              )}
              {!filtered.length && <p>{uses.length ? t.noneOfFamily : t.empty}</p>}
              <ul>
                {mostUsed(filtered, keyOf, 10).map(({ use, times }) =>
                  entry(use, <span>{t.times(times)}</span>, keyOf(use)),
                )}
              </ul>
            </>
          )}
        </>
      )}
    </main>
  )
}
