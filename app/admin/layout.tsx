'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Link2,
  Flag,
  FileText,
  Settings,
  ArrowLeft,
  Menu,
  X,
  Shield,
  Palette,
  MessageSquare,
  Megaphone,
  Sliders,
  Mail,
} from 'lucide-react';
import RequireAuth from '@/components/RequireAuth';
import { ADMIN_ROLES } from '@/constants/enums';
import { useAuthStore } from '@/store/useAuthStore';

const NAV_ITEMS = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/plans', icon: CreditCard, label: 'Plans & Prices' },
  { href: '/admin/features', icon: Sliders, label: 'Feature Controls' },
  { href: '/admin/themes', icon: Palette, label: 'Themes' },
  { href: '/admin/links', icon: Link2, label: 'Links Moderation' },
  { href: '/admin/reports', icon: Flag, label: 'Reports' },
  { href: '/admin/tickets', icon: MessageSquare, label: 'Tickets' },
  { href: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
  { href: '/admin/emails', icon: Mail, label: 'Emails' },
  { href: '/admin/audit-logs', icon: FileText, label: 'Audit Logs' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <RequireAuth roles={ADMIN_ROLES}>
      <div className="min-h-screen bg-bg-primary text-text-primary flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed lg:static w-64 lg:w-60 shrink-0 bg-surface-1 border-r border-border-subtle h-screen z-50 transition-transform duration-200 flex flex-col ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="h-16 px-5 border-b border-border-subtle flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5 font-bold text-text-primary">
              <Shield className="w-5 h-5 text-yellow-400" />
              <span>Droplink Admin</span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-text-muted hover:text-text-primary p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-surface-2 text-text-primary border border-border-subtle shadow-sm'
                      : 'text-text-muted hover:bg-surface-2/60 hover:text-text-primary border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-brand-accent' : 'text-text-muted'}`} />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-brand-accent" />}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-border-subtle space-y-3">
            <div className="text-xs text-text-muted px-2">
              Signed in as <span className="text-text-primary font-medium">@{user?.username}</span> ({user?.role})
            </div>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-text-primary bg-surface-2 hover:bg-surface-3 border border-border-subtle transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </aside>

        <div className="flex-1 flex flex-col h-screen overflow-hidden bg-bg-primary">
          <header className="h-16 border-b border-border-subtle px-6 flex items-center justify-between shrink-0 bg-bg-primary/90 backdrop-blur">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-text-muted hover:text-text-primary p-2 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-text-muted hidden lg:block">Platform Administration</div>
            <Link href="/dashboard" className="text-xs text-text-muted hover:text-text-primary lg:hidden">
              Dashboard
            </Link>
          </header>

          <main data-lenis-container className="flex-1 overflow-y-auto p-6 md:p-8">
            <div>{children}</div>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
