"use client";

import { useEffect, useRef } from "react";

/** Glows B/N suaves detrás del hero. Se pausan con la pestaña oculta. */
export function AnimatedBackdrop() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      el.dataset.paused = document.hidden ? "true" : "false";
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  return (
    <div ref={ref} className="ws-backdrop" aria-hidden="true">
      <span className="ws-backdrop-blob ws-backdrop-a" />
      <span className="ws-backdrop-blob ws-backdrop-b" />
      <span className="ws-backdrop-blob ws-backdrop-c" />
    </div>
  );
}
