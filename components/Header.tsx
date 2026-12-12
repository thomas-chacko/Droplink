'use client';

import Link from 'next/link';
import Image from 'next/image';
import LogoImage from "@/public/images/logoImage.png"
import { useAuthStore } from '@/store/useAuthStore';

export default function Header() {
  const { isAuthenticated } = useAuthStore();

  return (
    <header className="container mx-auto px-6 md:px-8 lg:px-12 py-4 flex justify-between items-center relative z-10">
      <Link href="/" className="flex items-center">
        <div className="h-12 flex items-center">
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
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-blue-100">
        <Link href="/pricing" className="hover:text-yellow-400 transition">Pricing</Link>
        <Link href="/about" className="hover:text-yellow-400 transition">About</Link>
        <Link href="/faq" className="hover:text-yellow-400 transition">FAQ</Link>
        <Link href="/contact" className="hover:text-yellow-400 transition">Contact</Link>
      </nav>
      <div className="flex gap-3">
        {isAuthenticated ? (
          <Link href="/dashboard" className="px-6 py-2 bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition font-semibold">
            Go to Dashboard
          </Link>
        ) : (
          <Link href="/login" className="px-6 py-2 bg-white text-blue-900 rounded-lg hover:bg-blue-50 transition font-semibold">
            Join Now
          </Link>
        )}
      </div>
    </header>
  );
}
