import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { BackLink } from '../components/BackLink.tsx'
import { es } from '../i18n/es.ts'
import { faq } from '../i18n/faq.ts'
import { searchWords, normalize } from '../lib/perfume.ts'

const t = es.faq

/** Preguntas frecuentes, agrupadas por tema y con buscador. */
export function FaqPage() {
  const [query, setQuery] = useState('')
  // Cada palabra buscada tiene que estar en la pregunta o en la respuesta
  const words = searchWords(query)
  const topics = faq
    .map(({ topic, items }) => ({
      topic,
      items: items.filter(([question, answer]) => {
        const text = normalize(`${question} ${answer}`)
        return words.every((word) => text.includes(word))
      }),
    }))
    .filter(({ items }) => items.length)

  return (
    <main className="screen faq">
      <BackLink to="/" />
      <h1>{t.title}</h1>
      <p className="faq__lead">{t.lead}</p>
      <input
        className="input"
        type="search"
        aria-label={t.search}
        placeholder={t.search}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {!topics.length && <p role="status">{t.noResults}</p>}
      {topics.map(({ topic, items }) => (
        <section key={topic}>
          <h2>{topic}</h2>
          {items.map(([question, answer]) => (
            <details className="card" key={question}>
              <summary>
                {question}
                <ChevronDown aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </section>
      ))}
    </main>
  )
}
