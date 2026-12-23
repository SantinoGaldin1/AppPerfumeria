# 0007: Quitar el fondo de las fotos en el teléfono

Fecha: 2026-12-23

**Decisión:** el recorte usa MediaPipe Interactive Segmenter con el modelo MagicTouch v2
(ambos Apache-2.0), dentro de un Web Worker. La foto nunca sale del teléfono.

**Motivo:** las fotos de cámara tienen fondos distintos y la colección se veía desprolija.
Es gratis y no usa cuota de la IA.

**Alternativa descartada:** el modelo anterior (6 MB) es mucho más rápido, pero el autor
prefirió el recorte más prolijo del nuevo.

**Consecuencia:** el modelo pesa 30 MB y supera el máximo por archivo de Cloudflare Pages
(25 MB), así que se descarga de Google la primera vez y queda en la caché del teléfono.
