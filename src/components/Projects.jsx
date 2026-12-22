import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TbArrowRight, TbX } from "react-icons/tb";
import { featuredProjects, otherProjects, projectArchive } from "../data/projects";
import ProjectOrbit from "./ProjectOrbit";
import { morph } from "../lib/morph";
import { getLenis } from "../lib/smoothScroll";

const isRealUrl = (url) => Boolean(url) && !url.startsWith("YOUR_");

const cardProjects = [...featuredProjects, ...otherProjects];
const listedNames = new Set(cardProjects.map((project) => project.name));
const extraProjects = projectArchive.filter((project) => !listedNames.has(project.name));

// The orbit needs WebGL 2 and a picture for every project; otherwise the projects show as rows.
function canShowOrbit() {
  if (cardProjects.length < 3 || cardProjects.some((project) => !project.image)) return false;
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

function ProjectRow({ name, description, technologies, year, url, extra = false }) {
  return (
    <li className={`project-row${extra ? " is-extra" : ""}`}>
      <span className="project-row-year">{year}</span>
      <div>
        <h3>{name}</h3>
        {description && <p>{description}</p>}
      </div>
      <p className="project-row-stack">{technologies.join(", ")}</p>
      {isRealUrl(url) ? (
        <a className="project-row-link text-link" href={url} target="_blank" rel="noopener noreferrer">
          Code <span aria-hidden="true">↗</span>
        </a>
      ) : <span />}
    </li>
  );
}

function ProjectImage({ project }) {
  if (project.image) return <img src={project.image} alt="" loading="lazy" />;
  return (
    <span className="project-card-placeholder" aria-hidden="true">
      <span className="project-card-monogram">{project.monogram}</span>
    </span>
  );
}

// One large row per project; rows alternate sides (see .project-card in index.css).
// A project without a screenshot gets a smaller picture column until it has one.
function ProjectCard({ project, onOpen }) {
  const mediaRef = useRef(null);
  const open = () => onOpen(project, mediaRef.current);

  return (
    <article className={`project-card${project.image ? "" : " is-compact"}`}>
      {/* The picture opens the same details as the button; the button is the one screen readers hear. */}
      <div ref={mediaRef} className="project-card-media" data-cursor="frame" onClick={open} aria-hidden="true">
        {/* The scroll reveal animates this layer, so it never fights the hover zoom on the image. */}
        <div className="project-card-zoom">
          <ProjectImage project={project} />
        </div>
      </div>
      <div className="project-card-body" data-stagger>
        <p className="meta">{project.year} / {project.primaryCategory}</p>
        <h3>{project.name}</h3>
        <p className="project-card-text">{project.description}</p>
        <ul className="chip-list" aria-label="Technologies">
          {project.technologies.map((tech) => <li key={tech} className="chip">{tech}</li>)}
        </ul>
        <div className="project-card-action">
          <button type="button" className="btn project-card-btn" onClick={open}>
            View details <TbArrowRight aria-hidden="true" />
            <span className="sr-only"> about {project.name}</span>
          </button>
        </div>
      </div>
    </article>
  );
}

function ProjectDetails({ project, onClose }) {
  return (
    <>
      <button type="button" className="project-dialog-close" onClick={onClose} aria-label="Close" autoFocus>
        <TbX aria-hidden="true" />
      </button>
      <div className="project-dialog-media">
        <ProjectImage project={project} />
      </div>
      <div className="project-dialog-body">
        <p className="meta">{project.year} / {project.category}</p>
        <h3>{project.name}</h3>
        <p className="project-dialog-text">{project.longDescription || project.description}</p>

        {project.features.length > 0 && (
          <div>
            <h4 className="minor-heading">What it does</h4>
            <ul className="plain-list">
              {project.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
          </div>
        )}

        {project.caseNotes.length > 0 && (
          <dl className="case-notes">
            {project.caseNotes.map(({ label, text }) => (
              <div key={label}><dt className="minor-heading">{label}</dt><dd>{text}</dd></div>
            ))}
          </dl>
        )}

        <ul className="chip-list" aria-label="Technologies">
          {project.technologies.map((tech) => <li key={tech} className="chip">{tech}</li>)}
        </ul>

        {(project.hasCode || project.hasLiveDemo) && (
          <div className="project-feature-links">
            {project.hasLiveDemo && (
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                Live demo <span aria-hidden="true">↗</span>
              </a>
            )}
            {project.hasCode && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn">
                View code <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export default function Projects() {
  const [orbit, setOrbit] = useState(canShowOrbit);
  const [expanded, setExpanded] = useState(false);
  const listRef = useRef(null);
  const hasToggled = useRef(false);
  const [selected, setSelected] = useState(null);
  const dialogRef = useRef(null);
  const sourceRef = useRef(null); // the card picture the open dialog grew out of

  // Open the details as a modal and pause smooth scrolling behind it.
  // A layout effect, so the dialog is already open when flushSync returns below.
  useLayoutEffect(() => {
    if (!selected) return;
    dialogRef.current.showModal();
    dialogRef.current.scrollTop = 0;
    getLenis()?.stop();
    return () => getLenis()?.start();
  }, [selected]);

  const dialogMedia = () => dialogRef.current.querySelector(".project-dialog-media");

  // The card's picture grows into the dialog's picture, and shrinks back on close.
  const openDetails = (project, media) => {
    sourceRef.current = media;
    morph(media, () => {
      flushSync(() => setSelected(project));
      return dialogMedia();
    });
  };

  const closeDetails = () => {
    const dialog = dialogRef.current;
    if (!dialog.open) return;
    // If the picture has been scrolled out of the dialog, there's nothing to shrink: just fade.
    const media = dialogMedia();
    const visible = media.getBoundingClientRect().bottom > dialog.getBoundingClientRect().top;
    morph(visible ? media : null, () => {
      dialog.close();
      flushSync(() => setSelected(null));
      return visible ? sourceRef.current : null;
    });
  };

  // Swapping the orbit for rows changes the page height.
  useLayoutEffect(() => { ScrollTrigger.refresh(); }, [orbit]);

  // The list changes height when expanded, so scroll positions below it need re-measuring.
  useLayoutEffect(() => {
    if (!hasToggled.current) {
      hasToggled.current = true;
      return;
    }
    if (expanded && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.from(listRef.current.querySelectorAll(".is-extra"), { opacity: 0, y: 20, duration: 0.8, stagger: 0.08, ease: "expo.out" });
    }
    ScrollTrigger.refresh();
  }, [expanded]);

  return (
    <section id="projects" className="page-section" aria-labelledby="projects-title">
      <div className="section-container">
        <header className="section-heading">
          <h2 id="projects-title" className="section-title">Selected projects</h2>
          <p className="section-lede">Things I’ve built while studying, from school systems to personal tools.</p>
        </header>

        {orbit ? (
          <ProjectOrbit projects={cardProjects} paused={Boolean(selected)} onOpen={openDetails} onFail={() => setOrbit(false)} />
        ) : (
          <div className="project-grid">
            {cardProjects.map((project) => (
              <ProjectCard key={project.id} project={project} onOpen={openDetails} />
            ))}
          </div>
        )}

        {extraProjects.length > 0 && (
          <>
            {expanded && (
              <ul className="project-list" ref={listRef}>
                {extraProjects.map((project) => (
                  <ProjectRow key={project.name} {...project} extra />
                ))}
              </ul>
            )}
            <button
              type="button"
              className="btn project-more"
              onClick={() => setExpanded((open) => !open)}
              aria-expanded={expanded}
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          </>
        )}

        {/* Clicking the dimmed area outside the panel closes it, like Esc does. */}
        <dialog
          ref={dialogRef}
          className="project-dialog"
          aria-label={selected ? `${selected.name} details` : undefined}
          data-lenis-prevent
          onCancel={(event) => { event.preventDefault(); closeDetails(); }}
          // Covers a close the browser forces itself, e.g. pressing Esc twice quickly.
          onClose={() => { if (!dialogRef.current.open) setSelected(null); }}
          onClick={(event) => { if (event.target === event.currentTarget) closeDetails(); }}
        >
          {selected && <ProjectDetails project={selected} onClose={closeDetails} />}
        </dialog>
      </div>
    </section>
  );
}
