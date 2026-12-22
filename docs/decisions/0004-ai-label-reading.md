# Lectura de etiquetas con IA

Fecha: 2026-12-22

- Supabase Edge Function `read-label`: misma plataforma que el login, verifica la sesión
  y guarda la clave de Gemini como secreto.
- Modelo `gemini-3.5-flash-lite`: acepta imágenes, responde JSON con esquema y tiene plan
  gratuito. Se pide `store: false`.
- Límite de 20 lecturas por usuario por día, para que una sola cuenta no gaste la cuota.
- Los datos que completa la IA se guardan como `estimado_ia` y `sin_verificar`.
- La IA devuelve además dónde está el frasco, y la app recorta la foto en el celular.
- Cuota gratuita vista en AI Studio el 2026-12-22: 500 pedidos por día y 15 por minuto.
- "Buscar con IA" es un segundo modo de la misma función, con el mismo modelo y su propio
  límite diario (`busquedas_ia`). Si reconoce poco, se prueba un modelo más potente.
