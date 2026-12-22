import { personalInfo } from "../data/personal";
import { appLayers, dataRows, logicRules } from "../data/layers";

// The three sheets of the app. Decorative: the captions beside them say the same thing in words.
function AppStack() {
  return (
    <div className="stack-view" aria-hidden="true">
      <div className="stack">
        <div className="sheet sheet-data">
          <p className="sheet-title">tasks</p>
          {dataRows.map(([task, category, due]) => (
            <p key={task} className="sheet-row"><span>{task}</span><span>{category}</span><span>{due}</span></p>
          ))}
        </div>
        <div className="sheet sheet-logic">
          {logicRules.map(([when, then]) => (
            <p key={when} className="sheet-rule"><span>{when}</span><i /><span>{then}</span></p>
          ))}
        </div>
        <div className="sheet sheet-interface">
          <img src="/tala.png" alt="" width="1440" height="900" fetchPriority="high" />
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero-stage">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-content section-container">
          <div className="hero-intro">
            <p className="hero-eyebrow label">Open to internships</p>
            <h1 id="hero-title">I build web apps <span>for people.</span></h1>
            <p className="hero-summary"><span className="hero-welcome">Welcome to my portfolio!</span> I’m {personalInfo.name}, an IT student in Manila working across React, Laravel, and MySQL.</p>
            <div className="hero-actions">
              <a href="#projects" className="btn btn-primary">View projects</a>
              <a href="#contact" className="btn">Get in touch</a>
            </div>
          </div>

          <AppStack />

          <ol className="layer-captions" aria-label="How TALA, one of my group projects, is built">
            {appLayers.map(({ id, tag, title, text, tools }) => (
              <li key={id} className="layer-caption">
                <p className="layer-tag">{tag}</p>
                <h2>{title}</h2>
                <p className="layer-text">{text}</p>
                <p className="meta">TALA, group project / {tools}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
