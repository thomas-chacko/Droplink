'use client';

import Link from 'next/link';
import { ADMIN_ROLES } from '@/constants/enums';
import RequireAuth from '@/components/RequireAuth';

// Empty shell; admin pages arrive in Phase 4.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <RequireAuth roles={ADMIN_ROLES}>
            <div className="min-h-screen bg-[#0B1120] text-white">
                <header className="h-16 border-b border-white/5 px-6 flex items-center justify-between">
                    <span className="font-bold">Droplink Admin</span>
                    <Link href="/dashboard" className="text-sm text-slate-400 hover:text-white">
                        Back to dashboard
                    </Link>
                </header>
                <main className="p-6 md:p-8">{children}</main>
            </div>
        </RequireAuth>
    );
}
