import { Link } from 'react-router'
import { es } from '../i18n/es.ts'

/** Privacidad y términos: públicas, con o sin sesión (Google pide enlazarlas). */
export function LegalPage({ document }: { document: 'privacy' | 'terms' }) {
  const { title, sections } = es.legal[document]

  return (
    <main className="legal">
      <Link to="/">{es.legal.back}</Link>
      <h1>{title}</h1>
      <p>{es.legal.updated}</p>
      {sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
        </section>
      ))}
      <a href={es.legal.contactUrl}>{es.legal.contact}</a>
    </main>
  )
}
