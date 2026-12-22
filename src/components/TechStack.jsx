import { skills } from "../data/skills";
import { skillIcons } from "../lib/skillIcons";

// Rendered four times so half the track is always wider than the screen; the animation slides it
// by exactly half, which makes the loop seamless.
const COPIES = 4;

/** One small looping line at the bottom of the first page. */
export default function TechStack() {
  return (
    <section className="tech-strip" aria-labelledby="tech-stack-title">
      <h2 id="tech-stack-title" className="tech-label">Tech stack</h2>
      <div className="tech-row">
        <div className="tech-track">
          {Array.from({ length: COPIES }, (_, copy) => (
            <ul className="tech-group" key={copy} aria-hidden={copy > 0 || undefined}>
              {skills.map(({ name, icon }) => {
                const Icon = skillIcons[icon];
                return <li className="tech-item" key={name}>{Icon && <Icon aria-hidden="true" />}{name}</li>;
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
