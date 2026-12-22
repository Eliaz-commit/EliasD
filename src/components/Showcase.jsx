import { useEffect, useRef, useState } from "react";
import { TbArrowRight } from "react-icons/tb";
import { personalInfo } from "../data/personal";
import { projects } from "../data/projects";
import { TIMELINE, TAU, eased, projectAt, wheelSize } from "../lib/scene";
import TechStack from "./TechStack";
import ProjectDialog, { ProjectImage } from "./ProjectDetails";

// Every project is on the wheel twice, the second time with its other picture.
const cards = [
  ...projects.map((project) => ({ project, src: project.image })),
  ...projects.map((project) => ({ project, src: project.altImage ?? project.image, inverted: true })),
];

const SPEED = 0.35; // radians per second
const longestWord = (name) => Math.max(...name.split(" ").map((word) => word.length));

/**
 * The opening scene, pinned while you scroll through it. Every page here is two halves that slide
 * in opposite directions: the first page parts to show the tech stack, that parts to show the projects
 * circling, then the halves of one project after another meet in the middle.
 */
export default function Showcase() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    // With reduced motion there is no wheel and nothing slides: a plain list (see index.css).
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const cardElements = [...stage.querySelectorAll(".wheel-card")];
    const pages = [...stage.querySelectorAll(".project-page")];
    const hero = stage.querySelector(".hero");
    const techStack = stage.querySelector(".tech-stack");
    let width = 0;
    let height = 0;
    let wheel;
    let spin = 0;
    let request = 0;
    let previous = 0;

    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      wheel = wheelSize(width, height);
      stage.style.setProperty("--card-w", `${wheel.card}px`);
    };

    const render = (scrolled, seconds) => {
      const rollAway = eased(scrolled, TIMELINE.rollAway);
      const project = projectAt(scrolled, projects.length);
      stage.style.setProperty("--roll", rollAway);

      // --open: 0 = whole, 1 = both halves are off screen.
      [[hero, TIMELINE.open], [techStack, TIMELINE.openTech]].forEach(([page, range]) => {
        const open = eased(scrolled, range);
        page.style.setProperty("--open", open);
        page.style.visibility = open < 1 ? "visible" : "hidden";
      });

      // --offset: 0 = in place, 1 = still to come, -1 = gone. The halves use it with opposite signs.
      pages.forEach((page, i) => {
        const offset = Math.max(-1, Math.min(1, i - project));
        page.style.setProperty("--offset", offset);
        page.style.visibility = Math.abs(offset) < 1 ? "visible" : "hidden";
      });

      // Rolling away, it turns exactly as far as it travels, like a real wheel.
      spin = (spin - SPEED * seconds) % TAU;
      const travel = rollAway * (width / 2 + wheel.radius + wheel.card);
      const angle = spin - travel / wheel.radius;
      cardElements.forEach((element, i) => {
        const at = angle + (i / cardElements.length) * TAU;
        const x = width / 2 - travel + Math.cos(at) * wheel.radius;
        const y = height / 2 + Math.sin(at) * wheel.radius;
        element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      });
    };

    const tick = (now) => {
      const seconds = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      render(-section.getBoundingClientRect().top / window.innerHeight, seconds);
      request = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(measure);
    // No work while the scene is off screen.
    const onScreen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(request);
      if (!entry.isIntersecting) return;
      previous = performance.now();
      request = requestAnimationFrame(tick);
    });

    measure();
    render(0, 0);
    resize.observe(stage);
    onScreen.observe(section);

    return () => {
      cancelAnimationFrame(request);
      resize.disconnect();
      onScreen.disconnect();
    };
  }, []);

  return (
    <section
      id="home"
      className="showcase"
      ref={sectionRef}
      aria-labelledby="hero-title"
      style={{ "--screens": TIMELINE.firstProject + TIMELINE.perProject * projects.length, "--first": TIMELINE.firstProject, "--tech": TIMELINE.techStack }}
    >
      <div className="stage" ref={stageRef}>
        {/* The headline is split over both halves, so screen readers get it once, in one piece. */}
        <div className="hero">
          <h1 id="hero-title" className="sr-only">I build web apps for people.</h1>
          <div className="hero-half is-top">
            <figure className="hero-photo">
              <img src="/elijah-dacanay.jpg" alt={`Portrait of ${personalInfo.name}`} width="1212" height="1217" fetchPriority="high" />
            </figure>
            <p className="hero-title" aria-hidden="true">
              <span className="hero-line"><span>I build</span></span>
              <span className="hero-line"><span>web apps</span></span>
            </p>
          </div>
          <div className="hero-half is-bottom">
            <p className="hero-title" aria-hidden="true">
              <span className="hero-line"><span>for people.</span></span>
            </p>
            <div className="hero-about">
              <p className="hero-summary">Welcome to my portfolio! I’m <strong>{personalInfo.name}</strong>, an IT student in Manila. Open to internships.</p>
              <div className="hero-actions">
                <a href="#projects" className="btn btn-primary">View projects</a>
                <a href="#contact" className="btn">Get in touch</a>
              </div>
            </div>
          </div>
        </div>

        <TechStack />

        {/* Mouse shortcut only: each project's own page below has the real buttons. */}
        <div className="project-wheel" aria-hidden="true">
          {cards.map(({ project, src, inverted }, i) => (
            <div key={i} className="wheel-card" onClick={() => setSelected(project)}>
              <ProjectImage project={project} src={src} inverted={inverted} />
            </div>
          ))}
          <p className="wheel-title">Projects</p>
        </div>

        <div className="project-pages">
          <h2 className="sr-only">Projects</h2>
          {projects.map((project) => (
            <article key={project.id} className="project-page">
              <div className="project-info">
                <h3 className="project-name" style={{ "--chars": Math.max(longestWord(project.name), 7) }}>{project.name}</h3>
                <div className="project-about">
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
              </div>
              <div className="project-media" aria-hidden="true">
                <div className="project-picture" onClick={() => setSelected(project)}><ProjectImage project={project} /></div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Where links to these pages land inside the pinned scene. */}
      <div id="tech-stack" className="tech-anchor" />
      <div id="projects" className="projects-anchor" />
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
