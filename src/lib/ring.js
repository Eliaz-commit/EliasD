// Maths for the ring of project cards and the scroll timeline of the opening scene.
// Distances are in screens scrolled: 1 = one full screen.

export const TIMELINE = {
  leave: [0, 0.85], // photo and headline leave, the ring takes the middle
  aim: [0.8, 1.15], // the ring turns until the first project faces you
  dock: [1.15, 1.7], // that card flies out and becomes the first project page
  firstProject: 1.7,
  perProject: 0.85,
};

export const TAU = Math.PI * 2;
export const lerp = (from, to, amount) => from + (to - from) * amount;
export const clamp = (value) => Math.max(0, Math.min(1, value));

/** 0 to 1 across a [start, end] range, easing in and out. */
export function eased(value, [start, end]) {
  const t = clamp((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

/** Where the ring sits beside the photo, and where it sits once it has the screen to itself. */
export function ringShapes(width, height) {
  const phone = width < 768;
  return {
    beside: phone
      ? { x: width * 0.6, y: height * 0.87, rx: width * 0.4, ry: height * 0.05, roll: -0.12, card: width * 0.27 }
      : { x: width * 0.77, y: height * 0.8, rx: width * 0.235, ry: height * 0.085, roll: -0.12, card: Math.min(width * 0.155, height * 0.27) },
    center: phone
      ? { x: width / 2, y: height * 0.5, rx: width * 0.44, ry: height * 0.17, roll: -0.2, card: width * 0.44 }
      : { x: width / 2, y: height * 0.52, rx: width * 0.37, ry: height * 0.2, roll: -0.14, card: Math.min(width * 0.235, height * 0.42) },
  };
}

export function blendShapes(a, b, amount) {
  return Object.fromEntries(Object.keys(a).map((key) => [key, lerp(a[key], b[key], amount)]));
}

/** A card's place on the ring. depth: 0 = far side, 1 = nearest to you. */
export function placeOnRing(shape, angle) {
  const depth = (Math.sin(angle) + 1) / 2;
  const x = Math.cos(angle) * shape.rx;
  const y = Math.sin(angle) * shape.ry;
  return {
    x: shape.x + x * Math.cos(shape.roll) - y * Math.sin(shape.roll),
    y: shape.y + x * Math.sin(shape.roll) + y * Math.cos(shape.roll),
    width: shape.card * lerp(0.62, 1.08, depth),
    turn: Math.cos(angle) * 42,
    depth,
  };
}
