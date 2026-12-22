import { useEffect, useEffectEvent, useRef, useState } from "react";
import { TbArrowLeft, TbArrowRight, TbPlayerPause, TbPlayerPlay } from "react-icons/tb";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The projects circle a planet in 3D (lib/orbitScene.js). Drag, click a card, or use the buttons;
// the text below follows whichever project is at the front.
// `paused` is true while the details dialog is open. `onFail` shows the plain rows instead.
export default function ProjectOrbit({ projects, paused, onOpen, onFail }) {
  const [active, setActive] = useState(0);
  const [reduceMotion] = useState(prefersReducedMotion);
  const [playing, setPlaying] = useState(!reduceMotion);
  const [resting, setResting] = useState(false); // pointer or keyboard focus is on the orbit
  const [scene, setScene] = useState(null);
  const canvasRef = useRef(null);
  const proxyRefs = useRef([]);

  const open = (index) => {
    setPlaying(false);
    scene?.goTo(index);
    onOpen(projects[index], proxyRefs.current[index]);
  };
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
          onActive: setActive,
          onSelect: (index) => handleSelect(index),
          onGrab: () => setPlaying(false),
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

  useEffect(() => { scene?.setPlaying(playing); }, [scene, playing]);
  useEffect(() => { scene?.setHeld(resting || paused); }, [scene, resting, paused]);
  useEffect(() => { scene?.setFrozen(paused); }, [scene, paused]);

  const move = (direction) => {
    setPlaying(false);
    scene?.stepBy(direction);
  };
  const choose = (index) => {
    setPlaying(false);
    scene?.goTo(index);
  };

  return (
    <div
      className="orbit"
      role="group"
      aria-label="Projects"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setResting(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setResting(false); }}
    >
      {/* Everything here is also reachable through the buttons below, so it's hidden from screen readers. */}
      <div className="orbit-stage" aria-hidden="true">
        <canvas ref={canvasRef} className="orbit-canvas" />
        {projects.map((project, index) => (
          <img key={project.id} ref={(element) => { proxyRefs.current[index] = element; }} className="orbit-proxy" src={project.image} alt="" loading="lazy" />
        ))}
      </div>

      <div className="orbit-controls">
        <button type="button" className="icon-button orbit-button" onClick={() => move(-1)} aria-label="Previous project"><TbArrowLeft aria-hidden="true" /></button>
        <ul className="orbit-names">
          {projects.map((project, index) => (
            <li key={project.id}>
              <button type="button" className={`orbit-name${index === active ? " is-active" : ""}`} aria-current={index === active ? "true" : undefined} onClick={() => choose(index)}>
                {project.name}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="icon-button orbit-button" onClick={() => move(1)} aria-label="Next project"><TbArrowRight aria-hidden="true" /></button>
        {!reduceMotion && (
          <button type="button" className="icon-button orbit-button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Stop the orbit" : "Let the orbit turn by itself"}>
            {playing ? <TbPlayerPause aria-hidden="true" /> : <TbPlayerPlay aria-hidden="true" />}
          </button>
        )}
      </div>

      {/* All texts share one grid cell, so the page doesn't change height as projects pass by. */}
      <div className="orbit-panels" aria-live={playing ? "off" : "polite"}>
        {projects.map((project, index) => (
          <article key={project.id} className={`orbit-panel${index === active ? " is-active" : ""}`} inert={index !== active}>
            <p className="meta">{project.year} / {project.primaryCategory}</p>
            <h3>{project.name}</h3>
            <p className="project-card-text">{project.description}</p>
            <ul className="chip-list" aria-label="Technologies">
              {project.technologies.map((tech) => <li key={tech} className="chip">{tech}</li>)}
            </ul>
            <button type="button" className="btn project-card-btn" onClick={() => open(index)}>
              View details <TbArrowRight aria-hidden="true" />
              <span className="sr-only"> about {project.name}</span>
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
