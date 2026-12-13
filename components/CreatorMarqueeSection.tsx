const PLATFORMS = [
  'Instagram',
  'YouTube',
  'GitHub',
  'WhatsApp',
  'LinkedIn',
  'X / Twitter',
  'Spotify',
  'Behance',
  'Portfolio',
  'Newsletter',
  'Gumroad',
  'Calendly',
];

export default function CreatorMarqueeSection() {
  const repeated = [...PLATFORMS, ...PLATFORMS];

  return (
    <section className="border-y border-white/[0.07] bg-white/[0.015] py-5 overflow-hidden select-none">
      <div className="flex w-max" data-marquee-track>
        {repeated.map((platform, idx) => (
          <div key={`${platform}-${idx}`} className="flex items-center gap-8 px-6">
            <span className="text-xs sm:text-sm font-medium tracking-wide text-zinc-400 hover:text-white transition whitespace-nowrap">
              {platform}
            </span>
            <span className="w-1 h-1 rounded-full bg-zinc-700 shrink-0" />
          </div>
        ))}
      </div>
    </section>
  );
}
