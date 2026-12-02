/* ==========================================================================
   La scène 3D — Three.js
   · l'ongle amande du hero, qui se vernit (balayage cuticule → pointe)
   · la goutte de vernis de l'intro
   · un « studio » qui calcule les visuels du lookbook et de la carte
   ========================================================================== */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, BufferGeometry, BufferAttribute,
  SphereGeometry, PlaneGeometry, MeshPhysicalMaterial, MeshBasicMaterial, Color,
  CanvasTexture, SRGBColorSpace, PMREMGenerator, BackSide, DoubleSide,
  NeutralToneMapping, DirectionalLight, MathUtils,
  Shape, Path, ExtrudeGeometry, TorusGeometry, Raycaster, Vector2,
} from 'three';
import { finition, TEINTES } from './teintes.js';

const BORDEAUX = new Color('#6E1F2B');

/* ---------- La forme : un ongle amande, bombé, à bord fin ----------
   v va de la cuticule (0) à la pointe (1) ; s fait le tour de la section.
   La section est une lentille : dessus bombé, dessous parallèle, bords
   qui se rejoignent — comme un vrai ongle, pas une pastille extrudée. */
function demiLargeur(v, ronde = false) {
  const c = .2, corps = ronde ? .5 : .4;
  let f;
  if (v < c) f = Math.sqrt(1 - ((c - v) / c) ** 2);
  else if (v < corps) f = 1;
  else if (ronde) f = Math.sqrt(1 - ((v - corps) / (1 - corps)) ** 2); // bout ovale
  else f = Math.cos(((v - corps) / (1 - corps)) * Math.PI / 2) ** .85;
  return f * (1 + .04 * Math.sin(v * Math.PI));
}

