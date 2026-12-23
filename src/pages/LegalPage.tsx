import { BackLink } from '../components/BackLink.tsx'
import { BottleIllustration } from '../components/BottleIllustration.tsx'
import { es } from '../i18n/es.ts'

/** Privacidad y términos: públicas, con o sin sesión (Google pide enlazarlas). */
export function LegalPage({ document }: { document: 'privacy' | 'terms' }) {
  const { title, sections } = es.legal[document]
  const { contactEmail } = es.legal

  return (
    <main className="legal">
      <BackLink to="/" label={es.legal.back} />

      <header className="legal__header">
        <BottleIllustration />
        <p className="legal__brand">{es.appName}</p>
        <h1>{title}</h1>
        <p>{es.legal.updated}</p>
      </header>

      {/* Lista ordenada: el número de cada tarjeta lo pone el CSS */}
      <ol className="legal__sections">
        {sections.map((section) => (
          <li className="card" key={section.heading}>
            <h2>{section.heading}</h2>
            <p>{section.body}</p>
          </li>
        ))}
      </ol>

      <footer className="card legal__contact">
        <h2>{es.legal.contactTitle}</h2>
        <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
      </footer>
    </main>
  )
}
