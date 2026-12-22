import { useEffect, useRef } from "react";
import { TbX } from "react-icons/tb";
import { getLenis } from "../lib/smoothScroll";

// A project's picture, or its name set large when it has no screenshot yet.
export function ProjectImage({ project, src = project.image, inverted = false }) {
  if (src) return <img src={src} alt="" draggable="false" />;
  return <span className={`project-nameplate${inverted ? " is-inverted" : ""}`} aria-hidden="true">{project.name}</span>;
}

// Native <dialog>: Esc, focus trap and focus return come for free.
export default function ProjectDialog({ project, onClose }) {
  const dialogRef = useRef(null);

  // Open as a modal and pause smooth scrolling behind it.
  useEffect(() => {
    if (!project) return undefined;
    dialogRef.current.showModal();
    dialogRef.current.scrollTop = 0;
    getLenis()?.stop();
    return () => getLenis()?.start();
  }, [project]);

  return (
    <dialog
      ref={dialogRef}
      className="project-dialog"
      aria-label={project ? `${project.name} details` : undefined}
      data-lenis-prevent
      onClose={onClose}
      // Clicking the dimmed area outside the panel closes it, like Esc does.
      onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
    >
      {project && (
        <>
          <button type="button" className="project-dialog-close" onClick={() => dialogRef.current.close()} aria-label="Close" autoFocus>
            <TbX aria-hidden="true" />
          </button>
          <div className="project-dialog-media"><ProjectImage project={project} /></div>
          <div className="project-dialog-body">
            <p className="meta">{project.year} / {project.category}</p>
            <h3>{project.name}</h3>
            <p className="project-dialog-text">{project.longDescription}</p>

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
              <div className="project-links">
                {project.hasLiveDemo && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">Live demo <span aria-hidden="true">↗</span></a>
                )}
                {project.hasCode && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn">View code <span aria-hidden="true">↗</span></a>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
