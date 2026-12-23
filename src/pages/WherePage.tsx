import { Link } from 'react-router'
import { Mannequin } from '../components/Mannequin.tsx'
import { es } from '../i18n/es.ts'

const t = es.where

/** Dónde atomizar: las zonas marcadas en la silueta y algunos consejos. */
export function WherePage() {
  return (
    <main className="screen">
      <Link to="/hoy">← {es.perfume.back}</Link>
      <h1>{t.title}</h1>
      <p>{t.hint}</p>
      <Mannequin />
      <section className="card where">
        <h2>{t.zonesTitle}</h2>
        <ul>
          {t.zones.map(([zone, why]) => (
            <li key={zone}>
              <strong>{zone}:</strong> {why}
            </li>
          ))}
        </ul>
        <h2>{t.tipsTitle}</h2>
        <ul>
          {t.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </section>
    </main>
  )
}
