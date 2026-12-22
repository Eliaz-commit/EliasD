// Scroll timeline of the opening scene. Distances are in screens scrolled: 1 = one full screen.

export const TIMELINE = {
  open: [0, 0.85], // the first page parts in the middle, the tech stack is behind it
  techStack: 1.05, // where "#tech-stack" links land
  openTech: [1.35, 2.15], // the tech stack parts, the wheel of projects is behind it
  rollAway: [2.5, 3.3], // the wheel rolls off to the left
  close: [2.8, 3.4], // the two halves of the first project meet
  firstProject: 3.4,
  perProject: 1,
};

const CHANGE = 0.32; // how much of a project's scroll, either side of the change, the halves move for

export const TAU = Math.PI * 2;

/** 0 to 1 across a [start, end] range, easing in and out. */
export function eased(value, [start, end]) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

/** Which project is on screen: 0, 1, 2..., with fractions in between and -1 before the first. */
export function projectAt(scrolled, count) {
  const position = (scrolled - TIMELINE.firstProject) / TIMELINE.perProject;
  let project = eased(scrolled, TIMELINE.close) - 1;
  for (let next = 1; next < count; next++) project += eased(position, [next - CHANGE, next + CHANGE]);
  return project;
}

export function wheelSize(width, height) {
  return width < 768
    ? { radius: width * 0.35, card: width * 0.3 }
    : { radius: Math.min(height * 0.36, width * 0.3), card: Math.min(height * 0.31, width * 0.26) };
}
