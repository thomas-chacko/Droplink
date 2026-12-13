'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function LandingMotion({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !rootRef.current) return;

    const ctx = gsap.context(() => {
      // 1. Hero staggered entrance
      gsap.from('[data-hero-reveal]', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity',
      });

      gsap.from('[data-hero-visual]', {
        x: 28,
        scale: 0.97,
        opacity: 0,
        duration: 0.85,
        delay: 0.1,
        ease: 'power3.out',
        force3D: true,
        clearProps: 'transform,opacity',
      });

      // 2. Linear scroll parallax elements (GPU-accelerated)
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const speed = Number(el.dataset.parallax || '-35');
        gsap.to(el, {
          y: speed,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });

      // 3. Sticky Stacking Cards (100% solid opaque — only subtle scale, zero opacity/transparency)
      const stackCards = gsap.utils.toArray<HTMLElement>('[data-stack-card]');
      stackCards.forEach((card, index) => {
        if (index === stackCards.length - 1) return;
        const nextCard = stackCards[index + 1];

        gsap.to(card, {
          scale: 0.96,
          ease: 'none',
          scrollTrigger: {
            trigger: nextCard,
            start: 'top 65%',
            end: 'top 25%',
            scrub: true,
          },
        });
      });

      // 4. Creative 3-Step Directional Entrance (Left -> Pop Center -> Right)
      gsap.utils.toArray<HTMLElement>('[data-step-dir]').forEach((el) => {
        const dir = el.dataset.stepDir;
        const fromVars: gsap.TweenVars =
          dir === 'left'
            ? { x: -48, opacity: 0 }
            : dir === 'right'
              ? { x: 48, opacity: 0 }
              : { y: 40, scale: 0.94, opacity: 0 };

        gsap.from(el, {
          ...fromVars,
          duration: 0.8,
          ease: dir === 'center' ? 'back.out(1.4)' : 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // 5. Directional slide-in reveals
      gsap.utils.toArray<HTMLElement>('[data-slide-left]').forEach((el) => {
        gsap.from(el, {
          x: -36,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });

      gsap.utils.toArray<HTMLElement>('[data-slide-right]').forEach((el) => {
        gsap.from(el, {
          x: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });

      // 6. Spring pop-in cards
      gsap.utils.toArray<HTMLElement>('[data-pop-group]').forEach((group) => {
        const items = group.querySelectorAll('[data-pop-item]');
        if (!items.length) return;

        gsap.from(items, {
          y: 30,
          scale: 0.94,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'back.out(1.35)',
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 85%',
            once: true,
          },
        });
      });

      // 7. Standard stagger reveals
      gsap.utils.toArray<HTMLElement>('[data-reveal-group]').forEach((group) => {
        const items = group.querySelectorAll('[data-reveal-item]');
        if (!items.length) return;

        gsap.from(items, {
          y: 22,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power2.out',
          force3D: true,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // 8. Animated count-up metrics on scroll
      gsap.utils.toArray<HTMLElement>('[data-counter]').forEach((el) => {
        const target = Number(el.dataset.counter || '0');
        const suffix = el.dataset.suffix || '';
        const obj = { val: 0 };

        gsap.to(obj, {
          val: target,
          duration: 1.25,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val).toLocaleString()}${suffix}`;
          },
        });
      });

      // 9. Infinite horizontal marquee strip
      gsap.utils.toArray<HTMLElement>('[data-marquee-track]').forEach((track) => {
        gsap.to(track, {
          xPercent: -50,
          repeat: -1,
          duration: 28,
          ease: 'none',
          force3D: true,
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
