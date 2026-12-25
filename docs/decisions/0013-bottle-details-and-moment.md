# 0013. Mi frasco y Día o Noche

Fecha: 2026-12-25

- **Original o dupe, duración y proyección** van en `coleccion`: dependen del frasco de cada
  persona, no del perfume del catálogo compartido.
- Ser dupe no cambia el orden de las recomendaciones. La proyección suma o resta una
  atomización y una duración corta agrega el aviso de retocar.
- **Día o Noche** reemplaza a "Diario" en Hoy. Se prefirió a "Ahora", que repetía a una de
  las dos. El momento que no es el actual usa el pronóstico (máxima del día o las 21 h).
- Las opiniones de la noche se guardan como `noche`, separadas de las del día.
