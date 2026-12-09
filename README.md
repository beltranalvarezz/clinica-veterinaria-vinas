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
