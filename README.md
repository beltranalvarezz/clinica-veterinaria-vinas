# Web de la Clínica Veterinaria Viñas (Terrassa)

Web demo para enseñar a la clínica. Está publicada en
https://beltranalvarezz.github.io/clinica-veterinaria-vinas/

## Qué hay en esta carpeta

```
Web/
├── index.html          ← LA WEB: la página principal (lo que ve la gente)
├── 404.html            ← página que sale si alguien entra en una dirección que no existe
├── legal/              ← las 4 páginas legales obligatorias
│   ├── aviso-legal.html
│   ├── privacidad.html
│   ├── cookies.html
│   └── terminos.html
├── assets/             ← todo lo que usa la web por dentro
│   ├── css/base.css    ← el diseño común: colores, botones, formulario, cookies
│   ├── css/web.css     ← el diseño de la portada
│   ├── css/styles.css  ← diseño antiguo, ya no se usa
│   ├── js/main.js      ← lo que se mueve: menú, formulario de cita, aviso de abierto/cerrado, cookies
│   ├── js/escena3d.js  ← el perro y el gato en 3D, de la versión antigua: ya no se usa
│   ├── fonts/          ← los dos tipos de letra
│   ├── iconos/         ← el icono de la pestaña del navegador y del móvil
│   └── imagenes/       ← la imagen que sale al compartir la web por WhatsApp o redes
├── codigo-3d/          ← el código original del 3D (ya no se usa)
├── variantes/          ← los dos diseños que se probaron (a-vinas y b-plantilla), ocultos para Google
├── robots.txt          ← le dice a Google que puede leer la web
├── sitemap.xml         ← la lista de páginas para Google
└── README.md           ← este archivo
```

Hay además dos archivos ocultos que no hay que tocar: `.nojekyll`, para que GitHub Pages publique la web tal cual,
y `.htaccess`, que fuerza el HTTPS si algún día la web se sube a un hosting normal.

**Para cambiar algo de la web, casi siempre basta con `index.html` (textos) o `assets/js/main.js` (teléfono, WhatsApp, horario).**

## Lo que falta que nos dé la clínica

| Qué | Dónde se cambia |
|---|---|
| WhatsApp, email o enlace de reservas | `CONFIG`, al principio de `assets/js/main.js` |
| Hasta qué hora dan citas por la tarde (el cartel solo dice «visites concertades») | `CONFIG.tardeConCita` en `assets/js/main.js` |
| Razón social, NIF, email y nº de colegiada | `legal/aviso-legal.html` y `legal/privacidad.html` (marcado en amarillo) |
| Precios "desde" de cada servicio y confirmar la lista | `index.html`, sección `#servicios` |
| Plan Viñas: precios y contenido (ahora pone "Próximamente") | `index.html`, sección `#plan`, y `legal/terminos.html` |
| Si el teléfono de urgencias (609 845 534) es 24 h | `index.html`, pregunta de urgencias |
| Fotos reales de Susana y Alba | crear `assets/imagenes/equipo/` y cambiar la sección `#equipo` de `index.html` |
| Confirmar que es Pitàgores 82 (algunos directorios dicen 72) | toda la web |
| Que siguen trabajando con todas las aseguradoras | `index.html` |
| ID de Google Analytics 4 (opcional) | `CONFIG.ga4` en `assets/js/main.js` |

## Ver la web en tu ordenador

El archivo `.claude/launch.json` de Proyectos Web la arranca en http://localhost:5181

## Si la clínica compra un dominio propio

Hay que cambiar `https://beltranalvarezz.github.io/clinica-veterinaria-vinas/` por el dominio nuevo en
`index.html`, `404.html`, las páginas de `legal/`, `sitemap.xml` y `robots.txt`.

---

## Detalles técnicos

### Checklist de los 20 puntos
Privacidad · términos · sin secretos en el front · HTTPS (Pages + `.htaccess`) · banner de cookies (rechazar = aceptar) ·
meta title/description · imagen social 1200×630 · favicon + apple-touch-icon · sitemap + robots · alt/aria en imágenes ·
imágenes ligeras y fuentes locales · velocidad (sin librerías) · contraste AA · móvil con barra de acciones · 404 propia ·
enlaces revisados · validación del formulario · antispam (campo trampa + tiempo mínimo) · analítica solo con consentimiento ·
una llamada a la acción: **Pide cita**.

Revisión del 26 dic 2026 (web publicada, móvil): Lighthouse 99 rendimiento, 97 accesibilidad (falta contraste en los botones coral), 100 buenas prácticas y 100 SEO. Revisión del 9 dic 2026, con el diseño ANTERIOR: Lighthouse en móvil 96 de rendimiento y 100 en accesibilidad, buenas prácticas y SEO; en escritorio, 100 en todo.
Probada a 320, 375, 768 y 1440 px de ancho sin desbordes. Lo único sin activar es la analítica, porque falta el ID de GA4.

### Escena 3D con scroll ("Un día en Viñas"): versión antigua
La web final no lleva 3D desde el 15 dic 2026. Esto se guarda por si hace falta.
- El perro y el gato están hechos en código con three.js, sin modelos descargados. El original está en `codigo-3d/escena3d.js`
  y la versión comprimida que carga la web en `assets/js/escena3d.js` (≈150 KB con gzip).
- Al hacer scroll la cámara recorre 5 capítulos (`data-cap="0..4"`): inicio, consulta, vacunas, peluquería y vuelta a casa.
  Al tocar a un personaje salta y suelta corazones.
- El 3D no se descarga al abrir: en escritorio al primer movimiento o a los 2,5 s; en móvil al acercarse a "Un día en Viñas".
  Sin WebGL o con "reducir movimiento" se ve la ilustración plana.
- Para cambiar encuadres o tiempos: tabla `K` en `codigo-3d/escena3d.js`. Para recompilar (con `three` instalado):
  `npx esbuild codigo-3d/escena3d.js --bundle --format=esm --minify --outfile=assets/js/escena3d.js`

### Datos de Pets & Vets (10 dic 2026)
De la ficha petsnvets.es/perfil/centre-veterinari-vinas: nombre "Centre Veterinari Viñas", análisis y diagnóstico, ginecología,
traumatología y ortopedia, fluidoterapia, final de vida, acceso por la B-40 y las aseguradoras (SantéVet, Petplan, Barkibu, Aon,
Atlantis, Seguro Mascotas BBVA, Caja de Ingenieros, Cofidis, Fiatc, Kalibo, Miwuki, Mussap, RACC, Segurvet).
Pets & Vets dice que abre de lunes a viernes de 10:00 a 13:30 y de 16:30 a 20:00 y el sábado de 10:00 a 13:30; Google Maps dice que
cierra martes, sábado y domingo. Ninguno acierta: el cartel de la puerta (foto del 16 dic 2026, captura 17) dice mañanas de
10:00 a 13:30, tardes solo con cita, sábados cerrado y urgencias en el 609 845 534; el martes abren (lo confirmó Beltrán).
La web usa el horario del cartel.
