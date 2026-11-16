/**
 * One reference frame. Desktop children live in a 1440×900 stage that scales
 * to the viewport. `mobile` is a separate tree, shown only below 900px, so the
 * desktop calque is not restyled.
 */
export function Stage({
  id,
  children,
  mobile,
}: {
  id?: string;
  children: React.ReactNode;
  mobile?: React.ReactNode;
}) {
  return (
    <section id={id} className="lp-screen">
      <div className="lp-fit">
        <div className="lp-stage">{children}</div>
      </div>
      {mobile ? <div className="lp-mobile">{mobile}</div> : null}
    </section>
  );
}
