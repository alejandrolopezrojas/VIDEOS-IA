# Editorial Tactile Video Engine

Motor de composición HTML/CSS/GSAP conducido por JSON, preparado para HyperFrames + FFmpeg en 1920×1080 y 60 fps. La secuencia de ejemplo dura 50 segundos. Los seis módulos viven en `src/scenes/`; el motor carga `data/episodio.json` y los medios se agregan en `assets/`.

## Requisitos

- Node.js LTS y npm
- FFmpeg disponible en `PATH`
- Chromium/Chrome compatible con la versión instalada de HyperFrames
- Acceso a Google Fonts y al CDN de GSAP durante la carga de la composición (o sustituye esos imports por recursos locales)

Comprueba los binarios con `node --version`, `npm --version` y `ffmpeg -version`.

## Instalar y usar

Desde la raíz del proyecto:

```powershell
npm install
npm run preview
```

La raíz `index.html` redirige a la composición situada en `src/index.html`. Para renderizar el ejemplo:

```powershell
npm run render
```

El archivo se escribe en `renders/episode.mp4` con 60 fps y preset de calidad alta. También puedes usar directamente `npx hyperframes render -c src/index.html -o renders/episode.mp4 --fps 60 --quality high`.

Validación opcional del documento:

```powershell
npm run lint:video
```

Generar efectos WAV sintéticos de prueba (requiere FFmpeg):

```powershell
npm run sfx:generate
```

## Crear un episodio

1. Edita `data/episodio.json`; conserva `escenas` como un array ordenado. `data/episodio_ejemplo.json` es una copia de referencia con la guía de campos.
2. Pon imágenes, videos, voz y música bajo `assets/` y referencia sus rutas relativas a `src/index.html` (por ejemplo, `../assets/images/mi-paper.png`).
3. Las escenas necesitan `tipo` y `duracion_segundos` positivos. Las animaciones puntuales se miden desde el inicio de su escena. El orquestador agrega cada timeline secuencialmente y valida su tipo, duración, modo y los campos esenciales.
4. `debug_overlay: true` enseña el tiempo/progreso y una guía de coordenadas de 100 px; desactívalo en producción.
5. Si faltan archivos SFX opcionales, se omiten con una advertencia. La música se añade solo cuando `musica_src` apunta a un archivo disponible. Reemplaza el arte de demostración por medios propios con licencia adecuada.

### Contrato resumido de escenas

Campos comunes: `tipo`, `duracion_segundos`; opcionales `kicker`, `titulo`, `subtitulo`, `audio_src`, `audio_volumen`, `sfx: [{ tipo, at_second, volumen }]`. Tipos de SFX: `paper`, `pop`, `thud`, `whoosh`.

| `tipo` | Campos particulares |
|---|---|
| `EVIDENCIA_PAPER` | `imagen` (obligatorio); `camara` (`zoom_in`, `pan_izquierda`, `pan_derecha`, `estatico`); `resaltados` (`segundo`, `x`, `y`, `ancho`, `alto`, `color`, opcional `flecha`); `sticker` (`texto`, `segundo`, `rotacion`, `color`, opcional `x`,`y`); `posicion` opcional. |
| `DIAGRAMA_ADITIVO` | `nodos` (2–5: `titulo`, `descripcion`, `segundo`, `destacado`); `conexiones` opcionales (`desde`, `hasta`, `segundo`, `color`). |
| `GRAFICA_BENCHMARK` | `variante`: `barras_horizontales`, `barras_verticales` o `contador_metrica`. Barras: `items` (`etiqueta`, `valor`, `segundo`, `destacado`) y `sufijo`; contador: `valor`, `etiqueta`, `detalle`, `segundo`, `sufijo`. |
| `VISOR_DEMO` | `modo`: `video`, `terminal` o `split`. Video: `video_src` o `imagen_src`; terminal: `lineas`, `linea_segundos`; split: parejas `video_antes`/`imagen_antes` y `video_despues`/`imagen_despues`. |
| `PAUSA_MEME` | `video_src` o `imagen`, `titulo` opcional; se recomienda de 1.5–3.5 s. |
| `TARJETA_CAPITULO_CIERRE` | `modo`: `capitulo` (`numero`, `titulo`, `subtitulo`) o `cierre` (`resumen`, opcional `herramienta` y `cta`). |

El JSON de ejemplo contiene el esquema expandido en `_guia_campos`.

## Detalles técnicos

- Las composiciones HyperFrames registran timelines GSAP pausadas en `window.__timelines.episode`; la duración total es la suma de `duracion_segundos`.
- Los recursos audiovisuales de escena se sincronizan con el tiempo local; voz/SFX/música se registran como clips con `data-start`, `data-duration` y `data-track-index`.
- La interfaz mantiene los elementos dentro de la guía segura de 90 px horizontales y 80 px verticales. Se usan superficies sólidas, sin `backdrop-filter` ni filtros de blur animados.
- El motor importa GSAP desde CDN y carga las fuentes Plus Jakarta Sans y JetBrains Mono desde Google Fonts. Para un render aislado sin red, descarga/licencia las fuentes y sirve GSAP localmente.
