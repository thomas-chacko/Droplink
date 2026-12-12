'use client';

import Link from 'next/link';
import Image from 'next/image';
import LogoImage from "@/public/images/logoImage.png"
import { useAuthStore } from '@/store/useAuthStore';

export default function Header() {
  const { isAuthenticated } = useAuthStore();

  return (
    <header className="container mx-auto px-4 sm:px-6 lg:px-12 py-4 flex justify-between items-center gap-3 relative z-10">
      <Link href="/" className="flex items-center shrink-0">
        <div className="h-10 sm:h-12 flex items-center">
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
          <Link href="/dashboard" className="px-4 sm:px-6 py-2 text-sm sm:text-base bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition font-semibold whitespace-nowrap">
            Go to Dashboard
          </Link>
        ) : (
          <Link href="/login" className="px-4 sm:px-6 py-2 text-sm sm:text-base bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition font-semibold whitespace-nowrap">
            Join Now
          </Link>
        )}
      </div>
    </header>
  );
}
