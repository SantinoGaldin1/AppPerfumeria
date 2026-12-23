import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { RecordSheet } from '../components/RecordSheet.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { Skeleton } from '../components/Skeleton.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { localDate, mostUsed } from '../lib/diary.ts'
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

function Entry({ use, children }: { use: Use; children: ReactNode }) {
  return (
    <li className="card">
      <span data-family={use.perfumes.familias[0]}>
        <BottleIllustration />
      </span>
      <span className="diary__name">
        <small>{use.perfumes.marca}</small>
        {use.perfumes.nombre}
      </span>
      {children}
    </li>
  )
}

/** Qué perfume se usó cada día, y cuáles se usan más. */
export function DiaryPage() {
  const state = useLoad(listUses)
  const [view, setView] = useState<'history' | 'top'>('history')
  const [failed, setFailed] = useState(false)
  const uses = state?.data
  const today = localDate(new Date())
  const days = [...new Set(uses?.map((use) => use.fecha))]
  const usedToday = new Set(
    uses?.filter((use) => use.fecha === today).map((use) => use.perfumes.id),
  )

  return (
    <main className="screen diary">
      <ScreenTitle title={es.nav.diary} />
      {!state && <Skeleton />}
      {(state?.failed || failed) && <p role="alert">{es.auth.errors.generic}</p>}

      {uses && <RecordSheet usedToday={usedToday} />}

      {uses?.length === 0 && (
        <div className="empty">
          <BottleIllustration />
          <p>{t.empty}</p>
          <p>{t.how}</p>
        </div>
      )}

      {!!uses?.length && (
        <>
          <div className="filters" role="group" aria-label={t.views}>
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

          {view === 'top' ? (
            <ul>
              {mostUsed(uses, (use) => use.perfumes.id, 10).map(({ use, times }) => (
                <Entry use={use} key={use.perfumes.id}>
                  <span>{t.times(times)}</span>
                </Entry>
              ))}
            </ul>
          ) : (
            days.map((day) => (
              <section key={day}>
                <h3>{dayName(day)}</h3>
                <ul>
                  {uses
                    .filter((use) => use.fecha === day)
                    .map((use) => (
                      <Entry use={use} key={use.id}>
                        <button
                          className="diary__remove"
                          type="button"
                          aria-label={t.remove(use.perfumes.nombre)}
                          onClick={() => {
                            setFailed(false)
                            removeUse(use.id).catch(() => setFailed(true))
                          }}
                        >
                          <X aria-hidden="true" />
                        </button>
                      </Entry>
                    ))}
                </ul>
              </section>
            ))
          )}
        </>
      )}
    </main>
  )
}
