'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import LogoImage from '@/public/images/logoImage.png';
import { useAuthStore } from '@/store/useAuthStore';

export default function Header() {
  const { isAuthenticated } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);
  const [maintenanceBanner, setMaintenanceBanner] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    fetch('/api/public/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data?.maintenanceMode) {
          setMaintenanceBanner(
            json.data.maintenanceMessage ||
              'We are performing scheduled maintenance. Please check back shortly.'
          );
        }
      })
      .catch(() => {});
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-bg-primary/90 backdrop-blur-xl border-b border-border-subtle shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {maintenanceBanner && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-center text-xs sm:text-sm text-amber-200 font-medium">
          {maintenanceBanner}
        </div>
      )}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 py-3.5 sm:py-4 flex justify-between items-center gap-3">
        <Link href="/" className="flex items-center shrink-0">
          <div className="h-9 sm:h-11 flex items-center">
            <Image
              src={LogoImage}
              alt="Droplink Logo"
              width={180}
              height={48}
              className="object-contain h-full w-auto"
              priority
            />
          </div>
        </Link>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="px-4 sm:px-5 py-2 text-xs sm:text-sm bg-brand text-text-on-brand rounded-full hover:bg-brand-hover transition font-semibold whitespace-nowrap shadow-sm"
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className="px-4 sm:px-5 py-2 text-xs sm:text-sm bg-brand text-text-on-brand rounded-full hover:bg-brand-hover transition font-semibold whitespace-nowrap shadow-sm"
            >
              Join Now
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
