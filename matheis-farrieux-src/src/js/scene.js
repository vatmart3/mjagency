/* =========================================================
   La scène : un seul canvas, deux vues.

   1. Les photos. Chacune est un plan dans le même espace 3D. Pour
      chacune, cinq images : la nette (≈ 1080 px) et quatre niveaux
      de flou préparés à l'avance (disque, lumière linéaire, hautes
      lumières renforcées). Le shader les mélange selon l'écart à la
      mise au point : pas de flou plein écran en post-traitement.

   2. La bague de mise au point, dessinée par-dessus : un anneau
      d'objectif noir, caoutchouc cannelé et bague métal gravée des
      distances, à côté d'un fût fixe qui porte le repère jaune.

   La page pilote la scène par `scene.etat` (voir portfolio.js).
   ========================================================= */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, PlaneGeometry, CylinderGeometry, Group,
  ShaderMaterial, Texture, CanvasTexture, DataTexture, SRGBColorSpace, LinearFilter,
  LinearMipmapLinearFilter, Color, Vector3,
} from 'three';
import { emplacementsHero } from './composition.js';
import { chemin } from './donnees.js';

const FOV = 40;
const TAN = Math.tan((FOV / 2) * Math.PI / 180);
const D0 = 10;          // distance de la photo nette
const D_APRES = 6;      // profondeur entre deux photos à venir
const D_AVANT = 12.5;   // les photos passées foncent vers la caméra
const MARGE = 0.1;      // marge floue autour des niveaux (cf. photos.mjs)
const CRAN = 0.035;     // plage où la photo reste parfaitement nette

const vh = (z) => 2 * z * TAN;   // hauteur visible à la profondeur z
const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const doux = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ---------- Shaders des photos ---------- */
const VERT_PHOTO = /* glsl */`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAG_PHOTO = /* glsl */`
uniform sampler2D t0;
uniform sampler2D t1;
uniform sampler2D t2;
uniform sampler2D t3;
uniform sampler2D t4;
uniform float uFlou;
uniform float uOpacite;
uniform float uNet;
uniform vec2 uInt;
varying vec2 vUv;

vec4 prem(vec4 c) { return vec4(c.rgb * c.a, c.a); }
vec3 versSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

