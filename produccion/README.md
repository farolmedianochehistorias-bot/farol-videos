# Farol de Medianoche: kit de produccion

Videos verticales 1080x1920 de 30 a 45 s, historias inventadas en espanol, con narrador y una voz por personaje, subtitulos y sonido sintetizado.

- Guiones: documento de Claude Docs https://claude.ai/artifact/FTA7sYkyhmGn4wqDBrCHJ6 (cada video nuevo se anota ahi).
- Motor de animacion: skill animation-studio (crear el proyecto con su new-project.js --format 9:16). Aqui solo van score.js, film.js, scenes.js y audio.py como ejemplos.
- Voces: kokoro-onnx (pip), modelos kokoro-v1.0.onnx y voices-v1.0.bin de las releases de github.com/thewh1teagle/kokoro-onnx; idioma es-419. Ver comun.py (rutas locales: ajustarlas).
- Mezcla cercana a -14 LUFS. El estilo visual cambia entre historias.
- Revisar siempre fotogramas antes de publicar.
