import { useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { startSmoothScroll } from "../lib/smoothScroll";

gsap.registerPlugin(ScrollTrigger, SplitText);

const EASE = "expo.out";

// Reveal animations play once, the first time something scrolls into view, and then stay put.
// (Replaying them every time made content vanish and reappear while reading.)
const ONCE = { once: true };

function splitLines(target, vars) {
  return SplitText.create(target, {
    type: "lines",
    mask: "lines",
    linesClass: "split-line",
    autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: 1.1, stagger: 0.09, ease: EASE, ...vars }),
  });
}

function splitWords(target, vars) {
  return SplitText.create(target, {
    type: "words",
    autoSplit: true,
    onSplit: (self) => gsap.from(self.words, { opacity: 0, y: 14, duration: 0.8, stagger: 0.018, ease: EASE, ...vars }),
  });
}

function animatePages() {
  gsap.utils.toArray(".page-section").forEach((page) => {
    // Columns climb while this page scrolls in, each set at its own pace.
    const sets = page.querySelectorAll(".page-wipe-set");
    sets.forEach((set, i) => {
      // With a flash set, it goes first and the page's own colour follows.
      const start = sets.length > 1 && i > 0 ? "top 72%" : "top bottom";
      const end = sets.length > 1 && i === 0 ? "top 62%" : "top 30%";
      gsap.fromTo(set.children, { scaleY: 0 }, {
        scaleY: 1, ease: "none", stagger: { each: 0.05, from: "random" },
        scrollTrigger: { trigger: page, start, end, scrub: 0.4 },
      });
    });

    // The page being covered lags behind, so the next one slides over it.
    const covered = page.previousElementSibling?.querySelector(":scope > .section-container");
    if (covered) {
      gsap.fromTo(covered, { y: 0 }, {
        y: () => window.innerHeight * 0.4, ease: "none",
        scrollTrigger: { trigger: page, start: "top bottom", end: "top top", scrub: true, invalidateOnRefresh: true },
      });
    }
  });
}

function animateText() {
  gsap.utils.toArray(".section-title").forEach((title) => {
    splitLines(title, { scrollTrigger: { trigger: title, start: "top 88%", ...ONCE } });
  });

  gsap.utils.toArray(".section-lede").forEach((lede) => {
    splitWords(lede, { delay: 0.15, scrollTrigger: { trigger: lede, start: "top 90%", ...ONCE } });
  });

  // About statement: words brighten as you scroll through it, and stay bright afterwards.
  gsap.utils.toArray(".about-lede").forEach((lede) => {
    SplitText.create(lede, {
      type: "words",
      autoSplit: true,
      onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.16 }, {
        opacity: 1,
        stagger: 0.1,
        ease: "none",
        scrollTrigger: { trigger: lede, start: "top 82%", end: "bottom 50%", scrub: true, ...ONCE },
      }),
    });
  });
}

function animateLayout() {
  // Timeline: the line fills as you read down and each dot lights up as the line reaches it.
  // The line runs from the first dot to the last, and the dots are lit from the line's own
  // position, so they stay in step. It follows the scroll both ways on purpose; it shows where you are.
  gsap.utils.toArray(".timeline-wrap").forEach((wrap) => {
    const line = wrap.querySelector(".timeline-progress");
    const items = gsap.utils.toArray(".timeline-item", wrap);
    const dotY = parseFloat(getComputedStyle(wrap).getPropertyValue("--dot-y"));
    let dots = []; // each dot's centre, measured from the top of the timeline
    let length = 0;

    const measure = () => {
      const top = wrap.getBoundingClientRect().top;
      dots = items.map((item) => item.querySelector(".timeline-body").getBoundingClientRect().top - top + dotY);
      length = dots[dots.length - 1] - dots[0];
      line.style.height = `${length}px`;
    };

    const update = () => {
      // How far down the timeline the reading line (65% down the screen) has reached.
      const reach = window.innerHeight * 0.65 - wrap.getBoundingClientRect().top;
      const filled = gsap.utils.clamp(0, length, reach - dots[0]);
      line.style.transform = `scaleY(${length ? filled / length : 0})`;
      items.forEach((item, i) => item.classList.toggle("is-passed", reach >= dots[i]));
    };

    ScrollTrigger.create({
      trigger: wrap, start: "top bottom", end: "bottom top",
      onUpdate: update,
      onRefresh: () => { measure(); update(); },
    });
  });

  // Containers whose children enter one after another.
  gsap.utils.toArray("[data-stagger]").forEach((container) => {
    gsap.from(container.children, {
      opacity: 0, y: 24, duration: 0.9, stagger: 0.08, ease: EASE,
      scrollTrigger: { trigger: container, start: "top 88%", ...ONCE },
    });
  });

  // Single blocks.
  gsap.set(".reveal", { opacity: 0, y: 28 });
  ScrollTrigger.batch(".reveal", {
    start: "top 90%",
    once: true,
    onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, stagger: 0.1, ease: EASE, overwrite: true }),
  });
}

export function useScrollAnimations() {
  // Layout effect so starting states are applied before the first paint (no flash of visible content).
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const stopSmoothScroll = startSmoothScroll();

      animatePages();
      animateText();
      animateLayout();

      // Web fonts change line lengths and page height, so re-measure once they're in.
      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return stopSmoothScroll;
    });

    return () => mm.revert();
  }, []);
}
