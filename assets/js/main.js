/* Clínica Veterinaria Viñas — main.js
 * ------------------------------------------------------------------
 * EDITAR AQUÍ los datos que faltan. Mientras estén vacíos, la web
 * funciona igual y el formulario pide al visitante que llame.
 */
const CONFIG = Object.assign({
  whatsapp: '34674605241', // TEMPORAL para la demo: número de Beltrán. Cambiar por el WhatsApp de la clínica (con prefijo, solo cifras)
  email: '',           // correo donde llegan las peticiones de cita (si no hay WhatsApp)
  // n8n: dirección que recibe las citas (las guarda y avisa por Telegram). Si falla, se usa WhatsApp.
  // Por ahora n8n solo está en el ordenador de Beltrán, así que solo se usa al abrir la web en local.
  n8n: /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? 'http://localhost:5678/webhook/cita-vinas' : '',
  bookingUrl: '',      // enlace de la herramienta de reservas, si la contratan (abre en vez del formulario)
  ga4: '',             // ID de Google Analytics 4 (G-XXXXXXX). Solo se carga si el visitante acepta
  telefono: '937 80 42 66',
  nombre: 'Clínica Veterinaria Viñas',
  mapa: 'Clínica Veterinaria Viñas, Carrer de Pitàgores 82, Terrassa',
  // horario por día (0 = domingo): tramos en minutos desde las 00:00. Del cartel de la puerta (dic 2026):
  // mañanas de 10:00 a 13:30 de lunes a viernes; tardes solo con cita; sábados cerrado
  horario: { 1: [[600, 810]], 2: [[600, 810]], 3: [[600, 810]], 4: [[600, 810]], 5: [[600, 810]] },
  // tramo en que, los días que abren, la web dice "por la tarde, solo con cita" en vez de "cerrado"
  // (la clínica no ha dicho hasta qué hora dan citas por la tarde)
  tardeConCita: [810, 1200],
  urgencias: '609 845 534',
  clave: 'vinas-consent-v1',
}, window.CLINICA || {}); // una página puede cambiar cualquier dato definiendo window.CLINICA antes de cargar este archivo

