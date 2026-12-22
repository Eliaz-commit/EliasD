import { useEffect, useEffectEvent, useRef, useState } from "react";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The projects circle a planet in 3D (lib/orbitScene.js). Drag to spin, click a card for its details.
// `openId` is the project shown in the details dialog, if any.
// `onFail` shows the plain rows instead.
export default function ProjectOrbit({ projects, openId, onOpen, onFail }) {
  const [reduceMotion] = useState(prefersReducedMotion);
  const [focused, setFocused] = useState(null); // project reached with the keyboard
  const [scene, setScene] = useState(null);
  const canvasRef = useRef(null);
  const proxyRefs = useRef([]);

  const open = (index) => onOpen(projects[index], proxyRefs.current[index]);
  const handleSelect = useEffectEvent(open);
  const handleFail = useEffectEvent(onFail);

  // Three.js is only downloaded once the visitor is getting close to this section.
  useEffect(() => {
    const canvas = canvasRef.current;
    let orbit = null;
    let cancelled = false;

    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { createOrbit } = await import("../lib/orbitScene");
        if (cancelled) return;
        orbit = createOrbit({
          canvas,
          reduceMotion,
          items: projects.map(({ image }, index) => ({ image, proxy: proxyRefs.current[index] })),
          onSelect: (index) => handleSelect(index),
          onLost: () => handleFail(),
        });
        setScene(orbit);
      } catch {
        if (!cancelled) handleFail();
      }
    }, { rootMargin: "900px" });
    observer.observe(canvas);

    return () => {
      cancelled = true;
      observer.disconnect();
      orbit?.destroy();
    };
  }, [projects, reduceMotion]);

  // Bring the open (or keyboard-focused) project to the front and wait there; otherwise keep turning.
  const openIndex = projects.findIndex((project) => project.id === openId);
  const heldIndex = openIndex >= 0 ? openIndex : focused;
  useEffect(() => {
    if (heldIndex === null) scene?.resume();
    else scene?.hold(heldIndex);
  }, [scene, heldIndex]);

  return (
    <div className="orbit-stage">
      <canvas ref={canvasRef} className="orbit-canvas" aria-hidden="true" />
      {projects.map((project, index) => (
        <img key={project.id} ref={(element) => { proxyRefs.current[index] = element; }} className="orbit-proxy" src={project.image} alt="" loading="lazy" />
      ))}

      {/* For screen readers and keyboards: invisible until one of the buttons has focus. */}
      <ul className="orbit-keys" aria-label="Projects">
        {projects.map((project, index) => (
          <li key={project.id}>
            <button
              type="button"
              className="btn"
              onFocus={() => setFocused(index)}
              onBlur={() => setFocused(null)}
              onClick={() => { scene?.placeProxy(index); open(index); }}
            >
              View details about {project.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