function geometrieOngle({ segV = 150, segS = 96, ronde = false } = {}) {
  const L = 1, W = .27, bombe = .1, epaisseur = .03, courbe = .05;
  const nb = (segV + 1) * (segS + 1);
  const pos = new Float32Array(nb * 3), uv = new Float32Array(nb * 2);
  let p = 0, q = 0;
  for (let i = 0; i <= segV; i++) {
    const v = i / segV;
    const hw = W * demiLargeur(v, ronde);
    const relatif = hw / W;
    const y = v * L - L / 2;
    const zLong = -courbe * ((v - .3) / .7) ** 2;
    for (let j = 0; j <= segS; j++) {
      const s = (j / segS) * Math.PI * 2;
      const cs = Math.cos(s), sn = Math.sin(s);
      const x = hw * cs;
      const z = bombe * relatif * (1 - cs * cs) + .5 * epaisseur * Math.sqrt(relatif) * sn + zLong;
      pos[p++] = x; pos[p++] = y; pos[p++] = z;
      uv[q++] = .5 + .5 * cs; uv[q++] = v;
    }
  }
  const idx = [];
  for (let i = 0; i < segV; i++) {
    for (let j = 0; j < segS; j++) {
      const a = i * (segS + 1) + j, b = a + segS + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('uv', new BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- La goutte : une sphère étirée en larme ---------- */
function geometrieGoutte() {
  const g = new SphereGeometry(1, 72, 54);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y > 0) {
      const k = y ** 1.4;
      x *= 1 - .62 * k; z *= 1 - .62 * k; y *= 1 + .9 * y * y;
    }
    p.setXYZ(i, x, y, z);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------- Le nuancier en éventail ----------
   Une baguette d'acrylique transparent, percée au pied pour l'anneau, et une
   capsule amande vernie au bout — comme les éventails des ateliers. */
const BAGUETTE = 2.3;          // longueur d'une baguette
const RAYON_EVENTAIL = 2.95;   // du pivot au bout des capsules
function geometrieBaguette() {
  const s = new Shape();
  const w0 = .075, w1 = .105;
  s.moveTo(0, -w0);
  s.lineTo(BAGUETTE, -w1);
  s.quadraticCurveTo(BAGUETTE + .05, 0, BAGUETTE, w1);
  s.lineTo(0, w0);
  s.absarc(0, 0, w0, Math.PI / 2, Math.PI * 1.5, false);
  const trou = new Path();
  trou.absarc(0, 0, .034, 0, Math.PI * 2, true);
  s.holes.push(trou);
  const g = new ExtrudeGeometry(s, { depth: .014, bevelEnabled: true, bevelThickness: .005, bevelSize: .006, bevelSegments: 2, curveSegments: 18 });
  g.translate(0, 0, -.007);
  return g;
}

/* ---------- Textures de vernis, mises en cache ---------- */
const cacheTextures = new Map();
function texture(cle, l = 256, h = 512) {
  const k = `${cle}@${l}`;
  if (cacheTextures.has(k)) return cacheTextures.get(k);
  const toile = document.createElement('canvas');
  toile.width = l; toile.height = h;
  finition(cle).peindre(toile.getContext('2d'), l, h);
  const t = new CanvasTexture(toile);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 4;
  cacheTextures.set(k, t);
  return t;
}

/* ---------- Le vernis : un matériau physique qui sait se « repeindre » ----------
   Deux vernis (A, l'ancien ; B, le nouveau) et un front de pinceau uBalai qui
   monte de la cuticule vers la pointe. Métal et rugosité suivent le front :
   le chrome n'apparaît que là où le pinceau est passé. */
function materiauVernis(env, cle) {
  const f = finition(cle);
  const u = {
    uA: { value: texture(cle) }, uB: { value: texture(cle) },
    uBalai: { value: 1.2 },
    uMetalA: { value: f.matiere.metal }, uMetalB: { value: f.matiere.metal },
    uRugoA: { value: f.matiere.rugo }, uRugoB: { value: f.matiere.rugo },
  };
  const m = new MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .15,
    clearcoat: 1, clearcoatRoughness: .04,
    iridescence: f.matiere.iris, iridescenceIOR: 1.32,
    envMap: env, envMapIntensity: 1.15,
    specularIntensity: 1,
  });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vNUv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvNUv = uv;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec2 vNUv;
        uniform sampler2D uA; uniform sampler2D uB; uniform float uBalai;
        uniform float uMetalA; uniform float uMetalB; uniform float uRugoA; uniform float uRugoB;
        float nacreFront() {
          float bord = vNUv.y + .035 * sin(vNUv.x * 14.0) + .02 * sin(vNUv.x * 31.0 + 1.3);
          return 1.0 - smoothstep(uBalai - .05, uBalai, bord);
        }`)
      .replace('#include <map_fragment>', `
        float nf = nacreFront();
        vec4 tA = texture2D(uA, vNUv); vec4 tB = texture2D(uB, vNUv);
        diffuseColor.rgb *= mix(tA.rgb, tB.rgb, nf);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(uRugoA, uRugoB, nf);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mix(uMetalA, uMetalB, nf);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float bande = smoothstep(uBalai - .09, uBalai - .035, vNUv.y) * (1.0 - smoothstep(uBalai - .035, uBalai, vNUv.y));
        totalEmissiveRadiance += vec3(.16, .14, .13) * bande * step(uBalai, 1.1);`);
  };
  m.userData.u = u;
  m.userData.cle = cle;
  return m;
}

/* ---------- Le studio : un environnement fait de boîtes à lumière ----------
   Ce sont ces bandes lumineuses qui dessinent les reflets longs sur l'ongle. */
function environnement(renderer) {
  const sc = new Scene();
  const salle = new SphereGeometry(20, 48, 24);
  const haut = new Color('#b9b1ac'), milieu = new Color('#5c5553'), bas = new Color('#221e1d');
  const couleurs = [], p = salle.attributes.position, c = new Color();
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / 20; // -1 (sol) → 1 (plafond)
    if (t > 0) c.copy(milieu).lerp(haut, Math.pow(t, .8)); else c.copy(milieu).lerp(bas, Math.pow(-t, .6));
    couleurs.push(c.r, c.g, c.b);
  }
  salle.setAttribute('color', new BufferAttribute(new Float32Array(couleurs), 3));
  sc.add(new Mesh(salle, new MeshBasicMaterial({ vertexColors: true, side: BackSide })));
  const panneau = (l, h, intensite, [x, y, z], teinte = '#ffffff') => {
    const m = new Mesh(new PlaneGeometry(l, h), new MeshBasicMaterial({ color: new Color(teinte).multiplyScalar(intensite), side: DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m);
  };
  panneau(12, 1.6, 9, [0, 9, 4]);              // bande haute : le long reflet
  panneau(2.6, 11, 5, [-8, 1, 5]);             // boîte à lumière gauche
  panneau(.9, 11, 8, [8, .5, 3]);              // liseré droit, net
  panneau(10, 4, 2.2, [0, -5, 8], '#ffe2d6');  // débouché chaud, face
  panneau(7, 7, 1.8, [0, 1, -9], '#ddd2ff');   // contre-jour froid (irisation)
  panneau(1.6, 1.6, 6, [4, 5, 8]);             // point brillant
  const pm = new PMREMGenerator(renderer);
  const tex = pm.fromScene(sc, .025).texture;
  pm.dispose();
  return tex;
}

/* ========================================================================== */

export function creerScene(canvas, { leger = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, leger ? 1.5 : 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, .1, 50);
  camera.position.set(0, 0, 7);
  const env = environnement(renderer);

  const lumiere = new DirectionalLight(0xffffff, 1.4);
  lumiere.position.set(-2, 4, 5);
  scene.add(lumiere);

  /* L'ongle */
  const geo = geometrieOngle(leger ? { segV: 96, segS: 64 } : {});
  const vernis = materiauVernis(env, 'nude');
  const ongle = new Mesh(geo, vernis);
  const pivot = new Group();
  pivot.add(ongle);
  scene.add(pivot);

  /* La goutte */
  const matGoutte = new MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: .02, transparent: true, opacity: .3,
    clearcoat: 1, clearcoatRoughness: 0, iridescence: 1, iridescenceIOR: 1.4,
    envMap: env, envMapIntensity: 1.4,
  });
  const goutte = new Mesh(geometrieGoutte(), matGoutte);
  goutte.visible = false;
  scene.add(goutte);

  /* Le nuancier en éventail : une baguette par teinte, montées sur un anneau */
  const eventail = new Group();
  eventail.visible = false;
  scene.add(eventail);
  const geoBaguette = geometrieBaguette();
  const geoCapsule = geometrieOngle({ segV: 64, segS: 40, ronde: true });
  const matBaguette = new MeshPhysicalMaterial({
    color: 0xffffff, transparent: true, opacity: .13, roughness: .05, metalness: 0,
    clearcoat: 1, clearcoatRoughness: .04, envMap: env, envMapIntensity: 1.8,
    depthWrite: false, side: DoubleSide,
  });
  const baguettes = TEINTES.map((t, i) => {
    const bras = new Group();                 // tourne autour de l'anneau
    const glisse = new Group();               // sort de l'éventail au survol
    const b = new Mesh(geoBaguette, matBaguette);
    const capsule = new Mesh(geoCapsule, materiauVernis(env, t.cle));
    capsule.scale.setScalar(.56);
    capsule.rotation.z = -Math.PI / 2;        // la pointe vers l'extérieur
    capsule.position.set(BAGUETTE + .17, 0, .028);
    b.renderOrder = i * 2 + 1; capsule.renderOrder = i * 2;
    b.userData.i = capsule.userData.i = i;
    glisse.add(b, capsule);
    bras.add(glisse);
    bras.position.z = i * .018;               // chaque baguette devant la précédente
    eventail.add(bras);
    return { bras, glisse, b, capsule, lev: 0, ouv: 0 };
  });
  const anneau = new Mesh(new TorusGeometry(.2, .03, 20, 80), new MeshPhysicalMaterial({ color: 0xe8e8e8, metalness: 1, roughness: .1, envMap: env, envMapIntensity: 1.3 }));
  anneau.rotation.set(.3, Math.PI / 2.3, 0);
  anneau.position.z = TEINTES.length * .009;
  eventail.add(anneau);
  const cibles = baguettes.flatMap((b) => [b.capsule, b.b]);
  const rayon = new Raycaster(), ndc = new Vector2();
  /* x, y : le pivot (l'anneau), en fraction de l'écran ; s : rayon en fraction de
     la hauteur d'écran ; ouverture : 0 fermé → 1 déployé ; survol / choix : index */
  const etatEventail = { x: 0, y: 0, s: 0, rz: 0, ouverture: 0, entree: 1, choix: -1, visible: false };
  const ANGLE_HAUT = .16, ANGLE_BAS = -1.62;

  /* État public — app.js le tweene avec GSAP, la boucle le lit.
     x, y : position en fraction de la demi-largeur / demi-hauteur de l'écran
     s    : hauteur de l'ongle en fraction de la hauteur d'écran
     rz   : inclinaison ; tour : rotation de présentation ; o : visibilité */
  const pose = { x: 0, y: 0, s: 0, rz: -.3, tour: 0 };
  const etatGoutte = { y: 1.4, s: .085, etire: 0, ecrase: 0, teinte: 0, visible: false };
  const souris = { x: 0, y: 0, lx: 0, ly: 0 };

  let actif = true, l = 1, h = 1, raf = 0, t0 = performance.now();

  function taille() {
    l = canvas.clientWidth || innerWidth; h = canvas.clientHeight || innerHeight;
    renderer.setSize(l, h, false);
    camera.aspect = l / h;
    camera.updateProjectionMatrix();
  }
  taille();
  addEventListener('resize', taille);

  addEventListener('pointermove', (e) => {
    souris.x = (e.clientX / innerWidth) * 2 - 1;
    souris.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  const hauteurVue = () => 2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2));
  const fondu = new Color();

  function rendre(now) {
    const t = (now - t0) / 1000;
    const hv = hauteurVue(), lv = hv * camera.aspect;
    souris.lx += (souris.x - souris.lx) * .06;
    souris.ly += (souris.y - souris.ly) * .06;

    pivot.visible = pose.s > .001;
    pivot.position.set(pose.x * lv / 2 + souris.lx * .03 * lv, pose.y * hv / 2 - souris.ly * .02 * hv, 0);
    pivot.scale.setScalar(pose.s * hv);
    pivot.rotation.set(
      -.22 + souris.ly * .28 + Math.sin(t * .7) * .04,
      Math.sin(t * .45) * .42 + souris.lx * .45 + pose.tour,
      pose.rz + Math.sin(t * .3) * .03,
    );

    goutte.visible = etatGoutte.visible;
    if (goutte.visible) {
      const r = etatGoutte.s * hv;
      goutte.position.set(0, etatGoutte.y * hv / 2, .5);
      goutte.scale.set(r * (1 - .25 * etatGoutte.etire + .8 * etatGoutte.ecrase), r * (1 + .5 * etatGoutte.etire - .65 * etatGoutte.ecrase), r * (1 + .8 * etatGoutte.ecrase));
      goutte.rotation.y = t * .8;
      fondu.set(0xffffff).lerp(BORDEAUX, etatGoutte.teinte);
      matGoutte.color.copy(fondu);
      matGoutte.opacity = .3 + .7 * etatGoutte.teinte;
      matGoutte.iridescence = 1 - .75 * etatGoutte.teinte;
    }

    const ev = etatEventail;
    eventail.visible = ev.visible && ev.s > 0 && ev.entree > .001;
    if (eventail.visible) {
      eventail.position.set(ev.x * lv / 2, ev.y * hv / 2, 0);
      eventail.scale.setScalar(ev.s * hv / RAYON_EVENTAIL * (.55 + .45 * ev.entree));
      eventail.rotation.set(-.16 + souris.ly * .1, .2 + souris.lx * .16, ev.rz + Math.sin(t * .4) * .012);
      const n = baguettes.length - 1;
      baguettes.forEach((b, i) => {
        const k = i / n;
        // les baguettes partent l'une après l'autre, comme un éventail qu'on déplie
        const cible = MathUtils.clamp(ev.ouverture * ev.entree * 1.35 - k * .35, 0, 1);
        b.ouv += (cible - b.ouv) * .12;
        const o = 1 - (1 - b.ouv) ** 3;
        b.bras.rotation.z = ANGLE_HAUT + (ANGLE_BAS - ANGLE_HAUT) * k * o + Math.sin(t * .7 + i * .5) * .004;
        const lev = i === ev.choix ? .12 : 0; // seule la teinte choisie sort, pas de réaction au survol
        b.lev += (lev - b.lev) * .14;
        b.glisse.position.x = b.lev;
      });
    }
    renderer.render(scene, camera);
  }

  function boucle(now) {
    raf = actif ? requestAnimationFrame(boucle) : 0;
    rendre(now);
  }
  raf = requestAnimationFrame(boucle);

  /* ---------- Vernir : le pinceau passe de la cuticule à la pointe ---------- */
  let anim = null;
  function vernir(cle, { instant = false } = {}) {
    const u = vernis.userData.u;
    if (vernis.userData.cle === cle && !instant) return;
    const f = finition(cle);
    if (anim) anim.progress(1).kill();
    u.uB.value = texture(cle);
    u.uMetalB.value = f.matiere.metal;
    u.uRugoB.value = f.matiere.rugo;
    vernis.userData.cle = cle;
    const finir = () => {
      u.uA.value = u.uB.value; u.uMetalA.value = u.uMetalB.value; u.uRugoA.value = u.uRugoB.value;
      u.uBalai.value = 1.2;
    };
    if (instant || !window.gsap) { vernis.iridescence = f.matiere.iris; finir(); return; }
    u.uBalai.value = -.1;
    anim = window.gsap.timeline({ onComplete: finir })
      .to(u.uBalai, { value: 1.2, duration: 1.15, ease: 'power2.inOut' }, 0)
      .to(vernis, { iridescence: f.matiere.iris, duration: 1.1, ease: 'power1.inOut' }, 0)
      .to(pose, { tour: `+=${Math.PI * 2}`, duration: 1.5, ease: 'power3.inOut' }, 0);
  }

  /* Quelle baguette se trouve sous le pointeur ? (-1 : aucune) */
  function toucher(cx, cy) {
    if (!eventail.visible) return -1;
    ndc.set((cx / l) * 2 - 1, -(cy / h) * 2 + 1);
    rayon.setFromCamera(ndc, camera);
    const touche = rayon.intersectObjects(cibles, false)[0];
    return touche ? touche.object.userData.i : -1;
  }

  return {
    pose, goutte: etatGoutte, eventail: etatEventail,
    vernir, toucher,
    activer(oui) {
      if (oui === actif) return;
      actif = oui;
      canvas.style.visibility = oui ? 'visible' : 'hidden';
      if (oui && !raf) raf = requestAnimationFrame(boucle);
    },
    get actif() { return actif; },
  };
}

/* ==========================================================================
   Le studio photo : rend une « réalisation » (quatre ongles en éventail)
   pour chaque finition, dans un second contexte WebGL que l'on jette ensuite.
   ========================================================================== */
const FONDS = {
  nude: ['#E9DCD3', '#CDB6A9'], rose: ['#F3E9E2', '#D8C2B8'], corail: ['#EFE3D9', '#D4BFAF'],
  bordeaux: ['#F4EEE8', '#D9CBC0'], encre: ['#EDE6DF', '#CFC3BA'], sable: ['#F1E8DF', '#D4C4B5'],
  chrome: ['#3A3536', '#141212'], opale: ['#E6DBE3', '#BFAFBC'], french: ['#7A2734', '#4E121C'],
  babyboomer: ['#EEE2DA', '#CBB4A8'], 'french-bordeaux': ['#F3ECE6', '#D6C7BC'], mariee: ['#F5EFEA', '#D9CCC3'],
  'art-or': ['#2A2425', '#141212'], 'art-points': ['#E9DED5', '#C9B8AC'], 'art-marbre': ['#6E1F2B', '#3E0E16'],
};

function textureFond([clair, sombre]) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(200, 170, 10, 256, 256, 420);
  g.addColorStop(0, clair); g.addColorStop(1, sombre);
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  // grain fin, pour l'aspect papier photo
  const img = x.getImageData(0, 0, 512, 512), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(img, 0, 0);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

function textureOmbre() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(20,10,10,.55)'); g.addColorStop(1, 'rgba(20,10,10,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

export async function studio(cles, { largeur = 720, hauteur = 900 } = {}) {
  const toile = document.createElement('canvas');
  const renderer = new WebGLRenderer({ canvas: toile, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(largeur, hauteur, false);
  renderer.toneMapping = NeutralToneMapping;
  const env = environnement(renderer);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, largeur / hauteur, .1, 50);
  camera.position.set(0, 0, 6);
  const lum = new DirectionalLight(0xffffff, 1.5); lum.position.set(-3, 4, 5); scene.add(lum);

  const fond = new Mesh(new PlaneGeometry(9, 11), new MeshBasicMaterial({ toneMapped: false }));
  fond.position.z = -1.6;
  scene.add(fond);

  const geo = geometrieOngle({ segV: 110, segS: 72 });
  const ombreTex = textureOmbre();
  const doigts = [
    { x: -.72, y: -.38, s: .8, rz: .3 },
    { x: -.25, y: .1, s: 1, rz: .1 },
    { x: .25, y: .16, s: 1.03, rz: -.06 },
    { x: .7, y: -.16, s: .88, rz: -.24 },
  ];
  const groupe = new Group();
  const mats = [];
  doigts.forEach((d) => {
    const m = materiauVernis(env, 'nude');
    mats.push(m);
    const o = new Mesh(geo, m);
    o.position.set(d.x, d.y, 0); o.scale.setScalar(1.22 * d.s); o.rotation.set(-.3, 0, d.rz);
    const ombre = new Mesh(new PlaneGeometry(1, 1.8), new MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false, toneMapped: false }));
    ombre.position.set(d.x + .1, d.y - .16, -1.55); ombre.scale.setScalar(.6 * d.s); ombre.rotation.z = d.rz;
    groupe.add(o, ombre);
  });
  scene.add(groupe);

  const resultats = new Map();
  for (const [i, cle] of cles.entries()) {
    const f = finition(cle);
    fond.material.map = textureFond(FONDS[cle] || FONDS.nude);
    fond.material.needsUpdate = true;
    mats.forEach((m) => {
      const u = m.userData.u;
      u.uA.value = u.uB.value = texture(cle);
      u.uMetalA.value = u.uMetalB.value = f.matiere.metal;
      u.uRugoA.value = u.uRugoB.value = f.matiere.rugo;
      m.iridescence = f.matiere.iris;
    });
    groupe.rotation.set(.05 * Math.sin(i * 2.1), .25 * Math.sin(i * 1.7), .12 * Math.cos(i * 1.3));
    renderer.render(scene, camera);
    const blob = await new Promise((ok) => toile.toBlob(ok, 'image/webp', .9));
    if (blob) resultats.set(cle, URL.createObjectURL(blob));
    await new Promise((ok) => setTimeout(ok, 16)); // rend la main au navigateur
  }
  renderer.dispose();
  renderer.forceContextLoss?.();
  return resultats;
}
