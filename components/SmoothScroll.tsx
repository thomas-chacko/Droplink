'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const isShellRoute = pathname.startsWith('/dashboard') || pathname.startsWith('/admin');
    const isCoarsePointer =
      typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

    // On mobile touchscreens, native momentum scrolling is faster and smoother than JS smooth wheel.
    if (!isShellRoute && isCoarsePointer) {
      return;
    }

    let lenis: Lenis | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    const startLenis = (container?: HTMLElement | null) => {
      if (lenis) return;

      const content = container?.firstElementChild as HTMLElement | null;
      lenis =
        container && content
          ? new Lenis({
              wrapper: container,
              content,
              lerp: 0.14,
              smoothWheel: true,
            })
          : new Lenis({
              lerp: 0.14,
              smoothWheel: true,
            });

      if (!isShellRoute) {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.lagSmoothing(0);
      }

      if (container && content && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          lenis?.resize();
        });
        resizeObserver.observe(content);
      }

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
    };

    if (isShellRoute) {
      const container = document.querySelector<HTMLElement>('[data-lenis-container]');
      if (container) {
        startLenis(container);
      } else {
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
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      lenis?.destroy();
    };
  }, [pathname]);

  return null;
}
