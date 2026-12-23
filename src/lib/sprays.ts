// Cuántas atomizaciones usar. Los guías suelen recomendar menos; estos valores se fijaron
// para que el perfume se sienta bien y se ajustan acá sin tocar la interfaz.
import type { Climate, Occasion } from './recommendation.ts'
import type { Family, Intensity } from './perfume.ts'

/** "tranquila" y "presencia" los elige el usuario con los botones de Hoy. */
export type Presence = 'tranquila' | 'normal' | 'presencia'

type Perfume = { intensidad: Intensity; familias: Family[]; concentracion: string }

// Cuanto más liviano, más hace falta
const BY_INTENSITY: Record<Intensity, number> = { liviano: 9, medio: 8, pesado: 7 }
const BY_OCCASION: Record<Occasion, number> = {
  diario: 0,
  trabajo: -2, // lugar cerrado y compartido
  salida: 2, // afuera y con ruido: tiene que llegar
  cita: 0, // de cerca no hace falta más
  deporte: -2, // el calor del cuerpo lo proyecta solo
}
const BY_PRESENCE: Record<Presence, number> = { tranquila: -2, normal: 0, presencia: 2 }
// Se evaporan rápido: hace falta un poco más
const VOLATILE: Family[] = ['citrica', 'acuatica', 'fresca']

export function spraysFor(
  perfume: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
): number {
  let sprays = BY_INTENSITY[perfume.intensidad] + BY_OCCASION[occasion]
  sprays += BY_PRESENCE[presence]
  if (perfume.familias.some((family) => VOLATILE.includes(family))) sprays += 1
  // Más concentrado, menos; más diluido, más
  if (perfume.concentracion === 'Parfum') sprays -= 2
  if (/Toilette|Cologne/.test(perfume.concentracion)) sprays += 1
  // Con frío proyecta menos; con calor, un pesado puede saturar
  if (climate === 'frio') sprays += 1
  if (climate === 'calor' && perfume.intensidad === 'pesado') sprays -= 1
  // Solo una salida en la que se pide presencia puede pasar de 9
  const max = occasion === 'salida' && presence === 'presencia' ? 12 : 9
  return Math.min(max, Math.max(5, sprays))
}

/**
 * Al combinar, el total es el del perfume de base y se reparte dos a uno: la base
 * manda y el de arriba acompaña.
 */
export function layeringSprays(
  base: Perfume,
  top: Perfume,
  climate: Climate | undefined,
  occasion: Occasion,
  presence: Presence = 'normal',
) {
  const total = Math.round(
    (spraysFor(base, climate, occasion, presence) +
      spraysFor(top, climate, occasion, presence)) /
      2,
  )
  const heavy = Math.round((total * 2) / 3)
  return { base: heavy, top: total - heavy }
}
