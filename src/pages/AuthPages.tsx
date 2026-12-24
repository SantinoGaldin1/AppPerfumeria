// Las cuatro pantallas de cuenta. Comparten AuthForm y solo cambian campos y acción.
import { Link, useLocation } from 'react-router'
import { BackLink } from '../components/BackLink.tsx'
import { AuthForm, type Field } from '../components/AuthForm.tsx'
import { GoogleButton } from '../components/GoogleButton.tsx'
import { es } from '../i18n/es.ts'
import {
  loginSchema,
  newPasswordSchema,
  recoverSchema,
  registerSchema,
} from '../lib/auth.ts'
import { sendPasswordRecovery, signIn, signUp, updatePassword } from '../services/auth.ts'
import { enterDemo } from '../services/demo.ts'

const t = es.auth

const emailField: Field = { name: 'email', label: t.email, autoComplete: 'email' }
const passwordField: Field = {
  name: 'password',
  label: t.password,
  autoComplete: 'current-password',
}
const newPasswordField: Field = {
  name: 'password',
  label: t.password,
  autoComplete: 'new-password',
}

// Al entrar no hace falta navegar: SessionRoute detecta la sesión y redirige
export function LoginPage() {
  // La demo no se ofrece en la app: solo con el enlace del portfolio (/login?demo)
  const showDemo = new URLSearchParams(useLocation().search).has('demo')

  return (
    <AuthForm
      title={t.loginTitle}
      submitLabel={t.loginButton}
      fields={[emailField, passwordField]}
      schema={loginSchema}
      extra={
        <>
          <GoogleButton />
          {showDemo && (
            <button className="button-secondary" type="button" onClick={enterDemo}>
              {es.demo.enter}
            </button>
          )}
        </>
      }
      captcha
      onSubmit={async ({ email, password }, captcha) => ({
        error: await signIn(email, password, captcha),
      })}
    >
      <Link to="/recuperar">{t.toRecover}</Link>
      <Link to="/registro">{t.toRegister}</Link>
    </AuthForm>
  )
}

export function RegisterPage() {
  return (
    <AuthForm
      title={t.registerTitle}
      submitLabel={t.registerButton}
      fields={[emailField, newPasswordField]}
      schema={registerSchema}
      extra={<GoogleButton />}
      captcha
      onSubmit={async ({ email, password }, captcha) => {
        const { error, needsConfirmation } = await signUp(email, password, captcha)
        return { error, success: needsConfirmation ? t.confirmEmail : undefined }
      }}
    >
      <Link to="/login">{t.toLogin}</Link>
    </AuthForm>
  )
}

export function RecoverPage() {
  return (
    <AuthForm
      title={t.recoverTitle}
      submitLabel={t.recoverButton}
      fields={[emailField]}
      schema={recoverSchema}
      captcha
      onSubmit={async ({ email }, captcha) => {
        const error = await sendPasswordRecovery(email, captcha)
        // Mismo mensaje exista o no la cuenta, para no revelar quién está registrado
        return { error, success: error ? undefined : t.recoverySent }
      }}
    >
      <Link to="/login">{t.toLogin}</Link>
    </AuthForm>
  )
}

export function ChangePasswordPage() {
  return (
    <AuthForm
      title={t.changeTitle}
      submitLabel={t.changeButton}
      fields={[{ ...newPasswordField, label: t.newPassword }]}
      schema={newPasswordSchema}
      onSubmit={async ({ password }) => {
        const error = await updatePassword(password)
        return { error, success: error ? undefined : t.passwordChanged }
      }}
    >
      <BackLink to="/perfil" />
    </AuthForm>
  )
}
