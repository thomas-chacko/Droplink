import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function FinalCtaSection() {
  return (
    <section
      data-pop-group
      className="container mx-auto px-4 sm:px-6 lg:px-12 pb-20 pt-8"
    >
      <div
        data-pop-item
        className="relative overflow-hidden rounded-3xl bg-surface-1 border border-border-subtle p-8 sm:p-12 md:p-16 text-center"
      >
        <div className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-brand/15 blur-[100px]" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight">
            Ready to launch your Droplink?
          </h2>
          <p className="text-base sm:text-lg text-text-muted">
            Claim your custom handle in under 60 seconds. Start free or unlock Lifetime Pro with a
            single payment.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/signup"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-brand text-text-on-brand font-semibold text-sm sm:text-base hover:bg-brand-hover transition"
            >
              Create Your Free Page
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-full bg-surface-2 hover:bg-surface-3 border border-border-subtle text-text-primary font-medium text-sm sm:text-base transition"
            >
              Compare Plans
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
