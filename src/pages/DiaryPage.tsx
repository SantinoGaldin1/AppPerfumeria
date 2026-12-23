import { X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { ScreenTitle } from '../components/ScreenTitle.tsx'
import { useLoad } from '../components/useLoad.ts'
import { es } from '../i18n/es.ts'
import { mostUsed } from '../lib/diary.ts'
import { listUses, removeUse, type Use } from '../services/diary.ts'

const t = es.diary

const dayName = (fecha: string) =>
  // Con hora al mediodía: solo la fecha se leería como UTC y mostraría el día anterior
  new Date(`${fecha}T12:00`).toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

function Entry({ use, children }: { use: Use; children: React.ReactNode }) {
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
  const [failed, setFailed] = useState(false)
  const uses = state?.data
  const days = [...new Set(uses?.map((use) => use.fecha))]

  return (
    <main className="screen diary">
      <ScreenTitle title={es.nav.diary} />
      {!state && <p role="status">{es.auth.loading}</p>}
      {(state?.failed || failed) && <p role="alert">{es.auth.errors.generic}</p>}

      {uses?.length === 0 && (
        <div className="empty">
          <BottleIllustration />
          <p>{t.empty}</p>
          <Link className="button-primary" to="/hoy">
            {t.goToday}
          </Link>
        </div>
      )}

      {!!uses?.length && (
        <>
          <h2>{t.top}</h2>
          <ul>
            {mostUsed(uses, (use) => use.perfumes.id).map(({ use, times }) => (
              <Entry use={use} key={use.perfumes.id}>
                <span>{t.times(times)}</span>
              </Entry>
            ))}
          </ul>
          <h2>{t.history}</h2>
          {days.map((day) => (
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
          ))}
        </>
      )}
    </main>
  )
}
