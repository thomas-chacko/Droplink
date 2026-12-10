'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/constants/enums';
import { useAuthStore } from '@/store/useAuthStore';

interface RequireAuthProps {
    children: React.ReactNode;
    /** Allowed roles. Any signed-in user passes when omitted. */
    roles?: readonly UserRole[];
    loginPath?: string;
    /** Where a signed-in user without a matching role is sent. */
    forbiddenPath?: string;
}

// UI guard only; the API re-checks role and status on every request.
export default function RequireAuth({
    children,
    roles,
    loginPath = '/login',
    forbiddenPath = '/dashboard',
}: RequireAuthProps) {
    const router = useRouter();
    const user = useAuthStore((state) => state.user);
    const isInitialized = useAuthStore((state) => state.isInitialized);

    const allowed = !!user && (!roles || roles.includes(user.role));

    useEffect(() => {
        if (!isInitialized) return;
        if (!user) {
            router.replace(loginPath);
        } else if (!allowed) {
            router.replace(forbiddenPath);
        }
    }, [isInitialized, user, allowed, router, loginPath, forbiddenPath]);

    if (!allowed) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                    <p className="mt-4 text-white text-lg">Verifying access...</p>
                </div>
            </div>
        );
    }

    return <>{children}</>;
}
