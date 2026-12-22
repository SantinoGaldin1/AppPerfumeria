/**
 * Todos los textos de la interfaz, en español con voseo.
 * Los componentes no escriben texto propio: lo leen de acá.
 */
export const es = {
  appName: 'FragApp',
  tagline: 'Sacá una foto de tus perfumes y descubrí cuál usar hoy.',
  comingSoon: 'Muy pronto',
  auth: {
    email: 'Email',
    password: 'Contraseña',
    newPassword: 'Contraseña nueva',
    loginTitle: 'Iniciar sesión',
    loginButton: 'Entrar',
    registerTitle: 'Creá tu cuenta',
    registerButton: 'Registrarme',
    recoverTitle: 'Recuperar contraseña',
    recoverButton: 'Enviar enlace',
    changeTitle: 'Cambiar contraseña',
    changeButton: 'Guardar',
    toRegister: '¿No tenés cuenta? Registrate',
    toLogin: 'Ya tengo cuenta',
    toRecover: '¿Olvidaste tu contraseña?',
    toHome: 'Volver al inicio',
    signOut: 'Cerrar sesión',
    loading: 'Cargando…',
    confirmEmail: 'Revisá tu correo y confirmá la cuenta para entrar.',
    recoverySent: 'Si ese email tiene cuenta, te llega un enlace en unos minutos.',
    passwordChanged: 'Listo, tu contraseña se actualizó.',
    errors: {
      invalidEmail: 'Escribí un email válido.',
      missingPassword: 'Escribí tu contraseña.',
      shortPassword: 'La contraseña necesita al menos 8 caracteres.',
      invalidCredentials: 'Email o contraseña incorrectos.',
      emailNotConfirmed: 'Todavía no confirmaste tu email.',
      userExists: 'Ya existe una cuenta con ese email.',
      weakPassword: 'Elegí una contraseña más segura.',
      samePassword: 'La contraseña nueva tiene que ser distinta.',
      rateLimit: 'Demasiados intentos. Esperá un rato y probá de nuevo.',
      generic: 'Algo salió mal. Probá de nuevo.',
    },
  },
} as const
