'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const container = document.querySelector<HTMLElement>('[data-lenis-container]');
    const content = container?.firstElementChild as HTMLElement | null;

    const lenis =
      container && content
        ? new Lenis({
            wrapper: container,
            content,
            duration: 1.1,
            smoothWheel: true,
          })
        : new Lenis({
            duration: 1.1,
            smoothWheel: true,
          });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [pathname]);

  return null;
}
