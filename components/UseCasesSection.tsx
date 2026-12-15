import { Code2, Megaphone, Store } from 'lucide-react';

const USE_CASES = [
  {
    icon: Megaphone,
    title: 'Creators & Influencers',
    description:
      'Turn Instagram, YouTube, and X bio clicks into subscribers, merch sales, and brand inquiries from one clean hub.',
    tag: 'Social Bio',
  },
  {
    icon: Code2,
    title: 'Developers & Designers',
    description:
      'Showcase GitHub repos, live SaaS demos, case studies, and custom SEO metadata with zero clutter.',
    tag: 'Portfolio',
  },
  {
    icon: Store,
    title: 'Businesses & Studios',
    description:
      'Combine WhatsApp booking links, menus, and store catalogs with a downloadable QR code for physical flyers.',
    tag: 'Local & Online',
  },
];

export default function UseCasesSection() {
  return (
    <section
      data-pop-group
      className="bg-bg-alt border-t border-border-subtle"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24">
      <div data-pop-item className="text-center max-w-2xl mx-auto mb-12 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
          Built For Everyone
        </p>
        <h2 className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">
          One platform, endless ways to share
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {USE_CASES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              data-pop-item
              className="rounded-2xl bg-surface-1 hover:bg-surface-2 border border-border-subtle p-6 sm:p-7 transition flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-xl bg-brand/15 border border-brand/30 flex items-center justify-center text-brand-accent">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-surface-2 text-text-muted border border-border-subtle">
                    {item.tag}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-text-primary">{item.title}</h3>
                <p className="text-sm sm:text-base text-text-muted leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      </div>
    </section>
  );
}
