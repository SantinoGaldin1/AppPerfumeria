import { useState, type FormEvent, type ReactNode } from 'react'
import { captchaKey } from '../lib/captcha.ts'
import { Turnstile } from './Turnstile.tsx'
import type { z } from 'zod'
import logo from '../assets/logo.webp'
import { es } from '../i18n/es.ts'

type FieldName = 'email' | 'password'
export type Field = { name: FieldName; label: string; autoComplete: string }
export type Result = { error?: string | null; success?: string }

type Props<T> = {
  title: string
  submitLabel: string
  fields: Field[]
  schema: z.ZodType<T>
  onSubmit: (values: T, captcha?: string) => Promise<Result>
  /** Pide el CAPTCHA antes de enviar (si hay clave configurada) */
  captcha?: boolean
  /** Contenido entre el formulario y los enlaces (ej: botón de Google) */
  extra?: ReactNode
  /** Enlaces debajo del botón */
  children?: ReactNode
}

/** Formulario común de las pantallas de cuenta: valida, envía y muestra el resultado. */
export function AuthForm<T>(props: Props<T>) {
  const [result, setResult] = useState<Result>({})
  const [sending, setSending] = useState(false)
  const needsCaptcha = props.captcha && !!captchaKey
  const [token, setToken] = useState('')
  const [attempt, setAttempt] = useState(0) // cada token sirve una sola vez

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = props.schema.safeParse(
      Object.fromEntries(new FormData(event.currentTarget)),
    )
    if (!parsed.success) {
      setResult({ error: parsed.error.issues[0].message })
      return
    }
    if (needsCaptcha && !token) {
      setResult({ error: es.auth.errors.captcha })
      return
    }
    setSending(true)
    setResult({})
    try {
      setResult(await props.onSubmit(parsed.data, token || undefined))
    } catch {
      // Sin conexión u otro fallo inesperado
      setResult({ error: es.auth.errors.generic })
    } finally {
      setSending(false)
      if (needsCaptcha) {
        setToken('')
        setAttempt((n) => n + 1)
      }
    }
  }

  return (
    <main className="auth">
      <img className="auth__logo" src={logo} alt={es.appName} width={600} height={237} />
      <h1>{props.title}</h1>
      <div className="auth__card">
        {/* noValidate: los mensajes los ponemos nosotros, en español */}
        <form onSubmit={handleSubmit} noValidate>
          {props.fields.map((field) => (
            <label key={field.name}>
              {field.label}
              <input
                name={field.name}
                type={field.name}
                autoComplete={field.autoComplete}
                required
              />
            </label>
          ))}
          {result.error && (
            <p className="auth__error" role="alert">
              {result.error}
            </p>
          )}
          {result.success && <p role="status">{result.success}</p>}
          {needsCaptcha && <Turnstile key={attempt} onToken={setToken} />}
          <button className="button-primary" type="submit" disabled={sending}>
            {sending ? es.auth.loading : props.submitLabel}
          </button>
        </form>
        {props.extra}
        <nav>{props.children}</nav>
      </div>
    </main>
  )
}
