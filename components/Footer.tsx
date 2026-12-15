import Link from 'next/link';
import Image from 'next/image';
import { Twitter, Instagram, Linkedin, Youtube, Mail } from 'lucide-react';
import LogoImage from '@/public/images/logoImage.png';

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-bg-alt">
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-12">
        <div className="mb-10">
          <Link href="/" className="inline-block mb-4">
            <div className="h-10 flex items-center">
              <Image
                src={LogoImage}
                alt="Droplink Logo"
                width={180}
                height={48}
                className="object-contain h-full w-auto"
              />
            </div>
          </Link>
          <p className="text-text-muted text-sm sm:text-base mb-5 max-w-sm leading-relaxed">
            The minimalist link-in-bio hub built for speed, customization, and lifetime value.
          </p>
          <div className="flex gap-3">
            <a
              href="#"
              aria-label="Droplink on Twitter"
              className="w-9 h-9 bg-surface-1 border border-border-subtle rounded-full flex items-center justify-center hover:bg-brand hover:border-brand hover:text-text-on-brand text-text-muted transition"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="#"
              aria-label="Droplink on Instagram"
              className="w-9 h-9 bg-surface-1 border border-border-subtle rounded-full flex items-center justify-center hover:bg-brand hover:border-brand hover:text-text-on-brand text-text-muted transition"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <a
              href="#"
              aria-label="Droplink on LinkedIn"
              className="w-9 h-9 bg-surface-1 border border-border-subtle rounded-full flex items-center justify-center hover:bg-brand hover:border-brand hover:text-text-on-brand text-text-muted transition"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href="#"
              aria-label="Droplink on YouTube"
              className="w-9 h-9 bg-surface-1 border border-border-subtle rounded-full flex items-center justify-center hover:bg-brand hover:border-brand hover:text-text-on-brand text-text-muted transition"
            >
              <Youtube className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 mb-10 text-sm">
          <div>
            <h3 className="text-text-primary font-semibold mb-4">Product</h3>
            <ul className="space-y-2.5">
              <li><Link href="/#features" className="text-text-muted hover:text-text-primary transition">Features</Link></li>
              <li><Link href="/pricing" className="text-text-muted hover:text-text-primary transition">Pricing</Link></li>
              <li><Link href="/dashboard/theme" className="text-text-muted hover:text-text-primary transition">Themes</Link></li>
              <li><Link href="/dashboard/analytics" className="text-text-muted hover:text-text-primary transition">Analytics</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-text-primary font-semibold mb-4">Company</h3>
            <ul className="space-y-2.5">
              <li><Link href="/about" className="text-text-muted hover:text-text-primary transition">About Us</Link></li>
              <li><Link href="/contact" className="text-text-muted hover:text-text-primary transition">Contact</Link></li>
              <li><Link href="/pricing" className="text-text-muted hover:text-text-primary transition">Plans</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-text-primary font-semibold mb-4">Resources</h3>
            <ul className="space-y-2.5">
              <li><Link href="/help" className="text-text-muted hover:text-text-primary transition">Help Center</Link></li>
              <li><Link href="/faq" className="text-text-muted hover:text-text-primary transition">FAQs</Link></li>
              <li><Link href="/dashboard/support" className="text-text-muted hover:text-text-primary transition">Support Tickets</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-text-primary font-semibold mb-4">Support</h3>
            <ul className="space-y-2.5">
              <li><Link href="/contact" className="text-text-muted hover:text-text-primary transition">Contact Us</Link></li>
              <li><Link href="/faq" className="text-text-muted hover:text-text-primary transition">FAQs</Link></li>
              <li><Link href="/help" className="text-text-muted hover:text-text-primary transition">Help Center</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border-subtle pt-8 mb-8">
          <div className="max-w-md">
            <h3 className="text-text-primary font-semibold mb-1.5">Stay updated</h3>
            <p className="text-text-muted text-sm mb-4">Get product updates and creator tips delivered to your inbox.</p>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="flex-1 relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="w-full pl-11 pr-4 py-2.5 bg-surface-1 border border-border-subtle rounded-full text-sm text-text-primary placeholder:text-text-muted/60 focus:outline-none focus:border-brand-accent/60 transition"
                />
              </div>
              <button className="px-5 py-2.5 bg-brand text-text-on-brand text-sm font-semibold rounded-full hover:bg-brand-hover transition whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-border-subtle pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-text-muted text-xs sm:text-sm">© {new Date().getFullYear()} Droplink. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-text-muted">
            <Link href="/privacy" className="hover:text-text-primary transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-text-primary transition">Terms of Service</Link>
            <Link href="/cookies" className="hover:text-text-primary transition">Cookie Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
