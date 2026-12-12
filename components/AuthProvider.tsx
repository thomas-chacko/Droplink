'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { authServices } from '@/services/authServices';

const STATIC_APP_PREFIXES = [
    '/dashboard',
    '/admin',
    '/login',
    '/signup',
    '/verify-email',
    '/forgot-password',
    '/reset-password',
    '/pricing',
    '/about',
    '/faq',
    '/contact',
    '/help',
    '/privacy',
    '/terms',
    '/cookies',
    '/offline',
];

// Restores the signed-in user from the session cookie once per full page load.
// Skips public /[username] profile pages so anonymous visitors don't trigger 401 auth round-trips.
export default function AuthProvider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const initializedRef = useRef(false);

    useEffect(() => {
        if (initializedRef.current) return;
        const isAppRoute =
            pathname === '/' || STATIC_APP_PREFIXES.some((prefix) => pathname.startsWith(prefix));
        if (!isAppRoute) return;

        initializedRef.current = true;
        authServices.fetchSession();
    }, [pathname]);

    return <>{children}</>;
}
