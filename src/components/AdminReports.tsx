import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { es } from '../i18n/es.ts'
import { timeAgo } from '../lib/notices.ts'
import { deleteReport, listReports } from '../services/reports.ts'
import { useLoad } from './useLoad.ts'

const t = es.admin

/** Lo que la gente escribió desde "Reportar un error". */
export function AdminReports() {
  const reports = useLoad(listReports)?.data
  const [failed, setFailed] = useState(false)

  async function done(id: string) {
    setFailed(false)
    try {
      await deleteReport(id)
    } catch {
      setFailed(true)
    }
  }

  return (
    <details className="card admin__fold">
      <summary>
        <h2>
          {t.reports}{' '}
          {!!reports?.length && <span className="review__count">{reports.length}</span>}
        </h2>
        <ChevronDown aria-hidden="true" />
      </summary>
      {reports?.length === 0 && <p>{t.noReports}</p>}
      <ul className="admin__scroll">
        {reports?.map((report) => (
          <li className="error-item" key={report.id}>
            <p>{report.mensaje}</p>
            <p className="error-item__where">
              {report.email} · {timeAgo(report.creado_en)}
            </p>
            <button
              className="button-secondary"
              type="button"
              onClick={() => done(report.id)}
            >
              {t.reportDone}
            </button>
          </li>
        ))}
      </ul>
      {failed && <p role="alert">{es.auth.errors.generic}</p>}
    </details>
  )
}
