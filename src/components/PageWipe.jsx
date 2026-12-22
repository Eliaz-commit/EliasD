// Page-to-page transition: columns in the next page's colour climb over the page before it.
// Grown by scroll in useScrollAnimations. `flash` sends a contrasting set up first, for when
// both pages are the same colour.
const HEIGHTS = [38, 62, 46, 78, 54, 70, 42];

export default function PageWipe({ flash = false }) {
  return (
    <div className="page-wipe" aria-hidden="true">
      {(flash ? ["is-flash", ""] : [""]).map((kind) => (
        <div key={kind} className={`page-wipe-set ${kind}`}>
          {HEIGHTS.map((height, i) => <span key={i} style={{ height: `${height + (kind ? 16 : 0)}svh` }} />)}
        </div>
      ))}
    </div>
  );
}
