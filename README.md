# Web · Clínica Veterinaria Viñas (Terrassa)

Web estática (HTML + CSS + JS sin dependencias). Pensada para GitHub Pages en
`https://beltranalvarezz.github.io/clinica-veterinaria-vinas/`. Si se usa un dominio propio, hay que cambiar esa URL
en `index.html` (canonical, og:*, JSON-LD), en `sitemap.xml`, en `robots.txt`, en las páginas legales y en `404.html`.

## Pendiente de la clínica (antes de publicar de verdad)
| Qué | Dónde |
|---|---|
| WhatsApp, email y/o enlace de reservas | `CONFIG` al principio de `main.js` |
| ID de Google Analytics 4 (opcional) | `CONFIG.ga4` en `main.js` |
| Razón social, NIF, email y nº de colegiada | `aviso-legal.html` y `privacidad.html` (marcados en amarillo) |
| Precios "desde" de cada servicio y confirmar la lista | `index.html`, sección `#servicios` |
| Plan Viñas: precios y contenido (ahora "Próximamente") | `index.html`, sección `#plan`, y `terminos.html` |
| Hospital 24 h recomendado para urgencias | `index.html`, sección `#urgencias` |
| Fotos reales de Susana y Alba | `assets/equipo/`, sección `#equipo` |
| Confirmar que la dirección es Pitàgores 82 (algunos directorios dicen 72) | todo el sitio |

## Checklist de los 20 puntos
Privacidad · términos · sin secretos en el front · HTTPS (Pages + `.htaccess`) · banner de cookies (rechazar = aceptar) ·
meta title/description · imagen social 1200×630 · favicon + apple-touch-icon · sitemap + robots · alt/aria en imágenes ·
imágenes ligeras y fuentes locales · velocidad (sin librerías) · contraste AA · móvil con barra de acciones · 404 propia ·
enlaces revisados · validación del formulario · antispam (campo trampa + tiempo mínimo) · analítica solo con consentimiento ·
una llamada a la acción: **Pide cita**.

## Escena 3D con scroll ("Un día en Viñas")

- El perro y el gato están modelados en código con three.js (sin modelos descargados ni imágenes generadas). Fuente: `src/escena3d.js`; compilado y minificado en `assets/escena3d.js` (≈150 KB con gzip, se carga después del resto de la página).
- Al hacer scroll la cámara recorre 5 capítulos marcados con `data-cap="0..4"`: inicio, consulta (estetoscopio y corazón que late), vacunas (escudo y destellos), peluquería (pompas, lazo y patito) y vuelta a casa (vuelve el gato y salen corazones). Al tocar a un personaje salta y suelta corazones.
- Para cambiar encuadres o tiempos: tabla `K` en `src/escena3d.js`. Para recompilar: `npx esbuild src/escena3d.js --bundle --format=esm --minify --outfile=assets/escena3d.js` (con `three` instalado).
- Si el navegador no tiene WebGL o el visitante pide "reducir movimiento", no se carga el 3D: se ve la ilustración plana y los capítulos como tarjetas normales.
- Además: barra de progreso de lectura arriba y una cinta de texto que se desplaza con el scroll.

## Revisión de la checklist (9 dic 2026)

- Lighthouse en local: móvil 96 rendimiento · 100 accesibilidad · 100 buenas prácticas · 100 SEO; escritorio 100 en todo.
- El 3D no se descarga al abrir: en escritorio al primer movimiento/scroll o a los 2,5 s; en móvil solo al acercarse a "Un día en Viñas". En móvil no se dibuja mientras el inicio lo tapa.
- Probado sin desbordes a 320, 375, 768 y 1440 px de ancho. En móviles bajos (≤ 740 px de alto) las tarjetas de los capítulos se compactan.
- Enlaces internos y anclas comprobados: ninguno roto.
- Única pieza de la checklist sin activar: la analítica, porque falta el ID de GA4 (`CONFIG.ga4` en `main.js`). Ya está preparada para cargarse solo con consentimiento.

## Datos de Pets & Vets (10 dic 2026)

Añadido desde la ficha de la clínica en petsnvets.es/perfil/centre-veterinari-vinas: nombre "Centre Veterinari Viñas", servicios de análisis y diagnóstico, ginecología, traumatología y ortopedia, fluidoterapia y final de vida, acceso por la B-40 y la lista de aseguradoras (SantéVet, Petplan, Barkibu, Aon, Atlantis, Seguro Mascotas BBVA, Caja de Ingenieros, Cofidis, Fiatc, Kalibo, Miwuki, Mussap, RACC, Segurvet).

Para confirmar con la clínica:
- **Horario:** Pets & Vets dice lunes a viernes 10:00–13:30 y 16:30–20:00 y sábado 10:00–13:30. Google Maps (comprobado el 10 dic 2026) dice cerrado martes, sábado y domingo. La web usa el de Google hasta que la clínica lo confirme (tabla `#horario` en `index.html` y `HORARIO` en `main.js`).
- **Aseguradoras:** que siguen trabajando con todas.
