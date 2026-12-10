'use client';

import { useEffect } from 'react';
import { authServices } from '@/services/authServices';

// Restores the signed-in user from the session cookie once per full page load.
export default function AuthProvider({ children }: { children: React.ReactNode }) {
    useEffect(() => {
        authServices.fetchSession();
    }, []);

    return <>{children}</>;
}
