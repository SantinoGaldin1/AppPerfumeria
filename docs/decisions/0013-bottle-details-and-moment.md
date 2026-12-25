# 0013. Mi frasco y Día o Noche

Fecha: 2026-12-25

- **Original o dupe, duración y proyección** van en `coleccion`: dependen del frasco de cada
  persona, no del perfume del catálogo compartido.
- Ser dupe no cambia el orden de las recomendaciones. La proyección suma o resta una
  atomización y una duración corta agrega el aviso de retocar.
- **Ahora o Noche** reemplaza a "Diario" en Hoy (antes "Día o Noche": de noche, "Día"
  recomendaba para el día siguiente y confundía). "Ahora" usa el clima y la hora actuales;
  "Noche" solo aparece de día y usa el pronóstico de las 21 h.
- Las opiniones de la noche se guardan como `noche`, separadas de las del día.
