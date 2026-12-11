/* Clínica Veterinaria Viñas — escena 3D (perro y gato de caricatura)
 * Código fuente. Se compila a assets/escena3d.js con:
 *   npx esbuild src/escena3d.js --bundle --format=esm --minify --outfile=assets/escena3d.js
 * El scroll mueve la cámara por 5 capítulos (data-cap="0..4" en el HTML).
 */
import * as THREE from 'three';

const lienzo = document.getElementById('lienzo3d');
const escenaEl = document.getElementById('escena');
const anclas = [...document.querySelectorAll('[data-cap]')].sort((a, b) => a.dataset.cap - b.dataset.cap);
const puntos = [...document.querySelectorAll('.escena__dots span')];
const movil = matchMedia('(max-width: 880px)');

/* ---------------- renderer ---------------- */
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, movil.matches ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

/* ---------------- entorno para reflejos (estudio suave hecho en código) ---------------- */
{
  const estudio = new THREE.Scene();
  const cielo = new THREE.SphereGeometry(10, 32, 16);
  const col = [], pos = cielo.attributes.position, c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 10;
    c.set(y > 0 ? 0xFFF3E0 : 0x6E9A86).lerp(new THREE.Color(y > 0 ? 0xFFFFFF : 0x2D5A4A), Math.abs(y));
    col.push(c.r, c.g, c.b);
  }
  cielo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  estudio.add(new THREE.Mesh(cielo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const panel = (x, y, z, w, h, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i) }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); estudio.add(m);
  };
  panel(4, 7, 5, 6, 4, 4);     // ventana principal
  panel(-7, 3, -3, 3, 5, 1.6); // contraluz
  panel(-4, 2, 7, 4, 2, 1.2);  // relleno
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(estudio, 0.04).texture;
  scene.environmentIntensity = 0.55;
  pm.dispose();
}

/* ---------------- luces ---------------- */
scene.add(new THREE.HemisphereLight(0xfff4e2, 0x5d7f70, 1.25));
const sol = new THREE.DirectionalLight(0xfff1dc, 2.7);
sol.position.set(3.5, 8, 5);
sol.castShadow = true;
sol.shadow.mapSize.set(movil.matches ? 1024 : 2048, movil.matches ? 1024 : 2048);
Object.assign(sol.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 });
sol.shadow.radius = 5;
sol.shadow.bias = -0.0004;
sol.shadow.normalBias = 0.02;
scene.add(sol);
const contra = new THREE.DirectionalLight(0xffc896, 1.9); // luz de contorno cálida
contra.position.set(-5, 4, -5);
scene.add(contra);
const relleno = new THREE.DirectionalLight(0xd8ecff, 0.55);
relleno.position.set(-5, 2, 6);
scene.add(relleno);

/* ---------------- materiales ---------------- */
const pelo = (c, brillo = 0xffffff) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.66, sheen: 1, sheenColor: new THREE.Color(brillo), sheenRoughness: 0.42 });
const plastico = (c, r = 0.42) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: 0.6, clearcoatRoughness: 0.25 });
const brillante = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
const plano = c => new THREE.MeshBasicMaterial({ color: c });

