import Link from 'next/link';
import {
  ArrowRight,
  BarChart3,
  Calendar,
  Check,
  GripVertical,
  Image as ImageIcon,
  QrCode,
  Sparkles,
} from 'lucide-react';

const STACK_CARDS = [
  {
    step: '01',
    badge: 'Theme Studio',
    title: 'Custom Background Images & Precision Controls',
    description:
      'Go beyond flat colors. Upload your own photography, dial in dark shadow overlay opacity, and adjust blur so every link button stays crisp and readable.',
    bullets: [
      'Light, Dark, Gradient & Image modes',
      'Live mobile preview before publishing',
      'Custom typography & button shapes',
    ],
    stickyTop: 'top-20 lg:top-24',
    visual: 'theme',
  },
  {
    step: '02',
    badge: 'Smart Links',
    title: 'Drag, Organize & Schedule Launches Automatically',
    description:
      'Reorder links with smooth drag-and-drop, group them under clean section headers, and set exact start and end dates for product drops or limited promos.',
    bullets: [
      'Instant drag-and-drop sorting',
      'Start & end date link scheduling',
      'Click counters & one-tap duplicate',
    ],
    stickyTop: 'top-22 lg:top-28',
    visual: 'links',
  },
  {
    step: '03',
    badge: 'Analytics',
    title: 'Country, Browser & OS Insights Without Cookies',
    description:
      'Know exactly where your audience comes from and which links convert best — with privacy-first tracking that never stores raw IP addresses or cookies.',
    bullets: [
      'Top countries, referrers & CTR',
      'Device, browser & OS breakdown',
      'One-click CSV export on Pro',
    ],
    stickyTop: 'top-24 lg:top-32',
    visual: 'analytics',
  },
  {
    step: '04',
    badge: 'Lifetime Deal',
    title: 'Built-In QR Sharing & One-Time Pro Access',
    description:
      'Every profile includes an instant high-contrast QR code and installable PWA app. Upgrade once to Pro Lifetime and never pay another monthly SaaS bill.',
    bullets: [
      'Downloadable QR code on every profile',
      'Installable PWA for mobile & desktop',
      'Single one-time payment — own Pro forever',
    ],
    stickyTop: 'top-26 lg:top-36',
    visual: 'lifetime',
  },
] as const;

function CardVisual({ kind }: { kind: (typeof STACK_CARDS)[number]['visual'] }) {
  if (kind === 'theme') {
    return (
      <div className="rounded-2xl bg-[#09090B] border border-white/[0.08] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white inline-flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-blue-400" />
            Background Image Studio
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 font-semibold">
            LIVE
          </span>
        </div>
        <div className="h-28 rounded-xl bg-linear-to-br from-zinc-800 via-zinc-900 to-blue-950 border border-white/[0.08] relative overflow-hidden flex items-center justify-center">
          <div className="px-4 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/15 text-xs font-medium text-white">
            Shadow Overlay · 45% · Blur 4px
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-zinc-500 block text-[10px]">Font</span>
            <span className="text-white font-medium">Plus Jakarta Sans</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-zinc-500 block text-[10px]">Buttons</span>
            <span className="text-white font-medium">Rounded Glass</span>
          </div>
        </div>
      </div>
    );
  }

  if (kind === 'links') {
    return (
      <div className="rounded-2xl bg-[#09090B] border border-white/[0.08] p-5 space-y-3">
        {[
          { title: 'Portfolio Website', status: 'Active', clicks: '412', scheduled: false },
          { title: 'Product Launch Drop', status: 'Scheduled', clicks: '189', scheduled: true },
          { title: 'WhatsApp Booking', status: 'Active', clicks: '96', scheduled: false },
        ].map((row) => (
          <div
            key={row.title}
            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <GripVertical className="w-4 h-4 text-zinc-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{row.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  {row.scheduled ? (
                    <span className="text-[10px] text-blue-400 inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Dec 20 – Dec 31
                    </span>
                  ) : (
                    <span className="text-[10px] text-emerald-400">{row.status}</span>
                  )}
                </div>
              </div>
            </div>
            <span className="text-xs font-mono text-zinc-400 shrink-0">{row.clicks} clicks</span>
          </div>
        ))}
      </div>
    );
  }

  if (kind === 'analytics') {
    return (
      <div className="rounded-2xl bg-[#09090B] border border-white/[0.08] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white inline-flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            7-Day Audience Breakdown
          </span>
          <span className="text-xs font-semibold text-emerald-400">42.8% CTR</span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { k: 'Top Country', v: 'India' },
            { k: 'Browser', v: 'Chrome' },
            { k: 'OS', v: 'Android' },
          ].map((stat) => (
            <div key={stat.k} className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
              <p className="text-[10px] text-zinc-500">{stat.k}</p>
              <p className="text-xs font-semibold text-white mt-0.5">{stat.v}</p>
            </div>
          ))}
        </div>
        <div className="flex items-end gap-1.5 h-16 pt-2">
          {[35, 52, 44, 70, 62, 88, 95].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-md bg-linear-to-t from-blue-500/30 to-blue-400"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[#09090B] border border-white/[0.08] p-5 flex flex-col sm:flex-row items-center gap-5">
      <div className="w-24 h-24 rounded-2xl bg-white p-2.5 flex items-center justify-center shrink-0 shadow-lg">
        <QrCode className="w-full h-full text-zinc-950" />
      </div>
      <div className="space-y-2 text-center sm:text-left">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/15 text-blue-300 text-[10px] font-semibold uppercase tracking-wider">
          <Sparkles className="w-3 h-3" />
          One-Time Pro
        </span>
        <p className="text-sm font-bold text-white">Pay Once. Keep Pro Forever.</p>
        <p className="text-xs text-zinc-400 leading-relaxed">
          No recurring bills. Unlock unlimited links, custom images, and analytics for life.
        </p>
      </div>
    </div>
  );
}

export default function StackingShowcaseSection() {
  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24">
      <div data-reveal-group className="max-w-3xl mx-auto text-center mb-12 sm:mb-16 space-y-3">
        <p
          data-reveal-item
          className="text-xs font-semibold uppercase tracking-widest text-blue-400"
        >
          Inside Droplink
        </p>
        <h2
          data-reveal-item
          className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight"
        >
          Everything you need, stacked for speed
        </h2>
        <p data-reveal-item className="text-base sm:text-lg text-zinc-400">
          Scroll through the core studio modules — designed to launch fast and convert visitors.
        </p>
      </div>

      {/* Sticky Stacking Cards (Active on Mobile, Tablet & Desktop; 100% solid opaque) */}
      <div className="space-y-6 sm:space-y-8">
        {STACK_CARDS.map((card, index) => (
          <div
            key={card.step}
            data-stack-card
            style={{ zIndex: 10 + index }}
            className={`sticky ${card.stickyTop} rounded-2xl sm:rounded-3xl bg-[#111318] border border-white/[0.1] p-5 sm:p-8 md:p-12 shadow-lg overflow-hidden`}
          >
            <div className="relative grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-semibold text-blue-400 px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20">
                    {card.step}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                    {card.badge}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug">
                  {card.title}
                </h3>

                <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                  {card.description}
                </p>

                <ul className="space-y-2 pt-1">
                  {card.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-center gap-2.5 text-sm text-zinc-200">
                      <Check className="w-4 h-4 text-blue-400 shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="lg:col-span-6">
                <CardVisual kind={card.visual} />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center mt-12">
        <Link
          href="/signup"
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-zinc-950 font-semibold text-sm sm:text-base hover:bg-zinc-200 transition"
        >
          Try the Studio Free
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </section>
  );
}
