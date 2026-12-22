import { useEffect, useRef } from "react";
import { skillRings } from "../data/skills";
import { skillIcons } from "../lib/skillIcons";
import { createPlanet } from "../lib/planet";

const TAU = Math.PI * 2;
const lerp = (from, to, amount) => from + (to - from) * amount;

// Resting shape of each ring. radius is in planet radii; tilt 0 = seen face-on, 90deg = edge-on.
const REST = [
  { radius: 1.5, tilt: 1.2, roll: -0.42, speed: 0.17 },
  { radius: 1.95, tilt: 1.3, roll: 0.5, speed: -0.125 },
  { radius: 2.36, tilt: 1.27, roll: -0.12, speed: 0.09 },
];
// Shape of whichever ring is being shown: opened up and level, so its moons are easy to read.
const SHOWN = { radius: 2.4, tilt: 1.05, roll: -0.1 };

const flatSkills = skillRings.flatMap((ring, ringIndex) => ring.skills.map((skill, i) => ({
  ...skill,
  ring: ringIndex,
  phase: (i / ring.skills.length) * TAU + ringIndex * 0.7,
})));

/**
 * A planet with three rings of moons, one moon per skill. `active` is the ring being shown
 * (-1 for none). Decorative: the captions in Hero list the same skills as text.
 */
export default function Orbit({ active }) {
  const rootRef = useRef(null);
  const activeRef = useRef(active);

  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    const root = rootRef.current;
    const [back, planetCanvas, front] = root.querySelectorAll("canvas");
    const moons = [...root.querySelectorAll(".moon")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const drawPlanet = createPlanet(planetCanvas);
    const contexts = [back.getContext("2d"), front.getContext("2d")];
    const rings = REST.map((rest) => ({ ...rest, angle: 0, focus: 0, alpha: 1 }));
    const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
    let width = 0;
    let height = 0;
    let unit = 0;
    let center = { x: 0, y: 0 };
    let ink = "";
    let frame = 0;
    let request = 0;
    let previous = 0;
    let visible = true;

    const measure = () => {
      width = root.clientWidth;
      height = root.clientHeight;
      const phone = width < 768;
      unit = phone ? Math.min(width * 0.155, height * 0.095) : Math.min(width * 0.1, height * 0.175);
      center = phone ? { x: width / 2, y: height * 0.77 } : { x: width * 0.71, y: height * 0.53 };
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      [back, front].forEach((canvas, i) => {
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        contexts[i].setTransform(ratio, 0, 0, ratio, 0, 0);
      });
      planetCanvas.style.width = `${unit * 2}px`;
      planetCanvas.style.height = `${unit * 2}px`;
      root.style.setProperty("--cx", `${center.x}px`);
      root.style.setProperty("--cy", `${center.y}px`);
      root.style.setProperty("--unit", `${unit}px`);
    };
    const readInk = () => { ink = getComputedStyle(root).color; };

    // A point on a ring, tipped back, rolled, then given a little perspective.
    const place = (ring, angle) => {
      const tilt = ring.tilt + pointer.easedY * 0.12;
      const roll = ring.roll + pointer.easedX * 0.08;
      const x = Math.cos(angle) * ring.radius;
      const y = Math.sin(angle) * ring.radius * Math.cos(tilt);
      const z = Math.sin(angle) * ring.radius * Math.sin(tilt);
      const scale = 10 / (10 - z);
      return {
        x: center.x + (x * Math.cos(roll) - y * Math.sin(roll)) * unit * scale,
        y: center.y + (x * Math.sin(roll) + y * Math.cos(roll)) * unit * scale,
        z,
        scale,
      };
    };

    const drawRing = (ring) => {
      const steps = 96;
      let from = place(ring, 0);
      for (let i = 1; i <= steps; i += 1) {
        const to = place(ring, (i / steps) * TAU);
        const depth = (from.z / ring.radius + 1) / 2; // 0 far, 1 near
        const context = contexts[from.z + to.z > 0 ? 1 : 0];
        context.globalAlpha = lerp(0.14, 0.62, depth) * ring.alpha;
        context.lineWidth = lerp(0.8, 1.5, depth);
        context.strokeStyle = ink;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
        from = to;
      }
    };

    const render = (seconds, ease) => {
      const shown = activeRef.current;
      pointer.easedX = lerp(pointer.easedX, pointer.x, ease * 0.7);
      pointer.easedY = lerp(pointer.easedY, pointer.y, ease * 0.7);

      rings.forEach((ring, i) => {
        const rest = REST[i];
        const focused = shown === i;
        ring.focus = lerp(ring.focus, focused ? 1 : 0, ease);
        ring.alpha = lerp(ring.alpha, shown === -1 || focused ? 1 : 0.22, ease);
        ring.radius = lerp(rest.radius, SHOWN.radius, ring.focus);
        ring.tilt = lerp(rest.tilt, SHOWN.tilt, ring.focus);
        ring.roll = lerp(rest.roll, SHOWN.roll, ring.focus);
        ring.angle += rest.speed * seconds;
      });

      contexts.forEach((context) => context.clearRect(0, 0, width, height));
      rings.forEach(drawRing);

      moons.forEach((moon, i) => {
        const { ring: ringIndex, phase } = flatSkills[i];
        const ring = rings[ringIndex];
        const point = place(ring, ring.angle + phase);
        const depth = (point.z / ring.radius + 1) / 2;
        moon.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, -50%) scale(${lerp(0.72, 1.12, depth)})`;
        moon.style.opacity = lerp(0.6, 1, depth) * ring.alpha;
        moon.style.zIndex = point.z > 0 ? 4 : 1;
        moon.classList.toggle("is-shown", shown === ringIndex);
      });

      if (frame % 2 === 0) drawPlanet(seconds === 0 ? 0.1 : performance.now() / 70000);
      frame += 1;
    };

    const tick = (now) => {
      const seconds = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      render(seconds, 1 - Math.exp(-seconds * 4.5));
      request = requestAnimationFrame(tick);
    };
    const start = () => {
      if (still || request || !visible) return;
      previous = performance.now();
      request = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(request);
      request = 0;
    };
    const redrawStill = () => {
      if (!still) return;
      frame = 0;
      render(0, 1);
    };

    const resize = new ResizeObserver(() => { measure(); redrawStill(); });
    const theme = new MutationObserver(() => { readInk(); redrawStill(); });
    // No work while the hero is off screen.
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start(); else stop();
    });
    const movePointer = (event) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };

    measure();
    readInk();
    render(0, 1);
    resize.observe(root);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    onScreen.observe(root);
    if (!still) window.addEventListener("pointermove", movePointer, { passive: true });

    return () => {
      stop();
      resize.disconnect();
      theme.disconnect();
      onScreen.disconnect();
      window.removeEventListener("pointermove", movePointer);
    };
  }, []);

  return (
    <div className="orbit" ref={rootRef} aria-hidden="true">
      <canvas className="orbit-lines" />
      <canvas className="orbit-planet" />
      <canvas className="orbit-lines is-front" />
      {flatSkills.map(({ name, icon }) => {
        const Icon = skillIcons[icon];
        return (
          <span className="moon" key={name}>
            <Icon />
            <span className="moon-name">{name}</span>
          </span>
        );
      })}
    </div>
  );
}
