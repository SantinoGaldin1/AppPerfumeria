# 0008: Refuerzos de seguridad

Fecha: 2026-12-24

**Decisión:**

- Cabeceras de seguridad en `public/_headers` (CSP, HSTS, sin marcos ajenos, permisos).
  Si se agrega un servicio externo nuevo, hay que sumarlo a la CSP o el navegador lo bloquea.
- Las reglas de los formularios se repiten en la base (largos, familias válidas).
- Catálogo compartido: máximo 100 perfumes nuevos por persona y por día, y no se puede
  editar uno que ya usa otra persona.
- Cuota de la IA: además del tope por persona, uno diario para toda la app.
- CI falla ante dependencias con fallos graves.

**No se agregó por ahora:** segundo factor (2FA) y CAPTCHA. La app no maneja pagos ni
datos sensibles; se revisa si crece.
