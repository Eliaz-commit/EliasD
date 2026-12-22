import { useEffect, useRef, useState } from "react";
import { TbArrowRight } from "react-icons/tb";
import { personalInfo } from "../data/personal";
import { projects } from "../data/projects";
import { TIMELINE, TAU, blendShapes, clamp, eased, lerp, placeOnRing, ringShapes } from "../lib/ring";
import ProjectDialog, { ProjectImage } from "./ProjectDetails";

// Every project goes round twice, the second time with its other picture.
const cards = [
  ...projects.map((project) => ({ project, src: project.image })),
  ...projects.map((project) => ({ project, src: project.altImage ?? project.image, inverted: true })),
];

const FRONT = TAU / 4; // the angle nearest to you
const SPEED = 0.32; // radians per second

/**
 * The opening scene, pinned while you scroll through it: photo and headline with the projects
 * circling, then the ring alone, then one page per project.
 */
export default function Showcase() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [page, setPage] = useState(-1); // project page on show; -1 while the ring is up
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cardElements = [...stage.querySelectorAll(".ring-card")];
    const slotElement = stage.querySelector(".project-media");
    const began = performance.now();
    let width = 0;
    let height = 0;
    let shapes;
    let slot;
    let spin = 0;
    let aimFrom = null; // ring angle when it started turning to face you
    let request = 0;
    let previous = began;

    const measure = () => {
      width = stage.clientWidth;
      height = still ? window.innerHeight : stage.clientHeight;
      shapes = ringShapes(width, height);
      const stageBox = stage.getBoundingClientRect();
      const box = slotElement.getBoundingClientRect();
      slot = { x: box.left - stageBox.left + box.width / 2, y: box.top - stageBox.top + box.height / 2, width: box.width };
      // Cards are laid out at full page size and scaled down, so the one that docks stays sharp.
      stage.style.setProperty("--card-w", `${box.width}px`);
      stage.style.setProperty("--card-h", `${box.height}px`);
    };

    const render = (scrolled, seconds, entered) => {
      const leave = eased(scrolled, TIMELINE.leave);
      const aim = eased(scrolled, TIMELINE.aim);
      const dock = eased(scrolled, TIMELINE.dock);
      const shape = blendShapes(shapes.beside, shapes.center, leave);

      stage.style.setProperty("--leave", leave);
      stage.style.setProperty("--dock", dock);
      stage.style.setProperty("--title", eased(scrolled, [0.4, 0.95]));

      // Spin freely, then turn onwards (never back) until card 0 is at the front.
      if (aim === 0) {
        aimFrom = null;
        spin = (spin + SPEED * seconds) % TAU;
      } else {
        aimFrom ??= spin;
      }
      const start = aimFrom ?? spin;
      const onwards = (((FRONT - start) % TAU) + TAU) % TAU;
      const angle = start + onwards * aim;

      cardElements.forEach((element, i) => {
        const spot = placeOnRing(shape, angle + (i / cardElements.length) * TAU);
        let { x, y, turn } = spot;
        let size = spot.width * lerp(0.4, 1, entered);
        if (i === 0) {
          x = lerp(x, slot.x, dock);
          y = lerp(y, slot.y, dock);
          size = lerp(size, slot.width, dock);
          turn *= 1 - dock;
        } else {
          // The rest are thrown outwards, past the edges of the screen.
          const push = 1 + dock * dock * 3.2;
          x = shape.x + (x - shape.x) * push;
          y = shape.y + (y - shape.y) * push;
          size *= 1 + dock * 0.8;
        }
        element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size / slot.width}) perspective(${slot.width * 2.4}px) rotateY(${turn}deg)`;
        element.style.zIndex = spot.depth > 0.5 || (i === 0 && dock > 0) ? 40 + Math.round(spot.depth * 10) : 10 + Math.round(spot.depth * 10);
        element.style.setProperty("--shade", lerp(0.5, 0, clamp(spot.depth * 1.6)));
        element.style.opacity = entered;
      });
    };

    const scrolledScreens = () => -section.getBoundingClientRect().top / window.innerHeight;

    const tick = (now) => {
      const seconds = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      const t = clamp((now - began - 250) / 1500);
      const scrolled = scrolledScreens();
      render(scrolled, seconds, 1 - (1 - t) ** 4);
      const next = scrolled < TIMELINE.firstProject
        ? -1
        : Math.min(projects.length - 1, Math.floor((scrolled - TIMELINE.firstProject) / TIMELINE.perProject));
      setPage(next); // React skips the re-render while this stays the same
      request = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      measure();
      if (still) render(0, 0, 1);
    });
    // No work while the scene is off screen.
    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (still || !entry.isIntersecting) return;
      previous = performance.now();
      request = requestAnimationFrame(tick);
    });

    spin = 0.5;
    measure();
    render(0, 0, still ? 1 : 0);
    resize.observe(stage);
    onScreen.observe(section);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      onScreen.disconnect();
    };
  }, []);

  const pageState = (i) => (i === page ? "is-active" : i < page ? "is-past" : "is-next");

  return (
    <section
      id="home"
      className="showcase"
      ref={sectionRef}
      aria-labelledby="hero-title"
      style={{ "--screens": TIMELINE.firstProject + TIMELINE.perProject * projects.length, "--first": TIMELINE.firstProject }}
    >
      <div className={`stage${page >= 0 ? " is-docked" : ""}`} ref={stageRef}>
        <div className="hero-panel" aria-hidden="true" />

        <div className="hero-intro">
          <h1 id="hero-title">
            <span className="hero-line"><span>I build</span></span>{" "}
            <span className="hero-line"><span>web apps</span></span>{" "}
            <span className="hero-line"><span>for people.</span></span>
          </h1>
          <div className="hero-about">
            <p className="hero-summary">Welcome to my portfolio! I’m <strong>{personalInfo.name}</strong>, an IT student in Manila. Open to internships.</p>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary">View projects</a>
              <a href="#contact" className="btn">Get in touch</a>
            </div>
          </div>
        </div>

        <div className="hero-photo">
          <img src="/elijah-cutout.webp" alt={`Portrait of ${personalInfo.name}`} width="1100" height="1105" fetchPriority="high" />
        </div>

        <p className="ring-title" aria-hidden="true"><span>Projects</span></p>

        {/* Mouse shortcut only: each project's own page below has the real buttons. */}
        <div className="project-ring" aria-hidden="true">
          {cards.map(({ project, src, inverted }, i) => (
            <div key={i} className="ring-card" onClick={() => setSelected(project)}>
              <ProjectImage project={project} src={src} inverted={inverted} />
            </div>
          ))}
        </div>

        <div className="project-pages">
          <h2 className="sr-only">Projects</h2>
          {projects.map((project, i) => (
            <article key={project.id} className={`project-page ${pageState(i)}`} style={{ "--chars": Math.max(project.name.length, 7), "--i": i }}>
              <h3 className="project-name"><span>{project.name}</span></h3>
              <div className="project-info">
                <p className="meta">{project.year} / {project.primaryCategory}</p>
                <p className="project-text">{project.description}</p>
                <p className="project-tech">{project.technologies.join(", ")}</p>
                <div className="project-links">
                  <button type="button" className="btn btn-primary" onClick={() => setSelected(project)}>
                    View details <TbArrowRight aria-hidden="true" /><span className="sr-only"> about {project.name}</span>
                  </button>
                  {project.hasCode && (
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn">View code <span aria-hidden="true">↗</span></a>
                  )}
                </div>
              </div>
              <div className="project-media" onClick={() => setSelected(project)} aria-hidden="true">
                <ProjectImage project={project} />
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Where "#projects" links land: the first project page. */}
      <div id="projects" className="projects-anchor" />
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
