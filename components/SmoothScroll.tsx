'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const isShellRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/admin');
    let lenis: Lenis | null = null;
    let rafId = 0;
    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    const startLenis = (container?: HTMLElement | null) => {
      if (lenis) return;

      const content = container?.firstElementChild as HTMLElement | null;
      lenis =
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

      if (container && content && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          lenis?.resize();
        });
        resizeObserver.observe(content);
      }

      const raf = (time: number) => {
        lenis?.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    };

    if (isShellRoute) {
      const container = document.querySelector<HTMLElement>('[data-lenis-container]');
      if (container) {
        startLenis(container);
      } else {
        // Wait for RequireAuth to finish initializing and mount [data-lenis-container].
        mutationObserver = new MutationObserver(() => {
          const found = document.querySelector<HTMLElement>('[data-lenis-container]');
          if (found) {
            mutationObserver?.disconnect();
            mutationObserver = null;
            startLenis(found);
          }
        });
        mutationObserver.observe(document.body, { childList: true, subtree: true });
      }
    } else {
      startLenis();
    }

    return () => {
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
      cancelAnimationFrame(rafId);
      lenis?.destroy();
    };
  }, [pathname]);

  return null;
}