(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- año ---------- */
  const anio = $('#anio'); if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- cabecera y menú ---------- */
  const header = $('#header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const menuBtn = $('.menu-btn'), nav = $('#nav');
  if (menuBtn && nav) {
    const setMenu = open => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú'); };
    menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    $$('a', nav).forEach(a => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  /* ---------- abierto / cerrado ahora (hora de Madrid) ---------- */
  const HORARIO = CONFIG.horario;
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const hhmm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const ahoraMadrid = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
    return { d, m: (+p.hour % 24) * 60 + +p.minute };
  };
  const pintarEstado = () => {
    const el = $('#estado'); if (!el) return;
    const { d, m } = ahoraMadrid();
    const hoy = HORARIO[d] || [];
    const tramo = hoy.find(([a, b]) => m >= a && m < b);
    let txt;
    if (tramo) {
      txt = `Abierto ahora · hasta las ${hhmm(tramo[1])}`;
      el.className = 'estado is-open';
    } else if (hoy.length && CONFIG.tardeConCita && m >= CONFIG.tardeConCita[0] && m < CONFIG.tardeConCita[1]) {
      txt = 'Por la tarde, solo con cita · Pídela online o llámanos';
      el.className = 'estado is-closed';
    } else {
      let next = hoy.find(([a]) => a > m), cuando = 'hoy';
      if (!next) {
        for (let i = 1; i <= 7; i++) {
          const dd = (d + i) % 7;
          if (HORARIO[dd]) { next = HORARIO[dd][0]; cuando = i === 1 ? 'mañana' : `el ${DIAS[dd]}`; break; }
        }
      }
      txt = `Cerrado ahora · abrimos ${cuando} a las ${hhmm(next[0])}. Puedes pedir cita online`;
      el.className = 'estado is-closed';
    }
    $('.estado__txt', el).textContent = txt;
    // la tarjeta flotante de la portada solo se ve cuando la clínica está abierta de verdad
    const chip = $('.hero__ui--estado');
    if (chip) { chip.style.display = tramo ? '' : 'none'; if (tramo) chip.lastChild.textContent = `Abierto · hasta las ${hhmm(tramo[1])}`; }
    $$('#horario tr').forEach(tr => tr.classList.toggle('hoy', +tr.dataset.d === d));
  };
  pintarEstado(); setInterval(pintarEstado, 60000);

  /* ---------- aparición al hacer scroll ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  } else $$('.reveal').forEach(el => el.classList.add('is-in'));

  /* ---------- la nota de Google sube de 0 a 4,8 al verla ---------- */
  const notaEl = $('.js-nota');
  if (notaEl && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const fin = parseFloat(notaEl.dataset.nota), estrellas = $('.nota__estrellas-on'), ancho = estrellas ? estrellas.style.width : '';
    const pinta = v => { notaEl.textContent = v.toFixed(1).replace('.', ','); if (estrellas) estrellas.style.width = (v / 5 * 100) + '%'; };
    pinta(0);
    const ioNota = new IntersectionObserver(es => {
      if (!es[0].isIntersecting) return;
      ioNota.disconnect();
      const t0 = performance.now(), dur = 1400;
      const paso = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); pinta(fin * e); if (p < 1) requestAnimationFrame(paso); else if (estrellas) estrellas.style.width = ancho; };
      requestAnimationFrame(paso);
    }, { threshold: .5 });
    ioNota.observe(notaEl);
  }

  /* ---------- pestañas (servicios): [data-tabs] con botones [role=tab] ---------- */
  $$('[data-tabs]').forEach(box => {
    const tabs = $$('[role="tab"]', box);
    const activar = (t, foco) => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (foco) t.focus();
      const l = t.parentElement; // en móvil la lista se desliza: deja visible la pestaña activa
      if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: l.scrollLeft + t.getBoundingClientRect().left - l.getBoundingClientRect().left - 20, behavior: 'smooth' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activar(t));
      t.addEventListener('keydown', e => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (d) { e.preventDefault(); activar(tabs[(i + d + tabs.length) % tabs.length], true); }
      });
    });
    if (tabs[0]) activar(tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });

  /* ---------- fotos: si una no carga, queda un fondo de color en vez del icono roto ---------- */
  $$('.foto img').forEach(img => {
    const quitar = () => { img.closest('.foto').classList.add('foto--vacia'); img.remove(); };
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) quitar();
    else img.addEventListener('error', quitar, { once: true });
  });

  /* ---------- botones "Pide cita" ---------- */
  $$('.js-cita').forEach(a => a.addEventListener('click', e => {
    if (CONFIG.bookingUrl) { e.preventDefault(); window.open(CONFIG.bookingUrl, '_blank', 'noopener'); return; }
    const motivo = a.dataset.motivo;
    if (motivo) { const sel = $('#f-motivo'); if (sel) sel.value = motivo; }
    setTimeout(() => { const f = $('#f-nombre'); if (f) f.focus({ preventScroll: true }); }, 600);
  }));

  /* ---------- formulario: validación + antispam ---------- */
  const form = $('#form-cita');
  if (form) {
    const t0 = Date.now();
    const msg = $('.form__msg', form);
    const mensajes = {
      nombre: 'Escribe tu nombre.',
      telefono: 'Escribe un teléfono español válido (9 cifras).',
      mascota: '¿Cómo se llama tu mascota?',
      especie: 'Elige perro, gato u otro.',
      motivo: 'Elige el motivo de la cita.',
      privacidad: 'Necesitamos que aceptes la política de privacidad.',
    };
    const validar = el => {
      const campo = el.closest('.campo'); if (!campo) return true;
      const ok = el.checkValidity();
      campo.classList.toggle('is-invalid', !ok);
      el.setAttribute('aria-invalid', !ok);
      const err = $('.error', campo); if (err) err.textContent = ok ? '' : (mensajes[el.name] || 'Revisa este campo.');
      return ok;
    };
    $$('input,select,textarea', form).forEach(el => {
      el.addEventListener('blur', () => { if (el.name !== 'web') validar(el); });
      el.addEventListener('input', () => { if (el.closest('.campo')?.classList.contains('is-invalid')) validar(el); });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      msg.className = 'form__msg'; msg.textContent = '';
      // antispam: campo trampa relleno o envío en menos de 3 s => bot
      if (form.web.value || Date.now() - t0 < 3000) { msg.textContent = 'Gracias. Hemos recibido tu petición.'; return; }
      const campos = $$('input,select,textarea', form).filter(el => el.name !== 'web');
      const invalidos = campos.filter(el => !validar(el));
      if (invalidos.length) { invalidos[0].focus(); msg.classList.add('ko'); msg.textContent = 'Revisa los campos marcados.'; return; }

      const d = Object.fromEntries(new FormData(form));
      const texto = `Hola, quiero pedir cita en ${CONFIG.nombre}.\n\n` +
        `Nombre: ${d.nombre}\nTeléfono: ${d.telefono}\nMascota: ${d.mascota} (${d.especie})\n` +
        `Motivo: ${d.motivo}\nPreferencia: ${d.franja}` + (d.mensaje ? `\n\n${d.mensaje}` : '');

      if (CONFIG.n8n) {
        const boton = $('button[type=submit]', form);
        boton.disabled = true; msg.textContent = 'Enviando tu petición…';
        fetch(CONFIG.n8n, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) })
          .then(r => { if (!r.ok) throw new Error(r.status); })
          .then(() => { msg.classList.add('ok'); msg.textContent = '¡Listo! Hemos recibido tu petición. Te llamaremos para confirmar la cita.'; form.reset(); })
          .catch(() => { CONFIG.n8n = ''; boton.disabled = false; form.requestSubmit(); })
          .finally(() => { boton.disabled = false; });
        return;
      }

      if (CONFIG.whatsapp) {
        window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
        msg.classList.add('ok'); msg.textContent = 'Abriendo WhatsApp con tu petición. Solo tienes que darle a enviar.';
      } else if (CONFIG.email) {
        location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Petición de cita: ' + d.mascota)}&body=${encodeURIComponent(texto)}`;
        msg.classList.add('ok'); msg.textContent = 'Abriendo tu correo con la petición preparada.';
      } else {
        msg.classList.add('ko');
        msg.innerHTML = `La cita online se activará muy pronto. Mientras tanto, llámanos al <a href="tel:+34${CONFIG.telefono.replace(/\D/g, '')}">${CONFIG.telefono}</a> y te atendemos.`;
      }
    });
  }

  /* ---------- cookies (consentimiento) ---------- */
  const KEY = CONFIG.clave;
  const banner = $('#cookies'), prefs = $('#cookies-prefs');
  const leer = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
  const guardar = c => { try { localStorage.setItem(KEY, JSON.stringify({ ...c, fecha: new Date().toISOString() })); } catch {} aplicar(c); if (banner) banner.hidden = true; };

  const cargarMapa = () => {
    const box = $('#mapa'); if (!box || $('iframe', box)) return;
    box.innerHTML = `<iframe title="Mapa: ${CONFIG.mapa}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(CONFIG.mapa)}&output=embed"></iframe>`;
  };
  const cargarAnalitica = () => {
    if (!CONFIG.ga4 || window.gtag) return;
    const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${CONFIG.ga4}`; document.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', CONFIG.ga4, { anonymize_ip: true });
  };
  function aplicar(c) { if (c?.externos) cargarMapa(); if (c?.analitica) cargarAnalitica(); }

  const actual = leer();
  if (actual) aplicar(actual); else if (banner) banner.hidden = false;

  if (banner) banner.addEventListener('click', e => {
    const b = e.target.closest('[data-ck]'); if (!b) return;
    const acc = b.dataset.ck;
    if (acc === 'aceptar') guardar({ analitica: true, externos: true });
    else if (acc === 'rechazar') guardar({ analitica: false, externos: false });
    else if (acc === 'configurar') { prefs.hidden = false; b.textContent = 'Guardar selección'; b.dataset.ck = 'guardar'; }
    else if (acc === 'guardar') guardar({ analitica: $('#ck-analitica').checked, externos: $('#ck-externos').checked });
  });
  $$('[data-cookies-open]').forEach(b => b.addEventListener('click', () => {
    const c = leer() || {}; $('#ck-analitica').checked = !!c.analitica; $('#ck-externos').checked = !!c.externos;
    prefs.hidden = false; banner.hidden = false; banner.querySelector('button').focus();
  }));

  const btnMapa = $('#cargar-mapa');
  if (btnMapa) btnMapa.addEventListener('click', () => { guardar({ ...(leer() || {}), externos: true }); cargarMapa(); });
  /* ---------- barra de progreso y cinta que se mueven con el scroll ---------- */
  const barra = $('.progreso span'), cinta = $('.cinta__pista');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pendiente = false;
  const alScroll = () => {
    pendiente = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (barra) barra.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (cinta && !quieto) {
      const r = cinta.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) {
        const mitad = cinta.scrollWidth / 2;
        const x = ((innerHeight - r.top) * 0.45) % mitad;
        cinta.style.transform = `translateX(${-x}px)`;
      }
    }
  };
  addEventListener('scroll', () => { if (!pendiente) { pendiente = true; requestAnimationFrame(alScroll); } }, { passive: true });
  alScroll();

  /* ---------- escena 3D (solo si el navegador tiene WebGL y no se pide movimiento reducido) ----------
   * No se descarga al abrir la página, para que el texto y los botones salgan al instante:
   * - en escritorio, en cuanto el visitante mueve el ratón, toca o hace scroll, o a los 2,5 s;
   * - en móvil (donde el inicio no la muestra), solo cuando se acerca a "Un día en Viñas". */
  if (document.documentElement.classList.contains('quiere-3d')) {
    let cargada = false;
    const cargar3d = () => {
      if (cargada) return; cargada = true;
      import('./escena3d.js').catch(() => document.documentElement.classList.remove('quiere-3d'));
    };
    if (matchMedia('(max-width: 880px)').matches) {
      const capitulos = $('#un-dia');
      if (capitulos && 'IntersectionObserver' in window) {
        const io3d = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io3d.disconnect(); cargar3d(); } }, { rootMargin: '25% 0px' });
        io3d.observe(capitulos);
      } else cargar3d();
    } else {
      const unaVez = { once: true, passive: true };
      ['pointermove', 'pointerdown', 'scroll', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, cargar3d, unaVez));
      addEventListener('load', () => setTimeout(cargar3d, 2500));
    }
  }
})();
