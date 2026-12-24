import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { getOpinionStats, listCorrected, resolveCorrection } from '../services/admin.ts'
import { useLoad } from './useLoad.ts'

const t = es.admin.feedback

const describe = (intensity: string, families: string[]) =>
  [
    es.perfume.intensityNames[intensity as 'medio'],
    ...families.map((f) => es.perfume.familyNames[f as 'floral']),
  ].join(' · ')

/** Seguimiento: cómo caen las recomendaciones y qué corrige la gente del catálogo. */
export function AdminFeedback() {
  const stats = useLoad(getOpinionStats)?.data
  const corrections = useLoad(listCorrected)?.data ?? []
  const [failed, setFailed] = useState(false)
  const total = stats ? stats.me_gusto + stats.no_era : 0

  async function resolve(item: (typeof corrections)[number], approve: boolean) {
    setFailed(false)
    try {
      await resolveCorrection(item, approve)
    } catch {
      setFailed(true)
    }
  }

  return (
    <>
      <details className="card admin__fold">
        <summary>
          <h2>{t.opinions}</h2>
          <ChevronDown aria-hidden="true" />
        </summary>
        {!total ? (
          <p>{t.noOpinions}</p>
        ) : (
          <>
            <p>{t.summary(Math.round((stats!.me_gusto * 100) / total), total)}</p>
            <progress value={stats!.me_gusto} max={total} aria-hidden="true" />
            {stats!.rechazados.length > 0 && <h3>{t.rejected}</h3>}
            <ul>
              {stats!.rechazados.map((item) => (
                <li key={`${item.marca} ${item.nombre}`}>
                  {item.marca} {item.nombre}: {t.counts(item.no, item.si)}
                </li>
              ))}
            </ul>
          </>
        )}
      </details>

      <details className="card admin__fold">
        <summary>
          <h2>
            {t.corrections} <span className="review__count">{corrections.length}</span>
          </h2>
          <ChevronDown aria-hidden="true" />
        </summary>
        {!corrections.length && <p>{t.noCorrections}</p>}
        <ul className="admin__scroll">
          {corrections.map((item) => (
            <li className="correction__item" key={item.perfume_id}>
              <strong>
                {item.marca} {item.nombre}
              </strong>
              <small>
                {t.now} {describe(item.intensidad_actual, item.familias_actuales)}
              </small>
              <small>
                {t.proposed(item.personas)} {describe(item.intensidad, item.familias)}
              </small>
              <div className="admin__actions">
                <button
                  className="button-primary"
                  type="button"
                  onClick={() => resolve(item, true)}
                >
                  {t.approve}
                </button>
                <button
                  className="button-secondary"
                  type="button"
                  onClick={() => resolve(item, false)}
                >
                  {t.dismiss}
                </button>
              </div>
            </li>
          ))}
        </ul>
        {failed && <p role="alert">{es.auth.errors.generic}</p>}
      </details>
    </>
  )
}
