/* Cylindre de serrure en 3D — la pièce maîtresse de la Hero.

   Un cylindre à goupilles « de démonstration » : corps et rotor en verre
   teinté, faces avant en laiton, goupilles, ressorts et clé en métal. Le
   défilement pilote une seule valeur, `progress`, de 0 à 1 :

     0.00 → 0.50  la clé entre ; chaque goupille suit réellement le profil
                  des dents (le calcul est fait à chaque image, pas joué) ;
     0.50 → 0.56  les cinq goupilles sont à la ligne de coupe : déclic ;
     0.56 → 0.82  la clé tourne d'un quart de tour, le rotor l'accompagne,
                  le panneton tourne et le pêne se rétracte ;
     0.82 → 1.00  la caméra plonge vers l'entrée de clé, pendant que la
                  page s'ouvre (côté CSS).

   Source lisible ici ; le fichier servi est assets/js/cylindre.min.js,
   produit par `node serrurier/build-3d.js`. */

import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LineSegments, Line,
  Shape, Path, ExtrudeGeometry, CylinderGeometry, ConeGeometry, TubeGeometry,
  EdgesGeometry, BufferGeometry, BoxGeometry, Curve, Vector3, Color,
  MeshStandardMaterial, MeshPhysicalMaterial, LineBasicMaterial,
  DirectionalLight, AmbientLight, PMREMGenerator, ACESFilmicToneMapping,
  SRGBColorSpace, DoubleSide, MathUtils,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const OR = 0xE5C690;
const R = 1;            // rayon du rotor
const L = 5.2;          // longueur du cylindre
const PINS_X = [0.9, 1.8, 2.7, 3.6, 4.5];
const KEY_PIN = [0.95, 0.70, 1.15, 0.80, 1.05]; // longueurs des goupilles de clé
const DRIVER = 0.9;     // longueur des contre-goupilles
const Y_REST = -0.35;   // pointe d'une goupille sans clé
const Y_CHANNEL_TOP = 3.55;
const PIN_R = 0.15;
const BLADE_TOP = 0.35;
const BLADE_BOTTOM = -0.62;
const SHOULDER = -0.22; // l'épaulement bute contre la face du rotor
const BLADE_LEN = 5.3;
const S_OUT = -5.9;     // position de l'épaulement, clé sortie

