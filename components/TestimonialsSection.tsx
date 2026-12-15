import { Star } from 'lucide-react';

const testimonials = [
  {
    name: 'Arjun Menon',
    role: 'UI/UX Designer',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun',
    content:
      'Switched from a monthly bio-link tool to Droplink’s one-time Pro plan. Setup took 5 minutes and my portfolio links load super fast.',
    rating: 5,
  },
  {
    name: 'Sarah Johnson',
    role: 'Content Creator',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    content:
      'Love being able to upload a custom background image with the shadow overlay so my links stay readable on mobile.',
    rating: 4.5,
  },
  {
    name: 'Rohan Kulkarni',
    role: 'Indie Developer',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan',
    content:
      'Clean dashboard without clutter. Having country, browser, and link click timestamps in one place is really helpful.',
    rating: 4,
  },
  {
    name: 'Maya Patel',
    role: 'Freelance Photographer',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maya',
    content:
      'The built-in QR code on my profile page made sharing my booking links at local events effortless. Worth every rupee.',
    rating: 5,
  },
  {
    name: 'Daniel Brooks',
    role: 'Podcast Host',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Daniel',
    content:
      'Link scheduling is great for episode drops and limited promos. Would love even more font choices in future updates!',
    rating: 4.5,
  },
  {
    name: 'Nadia Al-Mansoor',
    role: 'Small Business Owner',
    image: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Nadia',
    content:
      'Simple, reliable, and no annoying monthly bills. All my Instagram, WhatsApp, and store links live in one place now.',
    rating: 4,
  },
];

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1 mb-4" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((index) => {
        const isFull = rating >= index;
        const isHalf = !isFull && rating >= index - 0.5;

        if (isFull) {
          return <Star key={index} className="w-4 h-4 fill-brand-accent text-brand-accent" />;
        }

        if (isHalf) {
          return (
            <span key={index} className="relative inline-block w-4 h-4">
              <Star className="w-4 h-4 text-border-subtle" />
              <span className="absolute inset-0 overflow-hidden w-1/2">
                <Star className="w-4 h-4 fill-brand-accent text-brand-accent" />
              </span>
            </span>
          );
        }

        return <Star key={index} className="w-4 h-4 text-border-subtle" />;
      })}
      <span className="ml-1.5 text-xs font-semibold text-text-muted">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section
      data-reveal-group
      className="container mx-auto px-4 sm:px-6 lg:px-12 py-16 md:py-24 border-t border-border-subtle"
    >
      <div data-reveal-item className="text-center mb-12 sm:mb-16 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-accent">
          Social Proof
        </p>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-text-primary tracking-tight">
          Loved by creators worldwide
        </h2>
        <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">
          Honest feedback from creators, developers, and small businesses using Droplink
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {testimonials.map((testimonial) => (
          <article
            key={testimonial.name}
            data-reveal-item
            className="bg-surface-1 hover:bg-surface-2 rounded-2xl p-6 border border-border-subtle transition duration-300 flex flex-col justify-between"
          >
            <div>
              <RatingStars rating={testimonial.rating} />
              <p className="text-text-primary text-sm sm:text-base mb-6 leading-relaxed">
                &ldquo;{testimonial.content}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-3.5 pt-4 border-t border-border-subtle">
              {/* Avatars are external DiceBear SVGs; next/image would need a remotePatterns entry for them. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={testimonial.image}
                alt={`${testimonial.name}, ${testimonial.role} using Droplink`}
                className="w-10 h-10 rounded-full bg-surface-3 shrink-0"
              />
              <div className="min-w-0">
                <h4 className="text-sm text-text-primary font-semibold truncate">{testimonial.name}</h4>
                <p className="text-text-muted text-xs truncate">{testimonial.role}</p>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Animated Count-Up Stats */}
      <div
        data-reveal-item
        className="mt-16 rounded-2xl bg-surface-1 border border-border-subtle p-6 sm:p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
      >
        <div>
          <div data-counter="1000" data-suffix="+" className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">
            1,000+
          </div>
          <div className="text-text-muted text-xs sm:text-sm mt-1">Active Users</div>
        </div>
        <div>
          <div data-counter="5000" data-suffix="+" className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">
            5,000+
          </div>
          <div className="text-text-muted text-xs sm:text-sm mt-1">Links Created</div>
        </div>
        <div>
          <div data-counter="99" data-suffix="%" className="text-3xl sm:text-4xl font-bold text-brand-accent tracking-tight">
            99%
          </div>
          <div className="text-text-muted text-xs sm:text-sm mt-1">Satisfaction Rate</div>
        </div>
        <div>
          <div className="text-3xl sm:text-4xl font-bold text-text-primary tracking-tight">24/7</div>
          <div className="text-text-muted text-xs sm:text-sm mt-1">Support</div>
        </div>
      </div>
    </section>
  );
}
