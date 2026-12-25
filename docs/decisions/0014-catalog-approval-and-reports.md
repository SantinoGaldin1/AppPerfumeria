# 0014: aprobación del catálogo y reportes

Fecha: 2026-12-25. Motivo: comentarios de las primeras pruebas.

- **El catálogo necesita aprobación.** `perfumes.publico` decide quién ve cada fila: lo
  cargado por una persona lo ve ella sola hasta que el administrador lo aprueba. Se controla
  con RLS, no en la interfaz.
- **Sin filas repetidas.** Si dos personas cargan el mismo perfume antes de aprobarlo,
  comparten la fila (`perfume_existente` devuelve su id).
- **Rechazar no borra:** quien lo cargó lo conserva.
- **"No original"** va en una columna aparte de `es_dupe`, así la versión publicada sigue
  funcionando mientras se actualiza.
- **Reportes:** tabla `reportes`, hasta 5 por persona y por día.
