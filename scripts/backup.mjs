// Copia de seguridad de la base en tu PC: node scripts/backup.mjs  (o npm run backup)
// Usa la sesión de la CLI de Supabase y solo lee. Los archivos quedan en backups/, que Git
// ignora: tienen datos de personas, no los compartas. No incluye contraseñas ni las fotos
// de Storage.
import { execSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const TABLES = {
  usuarios: 'select id, email, created_at from auth.users',
  perfiles: 'select * from public.perfiles',
  perfumes: 'select * from public.perfumes',
  coleccion: 'select * from public.coleccion',
  deseados: 'select * from public.deseados',
  usos: 'select * from public.usos',
  opiniones: 'select * from public.opiniones',
  correcciones: 'select * from public.correcciones',
  administradores: 'select * from public.administradores',
  suspendidos: 'select * from public.suspendidos',
}

const folder = join('backups', new Date().toISOString().slice(0, 16).replace(/:/g, ''))
mkdirSync(folder, { recursive: true })

for (const [name, query] of Object.entries(TABLES)) {
  let output
  try {
    output = execSync(`npx supabase db query --linked --read-only "${query}"`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 200 * 1024 * 1024,
    })
  } catch {
    // Por ejemplo, una tabla nueva que todavía no se creó: se sigue con las demás
    console.warn(`${name}: no se pudo copiar`)
    continue
  }
  const { rows } = JSON.parse(output.slice(output.indexOf('{')))
  writeFileSync(join(folder, `${name}.json`), JSON.stringify(rows, null, 2))
  console.log(`${name}: ${rows.length} filas`)
}
console.log(`\nCopia guardada en ${folder}`)
