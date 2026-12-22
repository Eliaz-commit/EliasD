import { useEffect, useRef, useState } from "react";
import { personalInfo } from "../data/personal";
import { skillRings } from "../data/skills";
import Orbit from "./Orbit";

// Which ring the scroll position is on: -1 for the opening screen, then 0, 1, 2.
function useShownRing(sectionRef) {
  const [shown, setShown] = useState(-1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const update = () => {
      const { top, height } = sectionRef.current.getBoundingClientRect();
      const progress = -top / (height - window.innerHeight);
      const step = Math.floor((progress - 0.14) / 0.28);
      setShown(Math.max(-1, Math.min(skillRings.length - 1, step)));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [sectionRef]);

  return shown;
}

export default function Hero() {
  const sectionRef = useRef(null);
  const shown = useShownRing(sectionRef);

  return (
    <section id="home" className="hero" aria-labelledby="hero-title" ref={sectionRef}>
      <div className="hero-stage">
        <div className="hero-grid" aria-hidden="true" />
        <Orbit active={shown} />
        <div className="hero-content section-container">
          <div className={`hero-intro${shown === -1 ? "" : " is-away"}`}>
            <p className="hero-eyebrow label">Open to internships</p>
            <h1 id="hero-title">I build web apps <span>for people.</span></h1>
            <p className="hero-summary"><span className="hero-welcome">Welcome to my portfolio!</span> I’m {personalInfo.name}, an IT student in Manila working across React, Laravel, and MySQL.</p>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary">View projects</a>
              <a href="#contact" className="btn">Get in touch</a>
            </div>
          </div>

          <ol className="ring-captions" aria-label="My tech stack">
            {skillRings.map(({ id, title, text, skills }, i) => (
              <li key={id} className={`ring-caption${shown === i ? " is-shown" : ""}`}>
                <h2>{title}</h2>
                <p className="ring-text">{text}</p>
                <p className="ring-skills">{skills.map(({ name }) => name).join(", ")}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
