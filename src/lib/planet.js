// A small software-rendered planet: banded, slowly turning, lit from the upper left.
// The surface is generated once; each frame only looks pixels up, so it stays cheap.

const TEX_W = 512;
const TEX_H = 256;
const SIZE = 340;

// Shadow -> cobalt -> pale, as [position, r, g, b].
const RAMP = [
  [0, 9, 12, 28],
  [0.3, 20, 38, 120],
  [0.58, 40, 78, 214],
  [0.82, 128, 156, 250],
  [1, 226, 233, 255],
];

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

// Value noise that repeats every `period` cells across, so the surface has no seam.
function noise(x, y, period) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const wrap = (n) => ((n % period) + period) % period;
  const top = hash(wrap(xi), yi) * (1 - u) + hash(wrap(xi + 1), yi) * u;
  const bottom = hash(wrap(xi), yi + 1) * (1 - u) + hash(wrap(xi + 1), yi + 1) * u;
  return top * (1 - v) + bottom * v;
}

function buildSurface() {
  const surface = new Float32Array(TEX_W * TEX_H);
  for (let y = 0; y < TEX_H; y += 1) {
    const lat = y / TEX_H;
    for (let x = 0; x < TEX_W; x += 1) {
      const lon = x / TEX_W;
      const swirl = noise(lon * 6, lat * 9, 6) * 0.6 + noise(lon * 14, lat * 22, 14) * 0.28 + noise(lon * 40, lat * 60, 40) * 0.12;
      const bands = 0.5 + 0.5 * Math.sin((lat + swirl * 0.13) * 46);
      surface[y * TEX_W + x] = bands * 0.62 + swirl * 0.38;
    }
  }
  return surface;
}

function buildRamp() {
  const table = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i += 1) {
    const t = i / 255;
    const k = RAMP.findIndex(([at], n) => n > 0 && t <= at);
    const [a, ...from] = RAMP[k - 1];
    const [b, ...to] = RAMP[k];
    const f = (t - a) / (b - a);
    for (let c = 0; c < 3; c += 1) table[i * 3 + c] = from[c] + (to[c] - from[c]) * f;
  }
  return table;
}

export function createPlanet(canvas) {
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  const image = context.createImageData(SIZE, SIZE);
  const surface = buildSurface();
  const ramp = buildRamp();

  // For every pixel on the disc: where it lands on the surface, and how much light it gets.
  const pixels = [];
  const radius = SIZE / 2 - 1;
  const tilt = -0.42;
  for (let py = 0; py < SIZE; py += 1) {
    for (let px = 0; px < SIZE; px += 1) {
      const x = (px + 0.5 - SIZE / 2) / radius;
      const y = (py + 0.5 - SIZE / 2) / radius;
      const d = x * x + y * y;
      const distance = Math.sqrt(d) * radius;
      if (distance > radius + 1) continue;
      const z = Math.sqrt(Math.max(0, 1 - d));
      const tx = x * Math.cos(tilt) - y * Math.sin(tilt);
      const ty = x * Math.sin(tilt) + y * Math.cos(tilt);
      const u = Math.floor((Math.atan2(tx, z) / (Math.PI * 2) + 1) * TEX_W);
      const v = Math.min(TEX_H - 1, Math.floor((Math.asin(Math.max(-1, Math.min(1, ty))) / Math.PI + 0.5) * TEX_H));
      const light = Math.max(0, x * -0.56 + y * -0.5 + z * 0.66);
      const rim = (1 - z) ** 3 * Math.max(0, 0.45 - x * 0.4 - y * 0.4);
      const offset = (py * SIZE + px) * 4;
      image.data[offset + 3] = 255 * Math.min(1, radius + 1 - distance);
      pixels.push(offset, u, v * TEX_W, light, rim);
    }
  }
  const lookup = Float32Array.from(pixels);

  return function draw(turn) {
    const shift = Math.floor((((turn % 1) + 1) % 1) * TEX_W);
    const { data } = image;
    for (let i = 0; i < lookup.length; i += 5) {
      const tone = surface[lookup[i + 2] + ((lookup[i + 1] + shift) % TEX_W)];
      const value = Math.min(1, lookup[i + 3] * (0.42 + tone * 0.72) + lookup[i + 4] * 0.5);
      const c = Math.floor(value * 255) * 3;
      const offset = lookup[i];
      data[offset] = ramp[c];
      data[offset + 1] = ramp[c + 1];
      data[offset + 2] = ramp[c + 2];
    }
    context.putImageData(image, 0, 0);
  };
}