const M = {
  perro: pelo(0xD07A3D, 0xFFC28A),
  perroMancha: pelo(0xB95A2E, 0xE89A66),
  perroClaro: pelo(0xF2C08A, 0xFFF0DC),
  cejas: pelo(0x8E4220, 0xC9774A),
  collar: plastico(0x2E2E2E, 0.35),
  bocaInterior: plastico(0x6E2224, 0.6),
  irisPerro: brillante(0x5A3015),
  esclera: brillante(0xFFFFFF),
  gato: pelo(0x5A5A5A, 0xB8B8B8),
  gatoBlanco: pelo(0xE0E0E0, 0xFFFFFF),
  irisGato: brillante(0xC9C21E),
  rosaOreja: plastico(0xF3A5B5, 0.55),
  negro: brillante(0x231A15),
  rosa: plastico(0xEE7F86, 0.5),
  rosaSuave: new THREE.MeshStandardMaterial({ color: 0xF59C9C, roughness: 0.8, transparent: true, opacity: 0.55 }),
  teja: plastico(0xC2502F),
  oro: new THREE.MeshPhysicalMaterial({ color: 0xF2C14E, roughness: 0.28, metalness: 0.55, clearcoat: 1 }),
  metal: new THREE.MeshPhysicalMaterial({ color: 0xD6DCE0, roughness: 0.25, metalness: 0.6, clearcoat: 1 }),
  goma: plastico(0x2F3B37, 0.5),
  ambar: brillante(0xE7B33E),
  blanco: plano(0xffffff),
  blancoMate: plastico(0xFFFFFF, 0.35),
  verde: plastico(0x2D6A57, 0.5),
  hierba: new THREE.MeshStandardMaterial({ color: 0x3E7F66, roughness: 0.95 }),
  hierbaClara: new THREE.MeshStandardMaterial({ color: 0x5C9A7E, roughness: 0.95 }),
  base: new THREE.MeshStandardMaterial({ color: 0x1F4D3F, roughness: 0.85 }),
  arbusto: pelo(0x4E9474, 0xA8E0C4),
  amarillo: plastico(0xFFCC3D, 0.35),
  naranja: plastico(0xF08A24, 0.4),
  burbuja: new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV;
      void main(){
        float f = pow(1.0 - abs(dot(vN, vV)), 2.2);
        vec3 iri = 0.55 + 0.45 * cos(6.2831 * (f * 1.3 + vec3(0.0, 0.33, 0.67)));
        float brillo = smoothstep(0.93, 0.985, dot(vN, normalize(vec3(-0.45, 0.6, 0.65))));
        vec3 c = mix(vec3(1.0), iri, 0.65) + brillo;
        gl_FragColor = vec4(c, clamp(f * 0.9 + 0.06 + brillo, 0.0, 1.0));
      }`,
  }),
};

/* ---------------- piezas ---------------- */
const ESF = movil.matches ? new THREE.SphereGeometry(1, 32, 20) : new THREE.SphereGeometry(1, 48, 32);
const cacheCap = new Map();
const capsulaGeo = (r, l) => {
  const k = r + '|' + l;
  if (!cacheCap.has(k)) cacheCap.set(k, new THREE.CapsuleGeometry(r, l, 10, 28));
  return cacheCap.get(k);
};
const sombras = m => { m.castShadow = true; m.receiveShadow = true; return m; };
function bola(padre, mat, r, pos, esc = [1, 1, 1], rot) {
  const m = sombras(new THREE.Mesh(ESF, mat));
  m.scale.set(r * esc[0], r * esc[1], r * esc[2]);
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  padre.add(m);
  return m;
}
function capsula(padre, mat, r, l, pos, rot = [0, 0, 0], esc) {
  const m = sombras(new THREE.Mesh(capsulaGeo(r, l), mat));
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (esc) m.scale.set(...esc);
  padre.add(m);
  return m;
}
function grupo(padre, pos = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(...pos);
  padre.add(g);
  return g;
}
function tubo(padre, mat, pts, r) {
  const curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const m = sombras(new THREE.Mesh(new THREE.TubeGeometry(curva, 64, r, 14, false), mat));
  padre.add(m);
  // tapas redondeadas
  [pts[0], pts[pts.length - 1]].forEach(p => bola(padre, mat, r, p));
  return m;
}
function ojo(padre, x, y, z, r, { esclera = false, iris = null, pupila = 0.5 } = {}) {
  const g = grupo(padre, [x, y, z]);
  if (esclera) {
    bola(g, M.esclera, r, [0, 0, 0], [0.95, 1.12, 0.6]);
    bola(g, iris, r * 0.72, [0, -r * 0.04, r * 0.22], [1, 1.08, 0.6]);
    bola(g, M.negro, r * 0.42, [0, -r * 0.04, r * 0.5], [1, 1.08, 0.5]);
  } else if (iris) {
    bola(g, iris, r, [0, 0, 0], [1, 1.12, 0.62]);
    bola(g, M.negro, r * pupila, [0, 0, r * 0.38], [1, 1.15, 0.55]);
  } else {
    bola(g, M.negro, r, [0, 0, 0], [0.92, 1.15, 0.62]);
  }
  bola(g, M.blanco, r * 0.3, [-r * 0.28, r * 0.38, r * 0.66]).castShadow = false;
  bola(g, M.blanco, r * 0.14, [r * 0.3, -r * 0.3, r * 0.68]).castShadow = false;
  return g;
}

/* ---------------- forma de corazón ---------------- */
const corazonGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.42);
  s.bezierCurveTo(-0.08, -0.32, -0.5, -0.1, -0.5, 0.16);
  s.bezierCurveTo(-0.5, 0.36, -0.36, 0.48, -0.22, 0.48);
  s.bezierCurveTo(-0.1, 0.48, -0.03, 0.42, 0, 0.32);
  s.bezierCurveTo(0.03, 0.42, 0.1, 0.48, 0.22, 0.48);
  s.bezierCurveTo(0.36, 0.48, 0.5, 0.36, 0.5, 0.16);
  s.bezierCurveTo(0.5, -0.1, 0.08, -0.32, 0, -0.42);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 8, curveSegments: 32 });
  g.center();
  return g;
})();

/* ======================= PERRO ======================= */
// Según la hoja de personaje: canela #D07A3D, manchas y orejas #B95A2E, claro #F2C08A,
// collar #2E2E2E con chapa plateada #B8B8B8, nariz negra grande y boca abierta feliz.
function crearPerro() {
  const raiz = new THREE.Group();
  const salto = grupo(raiz);
  const torso = grupo(salto);

  // cuerpo sentado
  bola(torso, M.perro, 0.6, [0, 0.74, -0.02], [1, 1.18, 0.95]);
  bola(torso, M.perroClaro, 0.42, [0, 0.82, 0.3], [0.86, 1.08, 0.6]);           // pecho
  bola(torso, M.perroMancha, 0.36, [-0.42, 0.88, -0.12], [0.5, 0.75, 0.62]);     // mancha costado
  bola(torso, M.perroMancha, 0.3, [0.3, 1.05, -0.38], [0.7, 0.55, 0.5]);         // mancha lomo
  // pelo esponjoso del pecho (gorguera suave)
  [[0, 1.0, 0.42, 0.2], [-0.14, 0.94, 0.4, 0.15], [0.14, 0.94, 0.4, 0.15], [0, 0.82, 0.47, 0.15]].forEach(([x, y, z, r]) => bola(torso, M.perroClaro, r, [x, y, z], [1, 1.05, 0.7]));
  for (const s of [-1, 1]) {
    bola(torso, s < 0 ? M.perro : M.perroMancha, 0.35, [s * 0.42, 0.33, -0.04], [0.8, 0.78, 1.18]); // muslos
    bola(torso, M.perroClaro, 0.17, [s * 0.5, 0.08, 0.34], [1, 0.55, 1.5]);      // patas traseras
    capsula(torso, M.perro, 0.13, 0.5, [s * 0.22, 0.4, 0.38]);                    // patas delanteras
    bola(torso, M.perroClaro, 0.165, [s * 0.22, 0.1, 0.48], [1, 0.62, 1.25]);
    for (const k of [-1, 0, 1]) bola(torso, M.perroMancha, 0.022, [s * 0.22 + k * 0.06, 0.12, 0.66], [1, 1.4, 0.6]).castShadow = false; // deditos
  }
  // collar negro con chapa
  const collar = sombras(new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.07, 18, 64), M.collar));
  collar.position.set(0, 1.22, 0.05); collar.rotation.x = Math.PI / 2 - 0.22;
  torso.add(collar);
  const hebilla = sombras(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.04), M.metal));
  hebilla.position.set(0, 1.13, 0.42); hebilla.rotation.x = -0.25;
  torso.add(hebilla);
  const chapa = sombras(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 40), M.metal));
  chapa.position.set(0, 0.98, 0.47); chapa.rotation.x = Math.PI / 2 - 0.25;
  torso.add(chapa);

  // cola con plumero
  const cola = grupo(torso, [0, 0.32, -0.55]);
  capsula(cola, M.perro, 0.1, 0.4, [0, 0.22, -0.12], [-0.55, 0, 0]);
  bola(cola, M.perroClaro, 0.12, [0, 0.44, -0.26], [0.9, 1.3, 0.9], [-0.55, 0, 0]);

  // cabeza
  const cabeza = grupo(torso, [0, 1.68, 0.08]);
  bola(cabeza, M.perro, 0.55, [0, 0.04, -0.02], [1.05, 0.98, 1]);
  bola(cabeza, M.perro, 0.42, [0, 0.22, 0.05], [1, 0.8, 1]);                       // frente abombada
  for (const s of [-1, 1]) bola(cabeza, M.perroClaro, 0.24, [s * 0.2, -0.14, 0.36], [1, 0.85, 0.9]); // mofletes
  bola(cabeza, M.perroClaro, 0.3, [0, -0.08, 0.5], [1.12, 0.66, 1]);               // hocico
  bola(cabeza, M.negro, 0.14, [0, 0.0, 0.8], [1.3, 0.85, 0.9]);                   // nariz
  bola(cabeza, M.blanco, 0.035, [-0.05, 0.05, 0.9]).castShadow = false;
  // boca abierta: hueco oscuro entre el hocico y la mandíbula, con la lengua fuera
  bola(cabeza, M.bocaInterior, 0.17, [0, -0.25, 0.52], [1.05, 0.5, 0.7]);
  const mandibula = grupo(cabeza, [0, -0.3, 0.46]);
  bola(mandibula, M.perroClaro, 0.2, [0, -0.06, 0.02], [1.02, 0.5, 1]);
  const lengua = bola(mandibula, M.rosa, 0.1, [0, 0.0, 0.17], [0.95, 0.36, 0.85]);
  lengua.userData.base = lengua.scale.y;
  // ojos grandes con iris marrón
  const ojos = [ojo(cabeza, -0.22, 0.17, 0.43, 0.115, { esclera: true, iris: M.irisPerro }), ojo(cabeza, 0.22, 0.17, 0.43, 0.115, { esclera: true, iris: M.irisPerro })];
  for (const s of [-1, 1]) capsula(cabeza, M.cejas, 0.025, 0.12, [s * 0.22, 0.36, 0.44], [0.2, 0, Math.PI / 2 - s * 0.25]);
  // orejas largas y caídas
  const orejas = [-1, 1].map(s => {
    const piv = grupo(cabeza, [s * 0.47, 0.28, -0.04]);
    piv.rotation.z = s * 0.22;
    piv.rotation.x = 0.12;
    capsula(piv, M.perroMancha, 0.21, 0.55, [s * 0.04, -0.38, 0], [0, 0, 0], [1, 1, 0.42]);
    piv.userData.base = s * 0.22;
    return piv;
  });
  // lazo (peluquería)
  const lazo = grupo(cabeza, [0.26, 0.56, 0.08]);
  lazo.rotation.z = -0.35;
  for (const s of [-1, 1]) {
    const c = sombras(new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 24), M.teja));
    c.position.x = s * 0.13; c.rotation.z = s * Math.PI / 2;
    lazo.add(c);
  }
  bola(lazo, M.teja, 0.065, [0, 0, 0]);
  lazo.scale.setScalar(0.001);

  // estetoscopio (consulta)
  const esteto = grupo(torso);
  tubo(esteto, M.goma, [[-0.36, 1.24, -0.02], [-0.41, 1.0, 0.26], [-0.22, 0.8, 0.5], [0, 0.72, 0.58], [0.22, 0.8, 0.5], [0.41, 1.0, 0.26], [0.36, 1.24, -0.02]], 0.026);
  const campana = sombras(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 40), M.metal));
  campana.position.set(0.18, 0.7, 0.6); campana.rotation.x = Math.PI / 2 - 0.25;
  esteto.add(campana);
  esteto.scale.setScalar(0.001);

  raiz.traverse(o => { if (o.isMesh) o.userData.quien = 'perro'; });
  return { raiz, salto, torso, cabeza, cola, orejas, ojos, lengua, lazo, esteto, mandibula };
}

/* ======================= GATO ======================= */
// Según la hoja: gris #5A5A5A, pecho, hocico y patas blancos #E0E0E0, rosa #F3A5B5,
// ojos grandes amarillo verdoso con pupila redonda y cola larga hacia arriba.
function crearGato() {
  const raiz = new THREE.Group();
  const salto = grupo(raiz);
  const torso = grupo(salto);

  bola(torso, M.gato, 0.52, [0, 0.62, -0.02], [0.95, 1.18, 0.92]);
  bola(torso, M.gatoBlanco, 0.36, [0, 0.66, 0.28], [0.8, 1.12, 0.6]);
  for (const s of [-1, 1]) {
    bola(torso, M.gato, 0.3, [s * 0.35, 0.28, -0.06], [0.8, 0.76, 1.12]);
    bola(torso, M.gatoBlanco, 0.13, [s * 0.4, 0.07, 0.26], [1, 0.55, 1.4]);
    capsula(torso, M.gato, 0.1, 0.4, [s * 0.17, 0.34, 0.32]);
    bola(torso, M.gatoBlanco, 0.13, [s * 0.17, 0.09, 0.4], [1, 0.65, 1.25]);
  }

  const cola = grupo(torso, [0.12, 0.14, -0.42]);
  tubo(cola, M.gato, [[0, 0, 0], [0.35, -0.03, -0.12], [0.58, 0.22, -0.2], [0.55, 0.62, -0.18], [0.66, 0.95, -0.08], [0.88, 1.02, 0.02]], 0.08);

  const cabeza = grupo(torso, [0, 1.36, 0.06]);
  bola(cabeza, M.gato, 0.5, [0, 0, 0], [1.2, 0.98, 1]);
  bola(cabeza, M.gato, 0.3, [0, 0.2, 0.08], [1.2, 0.7, 1]);
  for (const s of [-1, 1]) bola(cabeza, M.gatoBlanco, 0.15, [s * 0.1, -0.15, 0.38], [1, 0.8, 0.85]);  // almohadillas del bigote
  bola(cabeza, M.gatoBlanco, 0.12, [0, -0.25, 0.34], [1, 0.6, 0.8]);                                  // barbilla
  bola(cabeza, M.gatoBlanco, 0.13, [0, 0.0, 0.42], [0.5, 1.1, 0.5]);                                  // franja blanca
  bola(cabeza, M.rosa, 0.06, [0, -0.06, 0.53], [1.3, 0.75, 0.8]);
  for (const s of [-1, 1]) {
    const boca = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), M.negro);
    boca.position.set(s * 0.05, -0.17, 0.5); boca.rotation.set(-0.3, 0, Math.PI);
    cabeza.add(boca);
    bola(cabeza, M.rosaSuave, 0.07, [s * 0.38, -0.12, 0.32], [1, 0.6, 0.4]).castShadow = false;
    for (const k of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.5, 6), M.blancoMate);
      b.position.set(s * 0.4, -0.13 + k * 0.035, 0.36); b.rotation.set(0, s * 0.25, Math.PI / 2 + s * k * 0.12);
      cabeza.add(b);
    }
    // orejas grandes
    const o = sombras(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 32), M.gato));
    o.position.set(s * 0.36, 0.45, -0.02); o.rotation.z = -s * 0.36; o.scale.z = 0.6;
    cabeza.add(o);
    const oi = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 32), M.rosaOreja);
    oi.position.set(s * 0.35, 0.42, 0.06); oi.rotation.z = -s * 0.36; oi.scale.z = 0.4;
    cabeza.add(oi);
  }
  const ojos = [ojo(cabeza, -0.23, 0.07, 0.4, 0.14, { iris: M.irisGato, pupila: 0.58 }), ojo(cabeza, 0.23, 0.07, 0.4, 0.14, { iris: M.irisGato, pupila: 0.58 })];

  raiz.traverse(o => { if (o.isMesh) o.userData.quien = 'gato'; });
  return { raiz, salto, torso, cabeza, cola, ojos };
}

/* ======================= DECORADO ======================= */
const mundo = new THREE.Group();
scene.add(mundo);

// isla redondeada
const perfil = [[0, -0.5], [2.7, -0.5], [2.95, -0.42], [3.05, -0.25], [3.02, -0.08], [2.9, 0]].map(([x, y]) => new THREE.Vector2(x, y));
const isla = new THREE.Mesh(new THREE.LatheGeometry(perfil, 96), M.base);
isla.receiveShadow = true;
mundo.add(isla);
const cesped = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.06, 96), M.hierba);
cesped.position.y = 0.0; cesped.receiveShadow = true;
mundo.add(cesped);
const anillo = new THREE.Mesh(new THREE.RingGeometry(1.6, 1.75, 96), M.hierbaClara);
anillo.rotation.x = -Math.PI / 2; anillo.position.y = 0.035; anillo.receiveShadow = true;
mundo.add(anillo);
// arbustos y flores
[[-2.2, 0, -1.4, 0.42], [-1.65, 0, -2.05, 0.3], [2.25, 0, -1.3, 0.36], [2.5, 0, -0.55, 0.24]].forEach(([x, y, z, r]) => {
  bola(mundo, M.arbusto, r, [x, y + r * 0.6, z], [1, 0.85, 1]);
  bola(mundo, M.arbusto, r * 0.7, [x + r * 0.7, y + r * 0.4, z + r * 0.3], [1, 0.85, 1]);
});
[[-2.35, -0.35, 0xC2502F], [2.0, 1.1, 0xF2C14E], [-1.9, 1.35, 0xF6DED3], [1.35, -2.2, 0xC2502F]].forEach(([x, z, c]) => {
  capsula(mundo, M.hierbaClara, 0.018, 0.28, [x, 0.17, z]);
  const f = grupo(mundo, [x, 0.36, z]);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    bola(f, plastico(c, 0.5), 0.06, [Math.cos(a) * 0.07, 0, Math.sin(a) * 0.07], [1, 0.5, 1]);
  }
  bola(f, M.amarillo, 0.045, [0, 0.02, 0]);
});

// huesito flotante
const hueso = grupo(scene, [1.85, 2.5, 0.3]);
capsula(hueso, M.blancoMate, 0.07, 0.42, [0, 0, 0], [0, 0, Math.PI / 2]);
for (const x of [-1, 1]) for (const y of [-1, 1]) bola(hueso, M.blancoMate, 0.085, [x * 0.26, y * 0.07, 0]);

const perro = crearPerro();
mundo.add(perro.raiz);
const gato = crearGato();
gato.raiz.scale.setScalar(0.8);
mundo.add(gato.raiz);

// corazón que late (consulta)
const latido = sombras(new THREE.Mesh(corazonGeo, M.teja));
scene.add(latido);

// escudo de vacunas con cruz
const escudo = grupo(scene);
{
  const s = new THREE.Shape();
  s.moveTo(-0.45, 0.42);
  s.quadraticCurveTo(0, 0.6, 0.45, 0.42);
  s.lineTo(0.45, 0.02);
  s.quadraticCurveTo(0.42, -0.42, 0, -0.62);
  s.quadraticCurveTo(-0.42, -0.42, -0.45, 0.02);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 8, curveSegments: 32 });
  g.center();
  escudo.add(sombras(new THREE.Mesh(g, M.verde)));
  const cruz = new THREE.Group();
  cruz.add(sombras(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.08), M.blancoMate)));
  cruz.add(sombras(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.08), M.blancoMate)));
  cruz.position.z = 0.15;
  escudo.add(cruz);
}
const destellos = [];
const destelloGeo = new THREE.OctahedronGeometry(0.07, 0);
for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(destelloGeo, M.oro); scene.add(d); destellos.push(d); }

// burbujas y patito (peluquería)
const burbujas = [];
for (let i = 0; i < 16; i++) {
  const b = new THREE.Mesh(ESF, M.burbuja);
  b.userData = { a: Math.random() * Math.PI * 2, r: 0.9 + Math.random() * 1.1, v: 0.25 + Math.random() * 0.35, y: Math.random() * 3, s: 0.08 + Math.random() * 0.13 };
  b.renderOrder = 2;
  scene.add(b);
  burbujas.push(b);
}
const patito = grupo(mundo, [0.95, 0, 0.9]);
bola(patito, M.amarillo, 0.22, [0, 0.18, 0], [1.25, 0.85, 1]);
bola(patito, M.amarillo, 0.14, [0.12, 0.42, 0]);
const pico = sombras(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 20), M.naranja));
pico.position.set(0.27, 0.4, 0); pico.rotation.z = -Math.PI / 2; pico.scale.z = 0.6;
patito.add(pico);
for (const z of [-1, 1]) bola(patito, M.negro, 0.025, [0.2, 0.46, z * 0.08]);
capsula(patito, M.amarillo, 0.05, 0.08, [-0.25, 0.3, 0], [0, 0, 0.9]);
patito.rotation.y = -0.9;

// corazones de alegría
const corazones = [];
for (let i = 0; i < 14; i++) {
  const c = new THREE.Mesh(corazonGeo, M.teja);
  c.visible = false;
  c.userData = { vida: 0 };
  scene.add(c);
  corazones.push(c);
}
let corazonIdx = 0;
function lanzarCorazon(origen, fuerza = 1) {
  const c = corazones[corazonIdx++ % corazones.length];
  c.position.copy(origen);
  c.userData = { vida: 1, vx: (Math.random() - 0.5) * 1.4 * fuerza, vy: 1.6 + Math.random() * 1.2, vz: (Math.random() - 0.3) * 0.8, giro: (Math.random() - 0.5) * 3, s: 0.16 + Math.random() * 0.12 };
  c.visible = true;
}

/* ======================= CAPÍTULOS ======================= */
// 0 inicio · 1 consulta · 2 vacunas · 3 peluquería · 4 a casa
const K = [
  { az: 0.42, el: 0.13, dist: 10, ty: 1.05, perroX: -0.62, gatoX: 0.98, gatoS: 0.8 },
  { az: -0.38, el: 0.07, dist: 6.1, ty: 1.3, perroX: 0, gatoX: 2.4, gatoS: 0 },
  { az: 0.5, el: 0.16, dist: 6.6, ty: 1.35, perroX: -0.35, gatoX: 2.4, gatoS: 0 },
  { az: -0.62, el: 0.3, dist: 7.8, ty: 1.05, perroX: 0, gatoX: -2.4, gatoS: 0 },
  { az: 0.08, el: 0.15, dist: 10, ty: 1.05, perroX: -0.62, gatoX: 0.98, gatoS: 0.8 },
];
const suave = x => x * x * (3 - 2 * x);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const peso = (t, i) => suave(clamp(1 - Math.abs(t - i) * 1.6));   // presencia del capítulo i

let tScroll = 0, tSuave = 0;
let anclaY = [];
function medir() {
  anclaY = anclas.map(a => a.getBoundingClientRect().top + scrollY);
}
function leerScroll() {
  const y = scrollY + 1;
  let t = 0;
  for (let i = 0; i < anclaY.length - 1; i++) {
    if (y >= anclaY[i]) t = i + clamp((y - anclaY[i]) / (anclaY[i + 1] - anclaY[i]));
  }
  tScroll = clamp(t, 0, anclaY.length - 1);
  const activo = Math.round(tScroll);
  puntos.forEach((p, i) => p.classList.toggle('on', i === activo));
  escenaEl.classList.toggle('en-inicio', tScroll < 0.6);
}

/* ---------------- tamaño ---------------- */
let ancho = 1, alto = 1;
function redimensionar() {
  ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
  renderer.setSize(ancho, alto, false);
  camera.aspect = ancho / alto;
  // encuadre: en escritorio los personajes a la derecha, en móvil arriba
  if (ancho / alto > 1.05) camera.setViewOffset(ancho, alto, -ancho * 0.23, 0, ancho, alto);
  else camera.setViewOffset(ancho, alto, 0, alto * (alto < 740 ? 0.24 : 0.17), ancho, alto);
  camera.updateProjectionMatrix();
  medir(); leerScroll();
}

/* ---------------- interacción ---------------- */
const puntero = new THREE.Vector2(0, 0), punteroSuave = new THREE.Vector2();
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const saltos = { perro: { y: 0, v: 0 }, gato: { y: 0, v: 0 } };
let alegria = 0;

function quienEn(x, y) {
  const r = lienzo.getBoundingClientRect();
  ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hit = ray.intersectObjects([perro.raiz, gato.raiz], true)[0];
  return hit ? hit.object.userData.quien : null;
}
addEventListener('pointermove', e => {
  puntero.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
}, { passive: true });
let ultimoHover = 0;
escenaEl.addEventListener('pointermove', e => {
  const ahora = performance.now();
  if (ahora - ultimoHover < 80) return;
  ultimoHover = ahora;
  const interactivo = e.target.closest('a,button,input,select,textarea,label,.cap-card,.float-card');
  escenaEl.classList.toggle('sobre-mascota', !interactivo && !!quienEn(e.clientX, e.clientY));
});
escenaEl.addEventListener('click', e => {
  if (e.target.closest('a,button,input,select,textarea,label,.cap-card,.float-card')) return;
  const q = quienEn(e.clientX, e.clientY);
  if (!q) return;
  const s = saltos[q];
  if (s.y < 0.05) s.v = 4.2;
  alegria = 1;
  const cab = (q === 'perro' ? perro : gato).cabeza;
  const p = new THREE.Vector3(); cab.getWorldPosition(p);
  for (let i = 0; i < 5; i++) lanzarCorazon(p.clone().add(new THREE.Vector3(0, 0.4, 0)));
  if (window.gtag) window.gtag('event', 'mimo_mascota', { mascota: q });
});

/* ---------------- bucle ---------------- */
const reloj = new THREE.Clock();
let visible = true, enPantalla = true;
let parpadeo = { perro: 2, gato: 3.4 };
const tmp = new THREE.Vector3();
const objetivo = new THREE.Vector3();
const camPos = new THREE.Vector3();
let primerFrame = true;

function animar() {
  requestAnimationFrame(animar);
  if (!visible || !enPantalla) { reloj.getDelta(); return; }
  const dt = Math.min(reloj.getDelta(), 0.05);
  const T = reloj.elapsedTime;
  const k = 1 - Math.exp(-dt * 5);

  tSuave += (tScroll - tSuave) * (primerFrame ? 1 : k);
  const i0 = Math.floor(tSuave), i1 = Math.min(i0 + 1, K.length - 1), f = suave(tSuave - i0);
  const a = K[i0], b = K[i1];
  const v = key => lerp(a[key], b[key], f);

  // cámara en órbita según el capítulo + un poco de paralaje con el ratón
  punteroSuave.lerp(puntero, k * 0.6);
  const az = v('az') + punteroSuave.x * 0.08, el = v('el') + punteroSuave.y * 0.04;
  const dist = v('dist') * (camera.aspect < 1 ? 1.25 + (1 - camera.aspect) * 1.1 : 1);
  objetivo.set(0, v('ty'), 0);
  camPos.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(dist).add(objetivo);
  camera.position.copy(camPos);
  camera.lookAt(objetivo);

  const w1 = peso(tSuave, 1), w2 = peso(tSuave, 2), w3 = peso(tSuave, 3), w4 = peso(tSuave, 4), w0 = peso(tSuave, 0);
  alegria = Math.max(0, alegria - dt * 0.6);
  const feliz = Math.max(w4, w0 * 0.5, alegria);

  /* ---- perro ---- */
  perro.raiz.position.x = v('perroX');
  perro.raiz.rotation.y = lerp(0.18, -0.25, w2) + (w3 * 0.2);
  for (const [q, obj] of [['perro', perro], ['gato', gato]]) {
    const s = saltos[q];
    s.v -= 14 * dt; s.y = Math.max(0, s.y + s.v * dt);
    if (s.y === 0) s.v = 0;
    obj.salto.position.y = s.y;
    obj.torso.scale.set(1 + Math.sin(T * 2.2) * 0.008, 1 + Math.sin(T * 2.2) * 0.018, 1);
    // parpadeo
    parpadeo[q] -= dt;
    const cerrado = parpadeo[q] < 0.12 && parpadeo[q] > 0;
    if (parpadeo[q] < 0) parpadeo[q] = 2.5 + Math.random() * 3;
    obj.ojos.forEach(o => { o.scale.y += ((cerrado ? 0.1 : 1) - o.scale.y) * 0.6; });
    // mirar al puntero
    const cabRotY = punteroSuave.x * 0.55, cabRotX = -punteroSuave.y * 0.25;
    obj.cabeza.rotation.y += (cabRotY - obj.cabeza.rotation.y) * k;
    obj.cabeza.rotation.x += (cabRotX - obj.cabeza.rotation.x) * k;
  }
  // salto feliz automático en el capítulo final
  if (w4 > 0.8 && Math.sin(T * 2.4) > 0.995 && saltos.perro.y === 0) saltos.perro.v = 3.2;
  perro.cabeza.rotation.z = Math.sin(T * 1.3) * 0.04 + w1 * 0.16 - w3 * 0.08;
  perro.cola.rotation.z = Math.sin(T * (8 + feliz * 10)) * (0.35 + feliz * 0.35);
  perro.cola.rotation.x = -0.15 - feliz * 0.25;
  perro.orejas.forEach((o, idx) => {
    const s = idx ? 1 : -1;
    o.rotation.z = o.userData.base + Math.sin(T * 3 + idx) * 0.05 - perro.cabeza.rotation.y * 0.12 + saltos.perro.v * 0.03 * s;
  });
  perro.lengua.scale.y = perro.lengua.userData.base * (1 + Math.sin(T * 9) * 0.12 * feliz);
  perro.mandibula.rotation.x = 0.04 + Math.max(0, Math.sin(T * 9)) * 0.06 * feliz;
  perro.esteto.scale.setScalar(Math.max(0.001, suave(w1)));
  perro.lazo.scale.setScalar(Math.max(0.001, suave(clamp((tSuave - 2.5) * 2)) ));

  /* ---- gato ---- */
  const gs = Math.max(0.001, v('gatoS'));
  gato.raiz.scale.setScalar(gs);
  gato.raiz.position.set(v('gatoX'), 0, 0.35);
  gato.raiz.rotation.y = -0.35;
  gato.raiz.visible = gs > 0.01;
  gato.cola.rotation.y = Math.sin(T * 1.6) * 0.25;
  gato.cola.rotation.z = Math.sin(T * 1.1) * 0.1;
  if (w4 > 0.8 && Math.sin(T * 2.4 + 1.6) > 0.995 && saltos.gato.y === 0) saltos.gato.v = 3;

  /* ---- corazón que late (consulta) ---- */
  const lat = 1 + Math.pow(Math.max(0, Math.sin(T * 7.5)), 8) * 0.22;
  latido.scale.setScalar(Math.max(0.001, w1 * 0.55 * lat));
  latido.position.set(perro.raiz.position.x + 1.05, 2.05 + Math.sin(T * 1.6) * 0.06, 0.25);
  latido.rotation.set(0, Math.sin(T) * 0.35, Math.sin(T * 0.8) * 0.08);

  /* ---- escudo y destellos (vacunas) ---- */
  escudo.scale.setScalar(Math.max(0.001, w2 * 0.95));
  escudo.position.set(perro.raiz.position.x + 1.25, 1.85 + Math.sin(T * 1.4) * 0.08, 0.2);
  escudo.rotation.set(0.05, -0.35 + Math.sin(T * 0.9) * 0.25, Math.sin(T * 1.2) * 0.05);
  destellos.forEach((d, i) => {
    const ang = T * 0.9 + (i / destellos.length) * Math.PI * 2;
    d.position.set(perro.raiz.position.x + Math.cos(ang) * 1.25, 1.1 + Math.sin(ang * 2 + i) * 0.5, Math.sin(ang) * 1.25);
    d.rotation.set(T * 2 + i, T * 3, 0);
    d.scale.setScalar(Math.max(0.001, w2 * (0.8 + Math.sin(T * 6 + i) * 0.3)));
  });

  /* ---- burbujas y patito (peluquería) ---- */
  burbujas.forEach(bb => {
    const u = bb.userData;
    u.y += u.v * dt; if (u.y > 3.4) u.y = 0;
    const ang = u.a + T * 0.3;
    bb.position.set(Math.cos(ang) * u.r, 0.2 + u.y, Math.sin(ang) * u.r * 0.8);
    const vida = Math.sin((u.y / 3.4) * Math.PI);
    bb.scale.setScalar(Math.max(0.001, u.s * w3 * (0.4 + vida)));
  });
  patito.scale.setScalar(Math.max(0.001, w3));
  patito.position.y = Math.abs(Math.sin(T * 3)) * 0.05;

  /* ---- huesito ---- */
  hueso.position.set(perro.raiz.position.x + 2.3, 2.55 + Math.sin(T * 1.3) * 0.12, 0.3);
  hueso.rotation.set(Math.sin(T) * 0.2, T * 0.6, 0.35);
  hueso.scale.setScalar(Math.max(0.001, w0));

  /* ---- corazones ---- */
  if (w4 > 0.85 && Math.random() < dt * 2.2) {
    perro.cabeza.getWorldPosition(tmp); tmp.y += 0.5; tmp.x += 0.6;
    lanzarCorazon(tmp, 0.7);
  }
  corazones.forEach(c => {
    const u = c.userData;
    if (!c.visible) return;
    u.vida -= dt * 0.55;
    if (u.vida <= 0) { c.visible = false; return; }
    u.vy -= dt * 1.2;
    c.position.x += u.vx * dt; c.position.y += u.vy * dt; c.position.z += u.vz * dt;
    c.rotation.y += u.giro * dt;
    const s = u.s * suave(clamp(u.vida * 3)) * suave(clamp((1 - u.vida) * 8));
    c.scale.setScalar(Math.max(0.001, s));
  });

  renderer.render(scene, camera);
  if (primerFrame) {
    primerFrame = false;
    document.documentElement.classList.add('con-3d');
  }
}

/* ---------------- arranque ---------------- */
new ResizeObserver(redimensionar).observe(lienzo);
addEventListener('scroll', leerScroll, { passive: true });
addEventListener('load', () => { medir(); leerScroll(); });
document.addEventListener('visibilitychange', () => { visible = !document.hidden; });
// en móvil el inicio tapa la escena: solo se dibuja cuando asoman los capítulos
new IntersectionObserver(es => { enPantalla = es[0].isIntersecting; }).observe(movil.matches ? document.getElementById('un-dia') : escenaEl);
redimensionar();
tSuave = tScroll;
animar();
