# 0009: Panel de administrador y modo demo

Fecha: 2026-12-24

**Administrador:** el permiso lo comprueban funciones de la base (`es_admin`), no la
pantalla. Muestra totales, límites del plan gratuito y el catálogo por revisar; nunca fotos,
notas ni Diario de nadie. Se agrega un administrador solo desde Supabase.

**Demo ("Probar sin cuenta"):** los pedidos se atienden en el dispositivo con datos de
ejemplo (`src/lib/demo.ts`). No crea usuarios, no escribe en la base ni gasta IA.
Alternativas descartadas: usuarios anónimos de Supabase (llenan la base y gastan cuota) y
una cuenta compartida (cualquiera la puede romper).
