import { useEffect, useRef } from 'react'
import { captchaKey } from '../lib/captcha.ts'

type Api = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}
const api = () => (window as { turnstile?: Api }).turnstile

let loading: Promise<void> | undefined
function loadScript() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.onload = () => resolve()
    script.onerror = () => {
      loading = undefined // sin conexión: el próximo intento vuelve a pedirlo
      reject(new Error('captcha'))
    }
    document.head.append(script)
  })
  return loading
}

/** La comprobación de que no es un robot. Cambiar "key" pide una nueva. */
export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let id: string | undefined
    let active = true
    loadScript().then(
      () => {
        if (!active || !box.current) return
        id = api()!.render(box.current, {
          sitekey: captchaKey,
          theme: 'dark',
          size: 'flexible',
          callback: onToken,
          'expired-callback': () => onToken(''),
        })
      },
      () => {},
    )
    return () => {
      active = false
      if (id) api()?.remove(id)
    }
  }, [onToken])

  return <div className="captcha" ref={box} />
}
