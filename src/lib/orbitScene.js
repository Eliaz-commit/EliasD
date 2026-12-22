// The 3D project orbit (Three.js): project pictures circling a dotted planet.
// It never stops turning by itself; a drag or flick only changes its speed for a moment.
// Loaded on demand by ProjectOrbit.jsx.
import {
  BufferGeometry, CanvasTexture, Color, EdgesGeometry, Float32BufferAttribute, Group, LineBasicMaterial, LineLoop,
  LineSegments, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Raycaster,
  Scene, SRGBColorSpace, TextureLoader, Vector2, Vector3, WebGLRenderer,
} from "three";

const TAU = Math.PI * 2;
const FOV = 35;
const PITCH = 0.2;       // how far the camera looks down on the orbit, in radians
const CARD_W = 4.6;      // same 16:10 shape as the screenshots
const CARD_H = CARD_W / 1.6;
const DEPTH = 2.7;       // orbit radius toward the camera
const PLANET = 2.3;
const AUTO_SPEED = -0.22; // radians per second
const MAX_SPEED = 5;
const DRAG_START = 6;    // px of movement before a press counts as a drag

function dotTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 32;
  const context = canvas.getContext("2d");
  context.fillStyle = "#fff";
  context.arc(16, 16, 14, 0, TAU);
  context.fill();
  return new CanvasTexture(canvas);
}

// Dots spread evenly over a sphere (Fibonacci lattice).
function planetGeometry(count) {
  const points = [];
  for (let i = 0; i < count; i++) {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    const turn = i * Math.PI * (3 - Math.sqrt(5));
    points.push(Math.cos(turn) * ring * PLANET, y * PLANET, Math.sin(turn) * ring * PLANET);
  }
  return new BufferGeometry().setAttribute("position", new Float32BufferAttribute(points, 3));
}

