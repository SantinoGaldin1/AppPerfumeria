// Aviso de cupo agotado: la IA lo anuncia y el cartel (LimitNotice) lo escucha.

export const LIMIT_EVENT = 'fragapp:limite'
export type LimitKind = 'photo' | 'search'

export const announceLimit = (kind: LimitKind) =>
  window.dispatchEvent(new CustomEvent(LIMIT_EVENT, { detail: kind }))
