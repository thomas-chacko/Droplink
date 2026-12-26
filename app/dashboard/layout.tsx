'use client';

import { useEffect, useState } from 'react';
import { User, Link as LinkIcon, Palette, X, LayoutDashboard, Menu, Settings, Shield, BarChart3, LifeBuoy } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import RequireAuth from '@/components/RequireAuth';
import LogoImage from "@/public/images/logoImage.png";
import { useAuthStore } from '@/store/useAuthStore';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [announcements, setAnnouncements] = useState<Array<{ _id: string; title: string; body: string; type: string }>>([]);

    const pathname = usePathname();
    const { user } = useAuthStore();

    useEffect(() => {
        const audience = user?.plan || 'all';
        fetch(`/api/public/announcements?audience=${encodeURIComponent(audience)}`)
            .then((r) => r.json())
            .then((json) => {
                if (json.success && Array.isArray(json.data)) {
                    setAnnouncements(json.data);
                }
            })
            .catch(() => {});
    }, [user?.plan]);

    const navItems = [
        { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
        { href: '/dashboard/profile', icon: User, label: 'Profile' },
        { href: '/dashboard/links', icon: LinkIcon, label: 'My Links' },
        { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
        { href: '/dashboard/theme', icon: Palette, label: 'Theme' },
    ];

    return (
        <RequireAuth>
            <div className="min-h-screen bg-bg-primary text-text-primary flex font-sans selection:bg-brand/30">
                {/* Mobile & Small Tablet Sidebar Overlay */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside className={`fixed lg:static w-64 lg:w-60 shrink-0 bg-surface-1 border-r border-border-subtle h-screen z-50 transition-transform duration-300 ease-out flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                    }`}>
                    <div className="flex items-center justify-between px-5 h-20 border-b border-border-subtle">
                        <Link href="/" className="flex items-center gap-3 group">
                            <div className="relative h-10 w-auto transition-transform">
                                <Image
                                    src={LogoImage}
                                    alt="Droplink Logo"
                                    width={140}
                                    height={40}
                                    className="object-contain h-full w-auto"
                                    priority
                                />
                            </div>
                        </Link>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden text-text-muted hover:text-text-primary hover:bg-surface-2 p-2 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1 overflow-y-auto py-5 px-4">
                        <nav className="space-y-1.5">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = pathname === item.href;

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`group flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 ${isActive
                                            ? 'bg-surface-2 text-text-primary border border-border-subtle shadow-sm'
                                            : 'text-text-muted hover:bg-surface-2/60 hover:text-text-primary border border-transparent'
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-brand-accent' : 'text-text-muted group-hover:text-text-primary'}`} />
                                            <span className="font-medium text-sm">{item.label}</span>
                                        </div>
                                        {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />}
                                    </Link>
                                );
                            })}
                            {(user?.role === 'admin' || user?.role === 'superadmin') && (
                                <Link
                                    href="/admin"
                                    onClick={() => setSidebarOpen(false)}
                                    className="group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-amber-300 hover:bg-amber-500/10 hover:text-amber-200"
                                >
                                    <Shield className="w-5 h-5 text-amber-400" />
                                    <span className="font-medium">Admin Panel</span>
                                </Link>
                            )}
                            <Link
                                href="/dashboard/support"
                                onClick={() => setSidebarOpen(false)}
                                className={`group flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 ${pathname === '/dashboard/support'
                                    ? 'bg-surface-2 text-text-primary border border-border-subtle shadow-sm'
                                    : 'text-text-muted hover:bg-surface-2/60 hover:text-text-primary border border-transparent'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <LifeBuoy className={`w-4 h-4 transition-colors ${pathname === '/dashboard/support' ? 'text-brand-accent' : 'text-text-muted group-hover:text-text-primary'}`} />
                                    <span className="font-medium text-sm">Support</span>
                                </div>
                                {pathname === '/dashboard/support' && <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />}
                            </Link>
                            <Link
                                href="/dashboard/settings"
                                onClick={() => setSidebarOpen(false)}
                                className={`group flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-200 ${pathname === '/dashboard/settings'
                                    ? 'bg-surface-2 text-text-primary border border-border-subtle shadow-sm'
                                    : 'text-text-muted hover:bg-surface-2/60 hover:text-text-primary border border-transparent'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Settings className={`w-4 h-4 transition-colors ${pathname === '/dashboard/settings' ? 'text-brand-accent' : 'text-text-muted group-hover:text-text-primary'}`} />
                                    <span className="font-medium text-sm">Settings</span>
                                </div>
                                {pathname === '/dashboard/settings' && <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />}
                            </Link>
                        </nav>
                    </div>

                    <div className="p-4 border-t border-border-subtle">
                        <div className="bg-surface-2 border border-border-subtle rounded-xl p-3.5">
                            <div className="flex items-center gap-3 mb-2">
                                <div className="w-8 h-8 rounded-full bg-brand flex items-center justify-center text-xs font-bold text-text-on-brand overflow-hidden relative shrink-0">
                                    {user?.avatar ? (
                                        <Image src={user.avatar} alt={user.username} fill className="object-cover" />
                                    ) : (
                                        user?.username?.substring(0, 2).toUpperCase() || 'U'
                                    )}
                                </div>
                                <div className="overflow-hidden">
                                    <p className="text-sm font-medium text-text-primary truncate">{user?.username || 'User'}</p>
                                    <p className="text-xs text-text-muted truncate">{user?.isPremium ? 'Premium Plan' : 'Free Plan'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden bg-bg-primary">
                    {/* Header */}
                    <header className="h-20 shrink-0 z-30 bg-bg-primary/90 backdrop-blur-xl border-b border-border-subtle px-4 sm:px-6 md:px-8 flex items-center justify-between gap-3 sticky top-0">
                        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="lg:hidden text-text-muted hover:text-text-primary hover:bg-surface-2 p-2 rounded-lg transition-colors shrink-0"
                            >
                                <Menu className="w-6 h-6" />
                            </button>

                            <div className="flex flex-col min-w-0">
                                <h1 className="text-lg sm:text-xl font-bold text-text-primary tracking-tight truncate">
                                    {pathname === '/dashboard' && 'Dashboard'}
                                    {pathname === '/dashboard/profile' && 'Profile'}
                                    {pathname === '/dashboard/links' && 'Links'}
                                    {pathname === '/dashboard/analytics' && 'Analytics'}
                                    {pathname === '/dashboard/theme' && 'Theme'}
                                    {pathname === '/dashboard/activity' && 'Activity'}
                                    {pathname === '/dashboard/support' && 'Support'}
                                    {pathname === '/dashboard/settings' && 'Settings'}
                                </h1>
                                <div className="flex items-center gap-2 text-sm text-text-muted">
                                    <span>Overview</span>
                                    <span className="text-border-subtle">/</span>
                                    <span className="text-brand-accent">
                                        {pathname === '/dashboard' && 'Home'}
                                        {pathname === '/dashboard/profile' && 'Settings'}
                                        {pathname === '/dashboard/links' && 'Management'}
                                        {pathname === '/dashboard/analytics' && 'Performance'}
                                        {pathname === '/dashboard/theme' && 'Customization'}
                                        {pathname === '/dashboard/activity' && 'Recent Events'}
                                        {pathname === '/dashboard/support' && 'Tickets'}
                                        {pathname === '/dashboard/settings' && 'Account'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-3 pl-2">
                                <div className="w-9 h-9 rounded-full bg-brand p-[2px] ring-2 ring-border-subtle">
                                    <div className="w-full h-full rounded-full bg-bg-primary flex items-center justify-center overflow-hidden relative">
                                        {user?.avatar ? (
                                            <Image src={user.avatar} alt={user.username} fill className="object-cover" />
                                        ) : (
                                            <span className="text-xs font-bold text-text-primary">{user?.username?.substring(0, 2).toUpperCase() || 'U'}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </header>

                    {/* Page Content */}
                    <div
                        data-lenis-container
                        className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent"
                    >
                        <div>
                            {announcements.map((ann) => (
                                <div
                                    key={ann._id}
                                    className="mb-4 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm text-blue-100"
                                >
                                    <span className="font-semibold text-white">{ann.title}: </span>
                                    <span>{ann.body}</span>
                                </div>
                            ))}
                            {user && !user.emailVerified && (
                                <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                                    <span>
                                        Your email is not verified yet. Verify your email to publish your public profile.
                                    </span>
                                    <Link
                                        href="/verify-email"
                                        className="shrink-0 rounded-lg bg-amber-400 px-3.5 py-1.5 font-semibold text-slate-950 hover:bg-amber-300 transition text-center"
                                    >
                                        Verify email
                                    </Link>
                                </div>
                            )}
                            {children}
                        </div>
                    </div>
                </main>
            </div>
        </RequireAuth>
    );
}
