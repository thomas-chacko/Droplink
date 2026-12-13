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
          return <Star key={index} className="w-5 h-5 fill-yellow-400 text-yellow-400" />;
        }

        if (isHalf) {
          return (
            <span key={index} className="relative inline-block w-5 h-5">
              <Star className="w-5 h-5 text-white/25" />
              <span className="absolute inset-0 overflow-hidden w-1/2">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
              </span>
            </span>
          );
        }

        return <Star key={index} className="w-5 h-5 text-white/25" />;
      })}
      <span className="ml-1.5 text-xs font-semibold text-yellow-300">{rating.toFixed(1)}</span>
    </div>
  );
}

export default function TestimonialsSection() {
  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-12 py-8 md:py-10">
      <div className="text-center mb-12 sm:mb-16">
        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
          Loved by <span className="text-yellow-400">creators</span> worldwide
        </h2>
        <p className="text-xl text-blue-200 max-w-2xl mx-auto">
          Honest feedback from creators, developers, and small businesses using Droplink
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.name}
            className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-[1.02]"
          >
            <RatingStars rating={testimonial.rating} />

            <p className="text-white text-base sm:text-lg mb-6 leading-relaxed">
              &ldquo;{testimonial.content}&rdquo;
            </p>

            <div className="flex items-center gap-4">
              {/* Avatars are external DiceBear SVGs; next/image would need a remotePatterns entry for them. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={testimonial.image}
                alt={`${testimonial.name}, ${testimonial.role} using Droplink`}
                className="w-12 h-12 rounded-full bg-white/20"
              />
              <div>
                <h4 className="text-white font-semibold">{testimonial.name}</h4>
                <p className="text-blue-200 text-sm">{testimonial.role}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Stats Section */}
      <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
        <div>
          <div className="text-4xl md:text-5xl font-bold text-yellow-400 mb-2">1,000+</div>
          <div className="text-blue-200">Active Users</div>
        </div>
        <div>
          <div className="text-4xl md:text-5xl font-bold text-yellow-400 mb-2">5,000+</div>
          <div className="text-blue-200">Links Created</div>
        </div>
        <div>
          <div className="text-4xl md:text-5xl font-bold text-yellow-400 mb-2">99%</div>
          <div className="text-blue-200">Satisfaction Rate</div>
        </div>
        <div>
          <div className="text-4xl md:text-5xl font-bold text-yellow-400 mb-2">24/7</div>
          <div className="text-blue-200">Support</div>
        </div>
      </div>
    </section>
  );
}