void main() {
  // Coordonnées dans la photo elle-même (sans la marge floue)
  vec2 q = (vUv - 0.5) / uInt + 0.5;
  vec2 aa = max(fwidth(q), vec2(1e-5));
  vec2 dedans = smoothstep(vec2(0.0), aa, q) * smoothstep(vec2(0.0), aa, 1.0 - q);
  vec4 c1 = prem(texture2D(t1, vUv));
  vec4 c0 = uNet > 0.5 ? vec4(texture2D(t0, clamp(q, 0.0, 1.0)).rgb * dedans.x * dedans.y, dedans.x * dedans.y) : c1;

  float f = clamp(uFlou, 0.0, 4.0);
  vec4 c = mix(c0, c1, clamp(f, 0.0, 1.0));
  c = mix(c, prem(texture2D(t2, vUv)), clamp(f - 1.0, 0.0, 1.0));
  c = mix(c, prem(texture2D(t3, vUv)), clamp(f - 2.0, 0.0, 1.0));
  c = mix(c, prem(texture2D(t4, vUv)), clamp(f - 3.0, 0.0, 1.0));

  float a = c.a * uOpacite;
  vec3 rgb = c.a > 0.0001 ? c.rgb / c.a : vec3(0.0);
  gl_FragColor = vec4(versSrgb(rgb) * a, a);
}`;

/* ---------- Shaders de la bague ---------- */
const VERT_BAGUE = /* glsl */`
varying vec3 vN;
varying vec3 vT;
varying vec3 vP;
varying vec2 vUv;
varying vec3 vLoc;
varying vec3 vLocN;
void main() {
  vUv = uv; vLoc = position; vLocN = normal;
  vec3 t = vec3(normal.z, 0.0, -normal.x) + vec3(1e-4, 0.0, 0.0);
  vN = normalize(normalMatrix * normal);
  vT = normalize(normalMatrix * t);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vP = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

const FRAG_BAGUE = /* glsl */`
uniform float uType;       // 0 fût fixe, 1 bague métal gravée, 2 caoutchouc cannelé
uniform float uLong;
uniform float uCirc;       // circonférence en px
uniform sampler2D uGrav;
uniform vec4 uGravMap;     // uMin, uMax, inverser, paysage
uniform vec3 uJaune;
uniform float uCannelures;
varying vec3 vN;
varying vec3 vT;
varying vec3 vP;
varying vec2 vUv;
varying vec3 vLoc;
varying vec3 vLocN;

vec3 versSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}

void main() {
  bool cap = abs(vLocN.y) > 0.5;
  vec3 N = normalize(vN);
  float tour = vUv.x;
  float axe = vLoc.y / uLong + 0.5;

  float creux = 1.0;
  if (!cap && uType > 1.5) {
    float a = fract(tour * uCannelures);
    float s = sin(a * 6.2831853);
    N = normalize(N + normalize(vT) * s * 0.7);
    creux = 0.55 + 0.45 * smoothstep(-0.2, 0.9, cos(a * 6.2831853));
  }
  vec3 V = normalize(-vP);
  vec3 L1 = normalize(vec3(-0.45, 0.75, 0.6));
  vec3 L2 = normalize(vec3(0.7, -0.35, 0.6));
  float d = max(dot(N, L1), 0.0) + 0.4 * max(dot(N, L2), 0.0);
  float bord = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float sp = pow(max(dot(N, normalize(L1 + V)), 0.0), uType > 1.5 ? 16.0 : 48.0);

  vec3 col;
  if (uType > 1.5) col = vec3(0.012) * (0.4 + 1.6 * d) * creux + vec3(0.05) * sp + vec3(0.02) * bord;
  else col = vec3(0.02) * (0.45 + 1.3 * d) + vec3(0.22) * sp + vec3(0.03) * bord;
  if (cap) col = vec3(0.008) + vec3(0.02) * d;

  if (!cap && uType > 0.5 && uType < 1.5) {
    float uu = (tour - uGravMap.x) / (uGravMap.y - uGravMap.x);
    if (uu >= 0.0 && uu <= 1.0) {
      float ua = uGravMap.z > 0.5 ? 1.0 - uu : uu;
      vec2 tc = uGravMap.w > 0.5 ? vec2(axe, ua) : vec2(ua, axe);
      float g = texture2D(uGrav, tc).a;
      col = mix(col, vec3(0.86) * (0.55 + 0.6 * d), g);
    }
  }
  if (!cap && uType < 0.5) {
    float da = min(tour, 1.0 - tour) * uCirc;
    float trait = 1.0 - smoothstep(1.4, 2.6, da);
    float lg = smoothstep(0.22, 0.3, axe);
    col = mix(col, uJaune * (0.7 + 0.4 * d), trait * lg);
  }
  gl_FragColor = vec4(versSrgb(col), 1.0);
}`;

/* ---------- Chargement des images ---------- */
async function chargerBitmap(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  const blob = await r.blob();
  if ('createImageBitmap' in window) {
    try {
      const bmp = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
      return { image: bmp, retourne: true };
    } catch (e) { /* repli ci-dessous */ }
  }
  const img = new Image();
  img.decoding = 'async';
  img.src = URL.createObjectURL(blob);
  await img.decode();
  return { image: img, retourne: false };
}

function texture({ image, retourne }, mip) {
  const t = new Texture(image);
  t.flipY = !retourne;
  t.colorSpace = SRGBColorSpace;
  t.generateMipmaps = !!mip;
  t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter;
  t.magFilter = LinearFilter;
  t.anisotropy = mip ? 4 : 1;
  t.needsUpdate = true;
  return t;
}

/* =========================================================
   Création
   ========================================================= */
export async function creerScene({ canvas, photos, base, graduations }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(new Color('#767676'), 1);
  renderer.autoClear = false;

  const vide = new DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1);
  vide.needsUpdate = true;

  /* ----- Les photos ----- */
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 200);
  const plan = new PlaneGeometry(1, 1);

  const items = photos.map((p, i) => {
    const aspect = p.l / p.h;
    const materiau = new ShaderMaterial({
      vertexShader: VERT_PHOTO, fragmentShader: FRAG_PHOTO,
      uniforms: {
        t0: { value: vide }, t1: { value: vide }, t2: { value: vide }, t3: { value: vide }, t4: { value: vide },
        uFlou: { value: 4 }, uOpacite: { value: 0 }, uNet: { value: 0 },
        uInt: { value: [aspect / (aspect + 2 * MARGE), 1 / (1 + 2 * MARGE)] },
      },
      transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true,
    });
    const mesh = new Mesh(plan, materiau);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const angle = i * 2.39996 + 0.9;
    return {
      p, i, mesh, materiau, aspect,
      niveaux: [null, null, null, null, null], // 0 net, 1..4 flous
      apparition: 0, dir: [Math.cos(angle), Math.sin(angle)],
      cote: Math.cos(angle) >= 0 ? 1 : -1,
      hpx: 0, z: D0, cx: 0, cy: 0, flou: 4, opacite: 0, demande: false,
    };
  });

  /* ----- La bague ----- */
  const sceneBague = new Scene();
  const camBague = new PerspectiveCamera(30, 1, 1, 20000);
  const pivot = new Group();
  const tournant = new Group();
  sceneBague.add(pivot);
  pivot.add(tournant);
  const jaune = new Color('#F2C230');
  const matBague = (type) => new ShaderMaterial({
    vertexShader: VERT_BAGUE, fragmentShader: FRAG_BAGUE,
    uniforms: {
      uType: { value: type }, uLong: { value: 1 }, uCirc: { value: 1 },
      uGrav: { value: vide }, uGravMap: { value: [0, 1, 0, 1] },
      uJaune: { value: [jaune.r, jaune.g, jaune.b] }, uCannelures: { value: 160 },
    },
  });
  const fut = new Mesh(new CylinderGeometry(1, 1, 1, 160, 1), matBague(0));
  const metal = new Mesh(new CylinderGeometry(1, 1, 1, 256, 1), matBague(1));
  const caout = new Mesh(new CylinderGeometry(1, 1, 1, 360, 1), matBague(2));
  pivot.add(fut);
  tournant.add(metal, caout);
  let gravure = null;

  /* ----- État piloté par la page ----- */
  const etat = {
    f: -1,                 // mise au point : -1 = ∞ (Hero), i = photo i nette
    decalageScene: 0,      // px : la scène remonte avec la page en fin de portfolio
    decalageBague: 0,      // px : la bague suit la scène épinglée
    souris: { x: 0, y: 0 },
    actif: true,
  };
  const dispo = {
    W: 1, H: 1, portrait: false, libre: { x: 0, y: 0, w: 1, h: 1 },
    bague: { visible: 280 }, pas: 64,
  };

  let hero = emplacementsHero(photos, false);
  const camPos = new Vector3();
  let axeX = 0, axeY = 0;

  /* ----- Dimensions ----- */
  function redimensionner(d) {
    Object.assign(dispo, d);
    const { W, H } = dispo;
    const ratio = Math.min(window.devicePixelRatio || 1, dispo.portrait ? 2 : 1.75);
    renderer.setPixelRatio(ratio);
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    hero = emplacementsHero(photos, dispo.portrait);

    // Taille de chaque photo quand elle est nette : elle tient dans
    // l'espace laissé libre par la bague et les commandes.
    const { libre } = dispo;
    for (const it of items) {
      it.hpx = Math.min(libre.h * 0.94, (libre.w * 0.9) / it.aspect);
    }
    construireBague();
  }

  function construireBague() {
    const { W, H, portrait } = dispo;
    camBague.aspect = W / H;
    const Zc = H / 2 / Math.tan(15 * Math.PI / 180);
    let R, Lf, Lm, Lc;
    if (!portrait) {
      R = 0.86 * H;
      Lf = 30; Lm = 104; Lc = 300;
      pivot.rotation.set(0, 0, -Math.PI / 2);
    } else {
      R = Math.max(0.72 * W, 250);
      Lf = 24; Lm = 74; Lc = 220;
      pivot.rotation.set(0, 0, Math.PI);
    }
    const pas = dispo.pas / R;              // angle par photo
    const Rf = R * 0.955, Rm = R * 0.985;
    fut.scale.set(Rf, Lf, Rf);
    metal.scale.set(Rm, Lm, Rm);
    caout.scale.set(R, Lc, R);
    // Le long de l'axe (y local), du fût vers le caoutchouc
    fut.position.set(0, Lf / 2, -0);
    metal.position.set(0, Lf + Lm / 2, 0);
    caout.position.set(0, Lf + Lm + Lc / 2, 0);
    fut.material.uniforms.uLong.value = 1;
    metal.material.uniforms.uLong.value = 1;
    caout.material.uniforms.uLong.value = 1;
    fut.material.uniforms.uCirc.value = 2 * Math.PI * Rf;
    caout.material.uniforms.uCannelures.value = Math.round((2 * Math.PI * R) / (portrait ? 9 : 12));

    // Placement : le front de l'anneau dans le plan z = 0, où 1 unité = 1 px.
    if (!portrait) {
      const x0 = W - dispo.bague.visible;       // début visible, en px depuis la gauche
      pivot.position.set(x0 - W / 2, 0, -R);
      camBague.position.set(x0 - W / 2 - 30, 0, Zc);
    } else {
      const y0 = H - dispo.bague.visible;       // haut de la bande
      pivot.position.set(0, H / 2 - y0, -R);
      camBague.position.set(0, H / 2 - y0 + 30, Zc);
    }
    // Objectif décentré : la caméra se place au bord de l'anneau (on
    // voit à peine sa tranche) et la projection est décalée d'autant.
    camBague.setViewOffset(W, H, -camBague.position.x, camBague.position.y, W, H);
    camBague.updateProjectionMatrix();

    dessinerGravure(R, pas, Lm, portrait);
    dispo.R = R;
    dispo.angleParPhoto = pas;
  }

  /* Gravure des distances sur la bague métal : un canvas posé sur
     l'arc utile. Grands traits et chiffres aux distances, petit trait
     à chaque photo (le cran). */
  const SENS = { paysage: 1, portrait: -1 };
  function dessinerGravure(R, pas, Lm, portrait) {
    const sens = portrait ? SENS.portrait : SENS.paysage;
    const fMin = -2.2, fMax = photos.length + 1.2;
    const span = (fMax - fMin) * pas;
    const theta0 = Math.PI - ((fMin + fMax) / 2) * pas * sens;
    const th = (f) => theta0 + f * pas * sens;
    const uA = th(fMin) / (2 * Math.PI), uB = th(fMax) / (2 * Math.PI);
    const uMin = Math.min(uA, uB), uMax = Math.max(uA, uB);
    const inverser = portrait ? 1 : 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const longTour = Math.round(R * span * dpr);
    const longAxe = Math.round(Lm * dpr);
    const c = document.createElement('canvas');
    c.width = portrait ? longTour : longAxe;
    c.height = portrait ? longAxe : longTour;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';

    // f → position le long du tour, dans le canvas
    const surTour = (f) => {
      const u = th(f) / (2 * Math.PI);
      let uu = (u - uMin) / (uMax - uMin);
      if (inverser) uu = 1 - uu;
      return uu * longTour;
    };
    const trait = (f, l, ep) => {
      const t = surTour(f);
      if (portrait) ctx.fillRect(t - ep / 2, 0, ep, l);
      else ctx.fillRect(0, t - ep / 2, l, ep);
    };
    for (let i = 0; i < photos.length; i++) trait(i, (portrait ? 10 : 14) * dpr, 2 * dpr);
    const taille = (portrait ? 21 : 25) * dpr;
    ctx.font = `600 ${taille}px Archivo, Arial, sans-serif`;
    try { ctx.fontStretch = 'condensed'; } catch (e) { /* ancien navigateur */ }
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    for (const g of graduations) {
      trait(g.f, (portrait ? 18 : 24) * dpr, 2.5 * dpr);
      const t = surTour(g.f);
      if (portrait) ctx.fillText(g.texte, t, longAxe * 0.62);
      else ctx.fillText(g.texte, longAxe * 0.6, t);
    }
    if (gravure) gravure.dispose();
    gravure = new CanvasTexture(c);
    gravure.flipY = false;
    gravure.minFilter = LinearMipmapLinearFilter;
    gravure.anisotropy = 4;
    metal.material.uniforms.uGrav.value = gravure;
    metal.material.uniforms.uGravMap.value = [uMin, uMax, inverser, portrait ? 0 : 1];
    dispo.theta = th;
  }

  /* ----- Chargement progressif ----- */
  const url = (p, n) => chemin(`photos/${p.id}-${n === 0 ? '1080' : 'f' + n}.webp`);
  let enCours = 0;
  const file = [];
  function demander(it, n) {
    if (it.niveaux[n] || it['att' + n]) return;
    it['att' + n] = true;
    file.push({ it, n });
  }
  function pomper() {
    // priorité : flous d'abord (du plus flou au moins flou), puis les
    // nettes autour de la mise au point
    file.sort((a, b) => prio(a) - prio(b));
    while (enCours < 4 && file.length) {
      const { it, n } = file.shift();
      enCours++;
      chargerBitmap(url(it.p, n))
        .then((bmp) => { pretes.push({ it, n, bmp }); })
        .catch(() => { it['att' + n] = false; })
        .finally(() => { enCours--; pomper(); });
    }
  }
  const prio = ({ it, n }) => (n === 0 ? 100 + Math.abs(it.i - etat.f) * 10 : (4 - n) * 20 + it.i * 0.1);
  const pretes = [];
  function installer() {
    // une seule nette envoyée à la carte graphique par image affichée
    let nettes = 0;
    for (let k = 0; k < pretes.length; k++) {
      const { it, n, bmp } = pretes[k];
      if (n === 0) { if (nettes) continue; nettes++; }
      pretes.splice(k--, 1);
      it.niveaux[n] = texture(bmp, n === 0);
      it['att' + n] = false;
      brancher(it);
    }
  }
  function brancher(it) {
    const u = it.materiau.uniforms;
    const meilleur = (n) => {
      for (let k = n; k <= 4; k++) if (it.niveaux[k]) return it.niveaux[k];
      for (let k = n; k >= 1; k--) if (it.niveaux[k]) return it.niveaux[k];
      return null;
    };
    for (let n = 1; n <= 4; n++) u['t' + n].value = meilleur(n) || vide;
    u.t0.value = it.niveaux[0] || vide;
    u.uNet.value = it.niveaux[0] ? 1 : 0;
  }
  function liberer(it) {
    if (!it.niveaux[0]) return;
    it.niveaux[0].dispose();
    if (it.niveaux[0].image && it.niveaux[0].image.close) it.niveaux[0].image.close();
    it.niveaux[0] = null;
    brancher(it);
  }

  for (let n = 4; n >= 1; n--) for (const it of items) demander(it, n);
  pomper();

  /* ----- Disposition des photos ----- */
  function disposer(dt) {
    const { W, H, libre } = dispo;
    const f = etat.f;
    const h = Math.min(1, Math.max(0, -f));     // 1 = Hero
    const e = doux(1 - h);                       // 0 → 1 vers le portfolio

    // L'axe optique : centre de l'écran dans la Hero, centre de
    // l'espace libre dans le portfolio.
    const cxL = libre.x + libre.w / 2, cyL = libre.y + libre.h / 2;
    axeX = mix(W / 2, cxL, e);
    axeY = mix(H / 2, cyL, e) - etat.decalageScene;
    camera.setViewOffset(W, H, W / 2 - axeX, H / 2 - axeY, W, H);
    camera.updateProjectionMatrix();

    // Parallaxe à la souris
    const amp = mix(0.45, 0.14, e);
    camPos.set(etat.souris.x * amp, -etat.souris.y * amp * 0.7, 0);
    camera.position.lerp(camPos, 1 - Math.exp(-dt * 4));

    const pxVersMonde = (z) => vh(z) / H;
    const nettes = [];

    for (const it of items) {
      const r = it.i - f;
      const hp = it.hpx;
      // --- portfolio, en coordonnées monde ---
      let z, wx, wy, op, fl;
      if (r >= 0) {
        // Les suivantes attendent derrière, décalées autour : l'écart
        // est donné « vu à D0 » puis rétrécit avec la perspective.
        z = D0 + r * D_APRES;
        const k = lisse(0, 1, r) * (1 + 0.45 * Math.min(Math.max(r - 1, 0), 4));
        wx = it.dir[0] * libre.w * 0.4 * k * pxVersMonde(D0);
        wy = -it.dir[1] * libre.h * 0.4 * k * pxVersMonde(D0);
        op = 1 - lisse(3.4, 5.8, r);
        fl = Math.max(0, r - CRAN) * 3.4;
      } else {
        // Les précédentes passent devant, sur les côtés, en grandes
        // masses floues translucides, sans jamais couvrir la nette.
        const t = -r;
        z = D0 - t * D_AVANT;
        const proj = z > 0.3 ? D0 / z : 30;
        const ecart = (0.5 * it.aspect * hp * (1 + proj) + 60) * lisse(0, 0.2, t);
        const zz = Math.max(z, 0.3);
        wx = it.cote * ecart * pxVersMonde(zz);
        wy = -it.dir[1] * hp * 0.25 * lisse(0, 0.5, t) * pxVersMonde(zz);
        op = mix(1, 0.45, lisse(0, 0.16, t)) * (1 - lisse(0.32, 0.7, t));
        fl = Math.max(0, t - CRAN) * 5;
      }
      let hm = hp * pxVersMonde(D0);

      // --- Hero : emplacement fixe à l'écran, mélangé selon h ---
      if (h > 0) {
        const em = hero[it.i];
        const k = pxVersMonde(em.z);
        const t = 1 - e;
        const hx = (W / 2 + em.x * W / 2 - axeX) * k;
        const hy = -(H / 2 - em.y * H / 2 - axeY - etat.decalageScene) * k;
        wx = mix(wx, hx, t);
        wy = mix(wy, hy, t);
        z = mix(z, em.z, t);
        hm = mix(hm, em.h * vh(em.z), t);
        op = mix(op, 0.96, t);
        fl = Math.max(fl, 4 * lisse(0.15, 0.85, h));
      }

      if (z < 0.35 || op < 0.004) { it.mesh.visible = false; continue; }
      it.mesh.visible = true;
      it.mesh.position.set(wx, wy, -z);
      it.mesh.scale.set(hm * (it.aspect + 2 * MARGE), hm * (1 + 2 * MARGE), 1);
      it.mesh.renderOrder = -Math.round(z * 100);

      it.apparition = Math.min(1, it.apparition + (it.niveaux[4] || it.niveaux[3] ? dt / 0.7 : 0));
      it.flou = Math.min(4, fl + (1 - it.apparition) * 2);
      it.opacite = op * lisse(0, 1, it.apparition);
      it.materiau.uniforms.uFlou.value = it.flou;
      it.materiau.uniforms.uOpacite.value = it.opacite;
      if (Math.abs(r) < 2.6 && h < 0.85) nettes.push(it);
    }

    // Les versions nettes : à l'approche seulement, et on libère les
    // plus lointaines pour ménager la mémoire du téléphone.
    for (const it of items) {
      const loin = Math.abs(it.i - f);
      if (nettes.includes(it)) demander(it, 0);
      else if (loin > 4.5) liberer(it);
    }
    if (file.length) pomper();
  }

  /* ----- Bague ----- */
  function disposerBague() {
    const { theta } = dispo;
    if (!theta) return;
    const fb = Math.min(photos.length + 0.6, Math.max(-1.6, etat.f));
    tournant.rotation.y = -theta(fb);
    // Elle entre avec la scène épinglée, un peu plus vite que la page,
    // pour être tout à fait hors champ pendant la Hero.
    sceneBague.position.y = -etat.decalageBague * 1.7;
    sceneBague.visible = etat.decalageBague < dispo.H * 0.98;
  }

  /* ----- Rendu ----- */
  let precedent = performance.now();
  let enMarche = true;
  let premiere = true;
  function boucle(t) {
    if (!enMarche) return;
    requestAnimationFrame(boucle);
    const dt = Math.min(0.05, (t - precedent) / 1000);
    precedent = t;
    if (!etat.actif) return;
    installer();
    disposer(dt);
    disposerBague();
    renderer.clear();
    renderer.render(scene, camera);
    if (etat.bagueVisible !== false) renderer.render(sceneBague, camBague);
    if (premiere && items.every((it) => it.niveaux[4])) {
      premiere = false;
      canvas.classList.add('prete');
    }
  }
  requestAnimationFrame(boucle);

  /* Rectangle écran de la photo i (partie photo, sans la marge) */
  const v = new Vector3();
  function rectPhoto(i) {
    const it = items[i];
    if (!it || !it.mesh.visible) return null;
    it.mesh.updateMatrixWorld();
    camera.updateMatrixWorld();
    const ax = it.aspect / (it.aspect + 2 * MARGE) / 2, ay = 1 / (1 + 2 * MARGE) / 2;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [px, py] of [[-ax, -ay], [ax, -ay], [ax, ay], [-ax, ay]]) {
      v.set(px, py, 0).applyMatrix4(it.mesh.matrixWorld).project(camera);
      const sx = (v.x + 1) / 2 * dispo.W, sy = (1 - v.y) / 2 * dispo.H;
      x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  return {
    etat, redimensionner, rectPhoto, dispo,
    detruire() { enMarche = false; renderer.dispose(); },
  };
}
