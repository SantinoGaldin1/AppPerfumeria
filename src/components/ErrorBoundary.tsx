import { Component, type ReactNode } from 'react'
import { es } from '../i18n/es.ts'
import { reportError } from '../services/errors.ts'

/** Si una pantalla se rompe, se avisa y se puede recargar, en vez de quedar en blanco. */
export class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    reportError(error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="screen empty">
        <h1>{es.crash.title}</h1>
        <p>{es.crash.text}</p>
        <button
          className="button-primary"
          type="button"
          onClick={() => window.location.assign('/')}
        >
          {es.crash.reload}
        </button>
      </main>
    )
  }
}
