import { skills } from "../data/skills";
import { skillIcons } from "../lib/skillIcons";

// Each row is rendered four times so half the track is always wider than the screen;
// the animation slides it by exactly half, which makes the loop seamless.
const COPIES = 4;

function SkillRow({ items, reverse = false }) {
  return (
    <div className={`tech-row${reverse ? " is-reversed" : ""}`}>
      <div className="tech-track">
        {Array.from({ length: COPIES }, (_, copy) => (
          <ul className="tech-group" key={copy} aria-hidden={copy > 0 || undefined}>
            {items.map(({ name, icon }) => {
              const Icon = skillIcons[icon];
              return (
                <li className="tech-chip" key={name}>
                  {Icon && <Icon aria-hidden="true" />}
                  {name}
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </div>
  );
}

// Two halves, like every page in the opening scene, so Showcase.jsx can part them.
export default function TechStack() {
  const splitAt = Math.ceil(skills.length / 2);

  return (
    <section className="tech-stack" aria-labelledby="tech-stack-title">
      <div className="tech-half is-top">
        <h2 id="tech-stack-title" className="section-title">Tech stack</h2>
        <SkillRow items={skills.slice(0, splitAt)} />
      </div>
      <div className="tech-half is-bottom">
        <SkillRow items={skills.slice(splitAt)} reverse />
      </div>
    </section>
  );
}
