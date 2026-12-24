/** Clave pública del CAPTCHA (Cloudflare Turnstile). Sin ella, no se muestra nada. */
export const captchaKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined
