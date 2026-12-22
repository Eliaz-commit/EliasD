// Page-to-page transition, the same split as the opening scene: over the page before, one half in
// this page's colour rises while the other drops, until they meet. Moved in useScrollAnimations.
// `edged` draws their leading edge, for when both pages are the same colour.
export default function PageWipe({ edged = false }) {
  return (
    <div className={`page-wipe${edged ? " is-edged" : ""}`} aria-hidden="true">
      <span className="page-wipe-rise" />
      <span className="page-wipe-drop" />
    </div>
  );
}