const clamp01 = v => Math.min(1, Math.max(0, v));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = t => { const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

/* Profil supérieur de la lame : une liste de points (u, y), u mesuré depuis
   l'épaulement. Il sert deux fois : pour dessiner la clé, et pour calculer
   la hauteur de chaque goupille pendant l'insertion. */
function bladeProfile() {
  const pts = [[0, BLADE_TOP], [0.32, BLADE_TOP]];
  PINS_X.map(x => x - SHOULDER).forEach((x, i, all) => {
    const yb = R - KEY_PIN[i];
    pts.push([x - 0.07, yb], [x + 0.07, yb]);
    if (i < all.length - 1) pts.push([(x + all[i + 1]) / 2, BLADE_TOP]);
  });
  pts.push([BLADE_LEN - 0.26, 0.12], [BLADE_LEN, -0.3]);
  return pts;
}
const PROFILE = bladeProfile();
function profileAt(u) {
  if (u < 0 || u > BLADE_LEN) return -Infinity;
  for (let i = 1; i < PROFILE.length; i++) {
    const [u1, y1] = PROFILE[i];
    if (u <= u1) {
      const [u0, y0] = PROFILE[i - 1];
      return y0 + (y1 - y0) * ((u - u0) / Math.max(1e-6, u1 - u0));
    }
  }
  return -Infinity;
}

class Helix extends Curve {
  constructor(turns, radius) { super(); this.turns = turns; this.radius = radius; }
  getPoint(t, target = new Vector3()) {
    const a = t * Math.PI * 2 * this.turns;
    return target.set(Math.cos(a) * this.radius, t, Math.sin(a) * this.radius);
  }
}

function roundedRect(shape, x, y, w, h, r) {
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/* Profil européen vu de face (plan u = z, v = y) : le rond du rotor et la
   tour des goupilles, coiffée d'un demi-cercle. */
function euroProfile(withPlugHole) {
  const s = new Shape();
  const rr = 1.42, tw = 0.84, th = 3.35;
  const a = Math.asin(tw / rr);
  s.absarc(0, 0, rr, Math.PI / 2 + a, Math.PI * 2 + Math.PI / 2 - a, false);
  s.lineTo(tw, th);
  s.absarc(0, th, tw, 0, Math.PI, false);
  s.lineTo(-tw, rr * Math.cos(a));
  if (withPlugHole) {
    const h = new Path();
    h.absarc(0, 0, R + 0.02, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  return s;
}

function keywayPath() {
  // fente verticale du canon, légèrement profilée
  const p = new Path();
  p.moveTo(-0.1, -0.78);
  p.lineTo(0.1, -0.78);
  p.lineTo(0.1, -0.2);
  p.lineTo(0.04, -0.08);
  p.lineTo(0.1, 0.05);
  p.lineTo(0.1, 0.42);
  p.lineTo(-0.1, 0.42);
  p.lineTo(-0.1, -0.1);
  p.lineTo(-0.04, -0.22);
  p.lineTo(-0.1, -0.34);
  p.lineTo(-0.1, -0.78);
  return p;
}

export function createCylindre(canvas, opts = {}) {
  const onAlign = opts.onAlign || (() => {});
  const lowPower = !!opts.lowPower;

  const renderer = new WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new PerspectiveCamera(30, 1, 0.1, 100);
  const LOOK = new Vector3(1.6, 0.9, 0);
  // de la cible vers la caméra. Vue depuis -z : l'entrée de clé regarde la
  // droite de l'écran, la clé arrive par la droite et ne croise pas le titre.
  const VIEW_DIR = new Vector3(-7.8, 2.6, -11.5);
  const CAM_BASE = new Vector3();
  const DIVE_LOOK = new Vector3(0.4, 0.3, 0);
  const DIVE_CAM = new Vector3(-2.6, 1.4, -4.6);

  scene.add(new AmbientLight(0xffffff, 0.25));
  const key = new DirectionalLight(0xfff1d6, 2.2); key.position.set(-4, 8, 6); scene.add(key);
  const rim = new DirectionalLight(OR, 2.4); rim.position.set(8, 2, -6); scene.add(rim);
  const fill = new DirectionalLight(0x9fd3c4, 0.6); fill.position.set(2, -5, 8); scene.add(fill);

  /* ---------- matériaux ---------- */
  const brass = new MeshStandardMaterial({ color: 0xD8B370, metalness: 1, roughness: 0.28 });
  const brassDark = new MeshStandardMaterial({ color: 0xB08A4C, metalness: 1, roughness: 0.38 });
  const champagne = new MeshStandardMaterial({ color: 0xE9E1CF, metalness: 1, roughness: 0.22 });
  const steel = new MeshStandardMaterial({ color: 0xBFC4C0, metalness: 1, roughness: 0.3 });
  const glass = new MeshPhysicalMaterial({
    color: 0x4f8f80, metalness: 0, roughness: 0.15, transparent: true, opacity: 0.2,
    side: DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.1,
  });
  const glassPlug = glass.clone(); glassPlug.color = new Color(0x8fb7a2); glassPlug.opacity = 0.16;
  const edgeMat = new LineBasicMaterial({ color: OR, transparent: true, opacity: 0.5 });
  const shearMat = new LineBasicMaterial({ color: OR, transparent: true, opacity: 0 });

  const root = new Group();      // tout l'objet
  const body = new Group();      // ce qui ne tourne pas
  const plug = new Group();      // rotor : tourne avec la clé
  root.add(body, plug);
  scene.add(root);

  /* ---------- stator (corps) ---------- */
  const prof = euroProfile(true);
  const housingGeo = new ExtrudeGeometry(prof, { depth: L, bevelEnabled: false, curveSegments: 48 });
  housingGeo.rotateY(Math.PI / 2); // l'extrusion suit z ; on la couche le long de x
  const housing = new Mesh(housingGeo, glass);
  housing.renderOrder = 2;
  body.add(housing);
  body.add(new LineSegments(new EdgesGeometry(housingGeo, 25), edgeMat));

  // face avant du stator, laiton
  const faceGeo = new ExtrudeGeometry(euroProfile(true), {
    depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2, curveSegments: 48,
  });
  faceGeo.rotateY(Math.PI / 2);
  faceGeo.translate(-0.14, 0, 0);
  body.add(new Mesh(faceGeo, brassDark));

  // canaux des goupilles : tubes de verre
  const chanGeo = new CylinderGeometry(PIN_R + 0.03, PIN_R + 0.03, Y_CHANNEL_TOP - R, 24, 1, true);
  PINS_X.forEach(x => {
    const c = new Mesh(chanGeo, glass);
    c.position.set(x, (Y_CHANNEL_TOP + R) / 2, 0);
    body.add(c);
  });

  // ligne de coupe : là où rotor et stator se séparent
  const shearGeo = new BufferGeometry().setFromPoints([new Vector3(-0.1, R, 0), new Vector3(L + 0.1, R, 0)]);
  const shear = new Line(shearGeo, shearMat);
  body.add(shear);

  /* ---------- rotor ---------- */
  const plugGeo = new CylinderGeometry(R, R, L, 64, 1, true);
  plugGeo.rotateZ(Math.PI / 2);
  plugGeo.translate(L / 2, 0, 0);
  const plugMesh = new Mesh(plugGeo, glassPlug);
  plugMesh.renderOrder = 1;
  plug.add(plugMesh);

  const plugFaceShape = new Shape();
  plugFaceShape.absarc(0, 0, R - 0.01, 0, Math.PI * 2, false);
  plugFaceShape.holes.push(keywayPath());
  const plugFaceGeo = new ExtrudeGeometry(plugFaceShape, {
    depth: 0.16, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: 48,
  });
  plugFaceGeo.rotateY(Math.PI / 2);
  plugFaceGeo.translate(-0.2, 0, 0);
  plug.add(new Mesh(plugFaceGeo, brass));

  // panneton (came) à l'arrière
  const camShape = new Shape();
  camShape.absarc(0, 0, 0.62, Math.PI * 0.15, Math.PI * 0.85, true);
  camShape.lineTo(-0.28, -1.55);
  camShape.quadraticCurveTo(0, -1.8, 0.28, -1.55);
  camShape.closePath();
  const camGeo = new ExtrudeGeometry(camShape, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });
  camGeo.rotateY(Math.PI / 2);
  camGeo.translate(L + 0.05, 0, 0);
  plug.add(new Mesh(camGeo, brass));

  // pêne : il recule quand le panneton tourne
  const bolt = new Mesh(new BoxGeometry(0.5, 0.5, 2.2), champagne);
  bolt.position.set(L + 0.62, -1.7, -1.1); // côté caméra
  body.add(bolt);
  const boltEdges = new LineSegments(new EdgesGeometry(bolt.geometry), edgeMat);
  bolt.add(boltEdges);

  /* ---------- goupilles et ressorts ---------- */
  const tipH = 0.16;
  const pins = PINS_X.map((x, i) => {
    const kl = KEY_PIN[i];
    const kp = new Group();
    const shaft = new Mesh(new CylinderGeometry(PIN_R, PIN_R, kl - tipH, 28), brass);
    shaft.position.y = tipH + (kl - tipH) / 2;
    const tip = new Mesh(new ConeGeometry(PIN_R, tipH, 28), brass);
    tip.rotation.z = Math.PI; tip.position.y = tipH / 2;
    kp.add(shaft, tip);
    kp.position.x = x;
    plug.add(kp); // les goupilles de clé tournent avec le rotor

    const drv = new Mesh(new CylinderGeometry(PIN_R, PIN_R, DRIVER, 28), champagne);
    drv.position.x = x;
    body.add(drv);

    const spring = new Mesh(new TubeGeometry(new Helix(9, PIN_R * 0.82), 220, 0.022, 6, false), steel);
    spring.position.x = x;
    body.add(spring);
    return { x, kl, kp, drv, spring, bottom: Y_REST };
  });

  /* ---------- clé ---------- */
  const keyGroup = new Group();
  const blade = new Shape();
  blade.moveTo(-0.55, BLADE_BOTTOM - 0.08);
  blade.lineTo(0, BLADE_BOTTOM);
  blade.lineTo(BLADE_LEN - 0.12, BLADE_BOTTOM);
  PROFILE.slice().reverse().forEach(([u, y]) => blade.lineTo(u, y));
  blade.lineTo(0, 0.72);
  blade.lineTo(-0.55, 0.78);
  blade.closePath();
  const bladeGeo = new ExtrudeGeometry(blade, { depth: 0.15, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
  bladeGeo.translate(0, 0, -0.075);
  keyGroup.add(new Mesh(bladeGeo, brass));

  // tête de clé : un anneau sculpté, percé, qui rappelle le chapiteau
  const bow = new Shape();
  roundedRect(bow, -2.75, -1.05, 2.25, 2.0, 0.85);
  const bowHole = new Path();
  bowHole.absarc(-1.82, -0.05, 0.42, 0, Math.PI * 2, true);
  bow.holes.push(bowHole);
  const bowGeo = new ExtrudeGeometry(bow, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 3, curveSegments: 32 });
  bowGeo.translate(0, 0, -0.12);
  keyGroup.add(new Mesh(bowGeo, brass));
  const collar = new Mesh(new BoxGeometry(0.12, 1.8, 0.34), brassDark);
  collar.position.set(-0.58, -0.05, 0);
  keyGroup.add(collar);
  plug.add(keyGroup);

  /* ---------- état ---------- */
  let progress = 0, intro = 0, aligned = -1;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let width = 1, height = 1, needsRender = true;

  function layoutPins(s) {
    let count = 0;
    pins.forEach(p => {
      const top = profileAt(p.x - s);
      p.bottom = Math.max(Y_REST, top);
      p.kp.position.y = p.bottom;
      const dBottom = p.bottom + p.kl;
      p.drv.position.y = dBottom + DRIVER / 2;
      const sTop = dBottom + DRIVER;
      p.spring.position.y = sTop;
      p.spring.scale.y = Math.max(0.05, Y_CHANNEL_TOP - sTop);
      if (Math.abs(dBottom - R) < 0.012) count++;
    });
    return count;
  }

  function apply() {
    const pIns = smooth(seg(progress, 0.0, 0.5));
    const s = MathUtils.lerp(S_OUT, SHOULDER, pIns);
    keyGroup.position.x = s;
    const count = layoutPins(s);
    if (count !== aligned) { aligned = count; onAlign(count); }

    const click = seg(progress, 0.5, 0.56);
    shearMat.opacity = count === 5 ? 0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, click * 1.4 + 0.3)) : 0.12 * count / 5;
    edgeMat.opacity = 0.42 + 0.25 * click;

    const turn = easeOutBack(seg(progress, 0.56, 0.82));
    plug.rotation.x = -Math.PI / 2 * turn;
    bolt.position.z = -1.1 + 0.95 * clamp01(turn);

    // composition : l'objet glisse pour rester centré pendant l'insertion
    const dive = easeInOut(seg(progress, 0.82, 1));
    const introE = 1 - Math.pow(1 - intro, 3);
    root.position.x = MathUtils.lerp(0.5, -0.5, pIns);
    root.position.y = MathUtils.lerp(-2.4, 0, introE);
    root.rotation.y = MathUtils.lerp(-0.9, 0, introE) + pointer.x * 0.12;
    root.rotation.x = pointer.y * 0.06;
    root.rotation.z = MathUtils.lerp(0.18, 0, introE);

    // plongée : la caméra avance vers l'objet, sur son propre axe
    const target = new Vector3().lerpVectors(LOOK, DIVE_LOOK, dive);
    camera.position.lerpVectors(CAM_BASE, DIVE_CAM, dive);
    camera.lookAt(target);
    canvas.style.opacity = String(introE * (1 - smooth(seg(progress, 0.9, 1))));
    needsRender = true;
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    width = Math.max(1, r.width); height = Math.max(1, r.height);
    const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    const aspect = width / height;
    camera.aspect = aspect;
    camera.fov = 30;
    // en portrait, on recule pour que le cylindre tienne dans la largeur
    const k = aspect >= 1.2 ? 1.55 : 1.55 * Math.max(1, 0.92 / aspect);
    CAM_BASE.copy(LOOK).addScaledVector(VIEW_DIR, k);
    // paysage : l'objet glisse à droite, le texte garde la gauche ;
    // portrait : il remonte au-dessus du titre
    if (aspect >= 1.2) camera.setViewOffset(width, height, -width * 0.22, height * 0.03, width, height);
    else camera.setViewOffset(width, height, width * 0.04, height * 0.25, width, height);
    camera.updateProjectionMatrix();
    apply();
  }

  let raf = 0, running = false;
  function frame() {
    raf = 0;
    if (!running) return;
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    if (Math.abs(pointer.tx - pointer.x) > 0.0005 || Math.abs(pointer.ty - pointer.y) > 0.0005) apply();
    if (needsRender) { renderer.render(scene, camera); needsRender = false; }
    raf = requestAnimationFrame(frame);
  }

  resize();
  apply();


  return {
    setProgress(p) { progress = clamp01(p); apply(); },
    setIntro(t) { intro = clamp01(t); apply(); },
    setPointer(x, y) { pointer.tx = x; pointer.ty = y; },
    resize,
    start() { if (!running) { running = true; if (!raf) raf = requestAnimationFrame(frame); } },
    stop() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; },
    get aligned() { return aligned; },
  };
}
