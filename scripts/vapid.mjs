// Genera las claves de las notificaciones y muestra el comando para guardarlas en Supabase.
// Se corre una sola vez: node scripts/vapid.mjs
// La clave privada es secreta: no la pegues en ningún chat ni archivo del proyecto.
import { createECDH, randomBytes } from 'node:crypto'

const keys = createECDH('prime256v1')
keys.generateKeys()
const publicKey = keys.getPublicKey().toString('base64url')
const privateKey = keys.getPrivateKey().toString('base64url').padStart(43, 'A')
const secret = randomBytes(24).toString('hex')

console.log('1. Guardá los secretos (copiá la línea entera):\n')
console.log(
  `npx supabase secrets set VAPID_PUBLIC_KEY=${publicKey} VAPID_PRIVATE_KEY=${privateKey} CRON_SECRET=${secret}\n`,
)
console.log('2. En supabase/admin/schedule-notify.sql, el CRON_SECRET es:\n')
console.log(secret)
