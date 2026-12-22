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
    google: 'Continuar con Google',
    accept: 'Al continuar aceptás los',
    and: 'y la',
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
  legal: {
    updated: 'Última actualización: 22 de diciembre de 2026',
    back: 'Volver',
    contact: 'Contacto del autor',
    contactUrl: 'https://github.com/SantinoGaldin1',
    privacy: {
      title: 'Política de privacidad',
      sections: [
        {
          heading: 'Qué es FragApp',
          body: 'Un proyecto de portfolio, sin fines comerciales, para organizar tu colección de perfumes. Está en desarrollo.',
        },
        {
          heading: 'Qué datos guardamos',
          body: 'Tu email y tu contraseña (cifrada). Si entrás con Google recibimos tu email, tu nombre y tu foto de perfil; nunca tu contraseña de Google.',
        },
        {
          heading: 'Para qué los usamos',
          body: 'Solo para que puedas tener tu cuenta y usar la app. No vendemos tus datos ni mostramos publicidad.',
        },
        {
          heading: 'Dónde se guardan',
          body: 'La cuenta y la base de datos están en Supabase. La web se publica con Cloudflare y las tipografías se cargan desde Google Fonts. Esos servicios pueden registrar datos técnicos como tu dirección IP.',
        },
        {
          heading: 'Tu sesión',
          body: 'Se guarda en tu navegador para que no tengas que entrar cada vez. Se borra al cerrar sesión.',
        },
        {
          heading: 'Tus derechos',
          body: 'Podés pedir ver, corregir o borrar tus datos contactando al autor. No publiques datos personales en ese pedido.',
        },
      ],
    },
    terms: {
      title: 'Términos de uso',
      sections: [
        {
          heading: 'El servicio',
          body: 'FragApp es gratuita y está en desarrollo: puede cambiar, fallar, perder datos o dejar de estar disponible sin aviso.',
        },
        {
          heading: 'Tu cuenta',
          body: 'Sos responsable de cuidar tu contraseña y de lo que se haga con tu cuenta.',
        },
        {
          heading: 'Uso permitido',
          body: 'No uses la app para dañar el servicio, acceder a datos de otras personas ni cargar contenido ilegal.',
        },
        {
          heading: 'Recomendaciones',
          body: 'Las sugerencias son orientativas. FragApp no tiene relación con las marcas de perfumes que aparezcan.',
        },
      ],
    },
  },
} as const