// `items`: [{ image, proxy }]. `proxy` is a hidden DOM picture placed over its card when needed,
// so the details dialog has a real element to grow out of (see morph.js).
export function createOrbit({ canvas, items, reduceMotion, onSelect, onLost }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  // Sharper than this costs a lot of drawing and is hard to notice in motion.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 100);
  const step = TAU / items.length;
  const disposables = [];
  const keep = (thing) => { disposables.push(thing); return thing; };

  /* ---------- Objects ---------- */

  const planetMaterial = keep(new PointsMaterial({ size: 0.065, map: keep(dotTexture()), transparent: true, opacity: 1, depthWrite: false }));
  const planet = new Points(keep(planetGeometry(1100)), planetMaterial);
  planet.rotation.z = 0.35;
  scene.add(planet);

  const pathMaterial = keep(new LineBasicMaterial({ transparent: true, opacity: 0.45, depthWrite: false }));
  const pathPoints = Array.from({ length: 160 }, (_, i) => new Vector3(Math.sin((i / 160) * TAU), 0, Math.cos((i / 160) * TAU)));
  const path = new LineLoop(keep(new BufferGeometry().setFromPoints(pathPoints)), pathMaterial);
  path.renderOrder = -1;
  scene.add(path);

  const loader = new TextureLoader();
  const plane = keep(new PlaneGeometry(CARD_W, CARD_H));
  const edges = keep(new EdgesGeometry(plane));
  const borders = [];
  const cards = items.map(({ image }, index) => {
    const card = new Group();
    const material = keep(new MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    const mesh = new Mesh(plane, material);
    mesh.userData.index = index;
    const border = keep(new LineBasicMaterial({ transparent: true, depthWrite: false }));
    borders.push(border);
    card.add(mesh, new LineSegments(edges, border));
    scene.add(card);

    const state = { card, mesh, material, border, loaded: 0 };
    loader.load(image, (texture) => {
      if (destroyed) { texture.dispose(); return; }
      texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      material.map = keep(texture);
      material.needsUpdate = true;
      state.loaded = 1;
      dirty = true;
    });
    return state;
  });

  /* ---------- State ---------- */

  let destroyed = false;
  let dirty = true;
  let angle = 0;         // rotation of the whole orbit
  let speed = 0;         // current speed; eases toward the cruising speed
  let target = null;     // angle to glide to while holding a project at the front
  let holding = false;   // a project is open or has keyboard focus
  let held = 0;          // which one
  let resumeAt = 0;      // time to start turning again after holding
  let visible = false;
  let intro = reduceMotion ? 1 : 0; // entrance: cards swing out from the planet
  let width = 1;
  let height = 1;
  let spread = 5.5;      // orbit radius sideways
  let press = null;
  const cruise = reduceMotion ? 0 : AUTO_SPEED;

  // Stop, and glide the short way round until this project is at the front.
  const hold = (index) => {
    const raw = -index * step;
    target = raw + Math.round((angle - raw) / TAU) * TAU;
    holding = true;
    held = index;
    speed = 0;
    if (reduceMotion) angle = target;
    dirty = true;
  };
  const resume = () => {
    if (!holding) return;
    holding = false;
    resumeAt = performance.now() + 600; // let the dialog finish shrinking back onto its card first
  };

  /* ---------- Layout and drawing ---------- */

  // The widest orbit whose cards stay fully on the canvas all the way round.
  const fitSpread = (distance, slopeX) => {
    let widest = 6.2;
    for (let a = 0.6; a < 2.2; a += 0.05) {
      const yaw = Math.sin(a) * 0.55;
      const edge = (CARD_W / 2) * Math.cos(yaw);
      const depth = distance - Math.cos(a) * DEPTH - (CARD_W / 2) * Math.sin(yaw);
      widest = Math.min(widest, ((depth * slopeX) / 2 - edge) / Math.sin(a));
    }
    return Math.max(3.2, widest);
  };

  const resize = () => {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Back the camera off until the front card takes this share of the width.
    const narrow = width < 700;
    const share = narrow ? 0.76 : Math.min(0.5, 560 / width);
    const slope = 2 * Math.tan((FOV * Math.PI) / 360);
    const distance = Math.max(CARD_W / (share * slope * camera.aspect), CARD_H / (0.72 * slope)) + DEPTH;
    spread = narrow ? 3.9 : fitSpread(distance, slope * camera.aspect);
    path.scale.set(spread, 1, DEPTH);
    camera.position.set(0, Math.sin(PITCH) * distance, Math.cos(PITCH) * distance);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    dirty = true;
  };

  const corner = new Vector3();
  const placeProxy = (index) => {
    const { mesh } = cards[index];
    mesh.updateWorldMatrix(true, false);
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      corner.set((x * CARD_W) / 2, (y * CARD_H) / 2, 0).applyMatrix4(mesh.matrixWorld).project(camera);
      const px = ((corner.x + 1) / 2) * width;
      const py = ((1 - corner.y) / 2) * height;
      left = Math.min(left, px); right = Math.max(right, px);
      top = Math.min(top, py); bottom = Math.max(bottom, py);
    }
    Object.assign(items[index].proxy.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
  };

  const draw = () => {
    const eased = 1 - (1 - intro) ** 4;
    cards.forEach(({ card, material, border, loaded }, index) => {
      const a = angle + index * step + (1 - eased) * 2.6;
      const front = (Math.cos(a) + 1) / 2; // 1 at the front of the orbit, 0 at the back
      card.position.set(Math.sin(a) * spread * eased, 0, Math.cos(a) * DEPTH);
      card.rotation.set(-PITCH, Math.sin(a) * 0.55, 0); // front card is parallel to the screen
      card.scale.setScalar(0.4 + 0.6 * eased);
      const opacity = (0.3 + 0.7 * front * front * (3 - 2 * front)) * eased;
      material.opacity = loaded * opacity;
      border.opacity = opacity;
    });
    path.material.opacity = 0.45 * eased;
    renderer.render(scene, camera);
  };

  let previous = 0;
  let frame = 0;
  const loop = (now) => {
    frame = requestAnimationFrame(loop);
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;

    if (intro < 1) intro = Math.min(1, intro + dt / 2);
    if (target !== null) {
      angle += (target - angle) * (1 - Math.exp(-dt * 5));
      if (Math.abs(target - angle) < 0.0005) {
        angle = target;
        if (!holding && now > resumeAt) target = null;
      }
    } else if (press?.dragging) {
      // Trail the pointer slightly, which irons out uneven mouse and touch events.
      const next = angle + (press.goal - angle) * (1 - Math.exp(-dt * 18));
      if (dt > 0) speed += ((next - angle) / dt - speed) * 0.3;
      angle = next;
    } else {
      speed += (cruise - speed) * (1 - Math.exp(-dt * 1.6));
      angle += speed * dt;
    }

    const still = angle === target || (reduceMotion && Math.abs(speed) < 0.001 && !press);
    if (still && !dirty && (holding || reduceMotion)) return;
    if (!reduceMotion) planet.rotation.y += dt * 0.12;
    dirty = false;
    draw();
    if (target !== null) placeProxy(held); // the dialog shrinks back to wherever the card is now
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (!visible) return;
    previous = performance.now();
    frame = requestAnimationFrame(loop);
  };

  /* ---------- Pointer: drag to spin, click to pick ---------- */

  const raycaster = new Raycaster();
  const pick = (event) => {
    const box = canvas.getBoundingClientRect();
    raycaster.setFromCamera(new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2), camera);
    return raycaster.intersectObjects(cards.map(({ mesh }) => mesh))[0]?.object.userData.index ?? null;
  };

  const handleDown = (event) => {
    if (event.button !== 0 || !event.isPrimary) return;
    press = { x: event.clientX, start: angle, goal: angle, dragging: false };
  };
  const handleMove = (event) => {
    if (!event.isPrimary) return;
    if (!press) {
      if (event.pointerType === "mouse") canvas.classList.toggle("is-over-card", pick(event) !== null);
      return;
    }
    const moved = event.clientX - press.x;
    if (!press.dragging && Math.abs(moved) > DRAG_START) {
      press.dragging = true;
      press.x = event.clientX;
      press.start = angle;
      press.goal = angle;
      target = null;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("is-dragging");
    }
    if (press.dragging) press.goal = press.start + ((event.clientX - press.x) / width) * Math.PI;
  };
  const release = (event) => {
    if (!press) return;
    const { dragging } = press;
    press = null;
    canvas.classList.remove("is-dragging");
    if (dragging) {
      // Keep the flick's speed; the loop eases it back to the usual pace.
      speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, speed));
      return;
    }
    if (event.type !== "pointerup") return;
    const index = pick(event);
    if (index === null) return;
    placeProxy(index);
    onSelect(index);
  };
  const handleLost = (event) => {
    event.preventDefault();
    onLost();
  };

  const listeners = [["pointerdown", handleDown], ["pointermove", handleMove], ["pointerup", release], ["pointercancel", release], ["webglcontextlost", handleLost]];
  listeners.forEach(([type, handler]) => canvas.addEventListener(type, handler));

  /* ---------- Colors, size, visibility ---------- */

  const applyTheme = () => {
    const styles = getComputedStyle(document.documentElement);
    planetMaterial.color = new Color(styles.getPropertyValue("--color-accent").trim());
    pathMaterial.color = new Color(styles.getPropertyValue("--color-border-strong").trim());
    borders.forEach((border) => { border.color = pathMaterial.color; });
    dirty = true;
  };
  const themeObserver = new MutationObserver(applyTheme);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  const resizeObserver = new ResizeObserver(() => { resize(); if (visible) draw(); });
  resizeObserver.observe(canvas);
  const visibilityObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }, { threshold: 0.15 });
  visibilityObserver.observe(canvas);

  applyTheme();
  resize();

  return {
    hold,
    resume,
    placeProxy,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(frame);
      listeners.forEach(([type, handler]) => canvas.removeEventListener(type, handler));
      [themeObserver, resizeObserver, visibilityObserver].forEach((observer) => observer.disconnect());
      disposables.forEach((thing) => thing.dispose());
      renderer.dispose();
    },
  };
}
