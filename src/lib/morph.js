// Shared-element transition: `from` appears to turn into another element.
//
// `update` changes the page and returns the element to end on. The browser's View Transitions
// API animates between the two; its styling is in index.css under "Project details".
// Without browser support, or with reduced motion, the change simply happens.
const NAME = "project-media";

let named = null; // the element carrying the name right now; two at once would cancel the animation

function setNamed(element) {
  if (named) named.style.viewTransitionName = "";
  named = element;
  if (named) named.style.viewTransitionName = NAME;
}

let current = null;

export function morph(from, update) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || reduceMotion) {
    update();
    return;
  }

  setNamed(from);
  const transition = document.startViewTransition(() => {
    setNamed(null);
    setNamed(update());
  });
  current = transition;

  transition.ready.catch(() => {}); // rejects when a newer transition interrupts this one
  transition.finished.finally(() => {
    // A newer transition may already be using the name; leave it alone then.
    if (current === transition) setNamed(null);
  });
}
