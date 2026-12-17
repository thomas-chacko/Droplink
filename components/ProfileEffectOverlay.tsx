'use client';

import type { CSSProperties } from 'react';
import type { BackgroundEffectKey } from '@/lib/theme-presets';

interface ParticleSpec {
  left: string;
  top?: string;
  size: number;
  duration: number;
  delay: number;
  sway: number;
}

// Deterministic, sparse particle set (14 max) for smooth, lightweight rendering.
const FALL_PARTICLES: ParticleSpec[] = [
  { left: '6%', size: 11, duration: 9.5, delay: -2.1, sway: 22 },
  { left: '14%', size: 14, duration: 11.2, delay: -6.4, sway: -26 },
  { left: '23%', size: 10, duration: 8.8, delay: -1.0, sway: 18 },
  { left: '31%', size: 13, duration: 12.0, delay: -8.2, sway: -20 },
  { left: '40%', size: 9, duration: 10.1, delay: -4.5, sway: 25 },
  { left: '49%', size: 14, duration: 11.8, delay: -9.7, sway: -24 },
  { left: '57%', size: 11, duration: 9.2, delay: -3.2, sway: 20 },
  { left: '66%', size: 13, duration: 10.8, delay: -7.1, sway: -18 },
  { left: '74%', size: 10, duration: 8.6, delay: -0.6, sway: 24 },
  { left: '82%', size: 14, duration: 12.4, delay: -5.3, sway: -22 },
  { left: '90%', size: 11, duration: 9.9, delay: -3.9, sway: 16 },
  { left: '95%', size: 9, duration: 11.0, delay: -8.8, sway: -18 },
  { left: '27%', size: 12, duration: 10.6, delay: -10.2, sway: 20 },
  { left: '61%', size: 10, duration: 9.7, delay: -5.9, sway: -20 },
];

const AMBIENT_POINTS: ParticleSpec[] = [
  { left: '10%', top: '16%', size: 4, duration: 4.2, delay: -0.5, sway: 16 },
  { left: '20%', top: '72%', size: 5, duration: 5.1, delay: -2.1, sway: -18 },
  { left: '29%', top: '34%', size: 3, duration: 3.8, delay: -1.4, sway: 14 },
  { left: '38%', top: '82%', size: 5, duration: 4.9, delay: -3.3, sway: -14 },
  { left: '48%', top: '22%', size: 4, duration: 5.4, delay: -0.8, sway: 20 },
  { left: '56%', top: '58%', size: 6, duration: 4.6, delay: -2.9, sway: -16 },
  { left: '65%', top: '14%', size: 3, duration: 3.9, delay: -1.9, sway: 12 },
  { left: '72%', top: '44%', size: 5, duration: 5.0, delay: -4.0, sway: -20 },
  { left: '81%', top: '76%', size: 4, duration: 4.4, delay: -1.2, sway: 16 },
  { left: '89%', top: '28%', size: 5, duration: 5.3, delay: -3.1, sway: -15 },
  { left: '15%', top: '48%', size: 4, duration: 4.7, delay: -2.6, sway: 14 },
  { left: '84%', top: '60%', size: 3, duration: 4.1, delay: -0.4, sway: -12 },
  { left: '44%', top: '46%', size: 4, duration: 5.6, delay: -3.8, sway: 18 },
  { left: '62%', top: '86%', size: 5, duration: 4.5, delay: -1.7, sway: -16 },
];

export default function ProfileEffectOverlay({
  effect,
  isLightBg = false,
}: {
  effect?: BackgroundEffectKey;
  isLightBg?: boolean;
}) {
  if (!effect || effect === 'none') return null;

  if (effect === 'sakura') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {FALL_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="dl-effect-particle absolute"
            style={
              {
                left: p.left,
                width: `${p.size}px`,
                height: `${Math.round(p.size * 0.72)}px`,
                borderRadius: '80% 0 80% 0',
                background:
                  i % 2 === 0
                    ? 'linear-gradient(135deg, #fbcfe8 0%, #f472b6 100%)'
                    : 'linear-gradient(135deg, #fce7f3 0%, #f9a8d4 100%)',
                boxShadow: '0 2px 6px rgba(244, 114, 182, 0.25)',
                animation: `dl-fall-sway ${p.duration}s linear ${p.delay}s infinite`,
                '--dl-sway': `${p.sway}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  if (effect === 'snow') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {FALL_PARTICLES.map((p, i) => (
          <span
            key={i}
            className="dl-effect-particle absolute rounded-full"
            style={
              {
                left: p.left,
                width: `${Math.max(4, Math.round(p.size * 0.55))}px`,
                height: `${Math.max(4, Math.round(p.size * 0.55))}px`,
                backgroundColor: isLightBg ? 'rgba(148, 163, 184, 0.55)' : 'rgba(255, 255, 255, 0.78)',
                boxShadow: isLightBg ? 'none' : '0 0 8px rgba(255, 255, 255, 0.45)',
                animation: `dl-fall-sway ${p.duration + 1.5}s linear ${p.delay}s infinite`,
                '--dl-sway': `${p.sway * 0.7}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  if (effect === 'bokeh') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {FALL_PARTICLES.slice(0, 10).map((p, i) => {
          const diameter = p.size * 2.6;
          return (
            <span
              key={i}
              className="dl-effect-particle absolute rounded-full"
              style={
                {
                  left: p.left,
                  width: `${diameter}px`,
                  height: `${diameter}px`,
                  backgroundColor: isLightBg
                    ? 'rgba(59, 130, 246, 0.14)'
                    : 'rgba(255, 255, 255, 0.14)',
                  border: isLightBg
                    ? '1px solid rgba(59, 130, 246, 0.2)'
                    : '1px solid rgba(255, 255, 255, 0.22)',
                  animation: `dl-float-up ${p.duration + 3}s linear ${p.delay}s infinite`,
                  '--dl-sway': `${p.sway * 0.6}px`,
                } as CSSProperties
              }
            />
          );
        })}
      </div>
    );
  }

  if (effect === 'fireflies') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
        {AMBIENT_POINTS.map((p, i) => (
          <span
            key={i}
            className="dl-effect-particle absolute rounded-full"
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size + 1}px`,
                height: `${p.size + 1}px`,
                backgroundColor: isLightBg ? '#f59e0b' : '#fde68a',
                boxShadow: isLightBg
                  ? '0 0 10px rgba(245, 158, 11, 0.6)'
                  : '0 0 12px rgba(253, 224, 71, 0.85)',
                animation: `dl-firefly ${p.duration}s ease-in-out ${p.delay}s infinite`,
                '--dl-sway': `${p.sway}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    );
  }

  // 'stars'
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]" aria-hidden="true">
      {AMBIENT_POINTS.map((p, i) => (
        <span
          key={i}
          className="dl-effect-particle absolute rounded-full"
          style={{
            left: p.left,
            top: p.top,
            width: `${Math.max(2, p.size - 1)}px`,
            height: `${Math.max(2, p.size - 1)}px`,
            backgroundColor: isLightBg ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255, 255, 255, 0.9)',
            boxShadow: isLightBg ? 'none' : '0 0 8px rgba(255, 255, 255, 0.7)',
            animation: `dl-twinkle ${p.duration}s ease-in-out ${p.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
