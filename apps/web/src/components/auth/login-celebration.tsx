"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { consumeLoginCelebration } from "@/lib/login-celebration";

const COLORS = ["#C8F54A", "#8FCE00", "#E8FF8A"];

/** Lanza confeti una sola vez tras un login correcto y limpia flag + ?welcome. */
export function LoginCelebration() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let storage: Storage | null = null;
    try {
      storage = window.sessionStorage;
    } catch {
      storage = null;
    }
    const { celebrate, cleanedSearch } = consumeLoginCelebration(
      storage,
      window.location.search,
    );
    if (cleanedSearch !== null) {
      router.replace(`${pathname}${cleanedSearch}${window.location.hash}`, {
        scroll: false,
      });
    }
    if (!celebrate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    void import("canvas-confetti").then(({ default: confetti }) => {
      const shot = (angle: number, x: number) =>
        confetti({
          particleCount: 60,
          angle,
          spread: 62,
          startVelocity: 55,
          origin: { x, y: 0.75 },
          colors: COLORS,
          disableForReducedMotion: true,
          zIndex: 100,
        });
      shot(60, 0);
      shot(120, 1);
    });
    // solo al montar: el flag se consume una vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
