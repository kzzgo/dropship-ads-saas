/**
 * One reference frame: a 1440×900 stage, scaled uniformly to the viewport.
 * Coordinates in the children are the spec's final pixels (nav at the top,
 * content vertically placed for a 900px section).
 */
export function Stage({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="lp-screen">
      <div className="lp-fit">
        <div className="lp-stage">{children}</div>
      </div>
    </section>
  );
}
