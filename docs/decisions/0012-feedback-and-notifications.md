# 0012: Aprender de cada persona

Fecha: 2026-12-24

**Opiniones:** "Me gustó" y "No era para hoy" se guardan con la ocasión y el clima. Suman o
restan puntos solo en una situación igual, así un mal día no esconde un perfume para siempre.
Sigue siendo por reglas, sin IA.

**Correcciones:** cada persona puede cambiar intensidad y familias de sus perfumes, solo para
sí. El administrador ve en cuántas coinciden y decide si pasa al catálogo.

**Notificaciones:** dicen qué perfume usar, con un botón "Lo usé" que abre la app y lo anota.
Los domingos pueden recordar uno que hace más de un mes que no se usa. Para eso las reglas
viven en `supabase/functions/_shared/` y las usan la app y la función `notify`.

**Seguimiento:** Perfil → Administrador → "Opiniones de las sugerencias" y "Correcciones de
usuarios".
