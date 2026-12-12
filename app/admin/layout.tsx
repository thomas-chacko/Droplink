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
} from 'lucide-react';
import RequireAuth from '@/components/RequireAuth';
import { ADMIN_ROLES } from '@/constants/enums';
import { useAuthStore } from '@/store/useAuthStore';

const NAV_ITEMS = [
  { href: '/admin', icon: LayoutDashboard, label: 'Overview' },
  { href: '/admin/users', icon: Users, label: 'Users' },
  { href: '/admin/plans', icon: CreditCard, label: 'Plans & Prices' },
  { href: '/admin/themes', icon: Palette, label: 'Themes' },
  { href: '/admin/links', icon: Link2, label: 'Links Moderation' },
  { href: '/admin/reports', icon: Flag, label: 'Reports' },
  { href: '/admin/tickets', icon: MessageSquare, label: 'Tickets' },
  { href: '/admin/announcements', icon: Megaphone, label: 'Announcements' },
  { href: '/admin/audit-logs', icon: FileText, label: 'Audit Logs' },
  { href: '/admin/settings', icon: Settings, label: 'Settings' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <RequireAuth roles={ADMIN_ROLES}>
      <div className="min-h-screen bg-[#0B1120] text-white flex">
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <aside
          className={`fixed md:static w-64 bg-[#0F172A] border-r border-white/5 h-screen z-50 transition-transform duration-200 flex flex-col ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="h-16 px-5 border-b border-white/5 flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5 font-bold text-white">
              <Shield className="w-5 h-5 text-yellow-400" />
              <span>Droplink Admin</span>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-slate-400 hover:text-white p-1"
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
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/5 space-y-3">
            <div className="text-xs text-slate-400 px-2">
              Signed in as <span className="text-white font-medium">@{user?.username}</span> ({user?.role})
            </div>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm text-slate-300 bg-white/5 hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </Link>
          </div>
        </aside>

        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          <header className="h-16 border-b border-white/5 px-6 flex items-center justify-between shrink-0 bg-[#0B1120]/80 backdrop-blur">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-400 hover:text-white p-2 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-400 hidden md:block">Platform Administration</div>
            <Link href="/dashboard" className="text-xs text-slate-400 hover:text-white md:hidden">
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
