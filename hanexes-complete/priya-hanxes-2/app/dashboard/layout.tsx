'use client';

import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import NotificationBell from '@/components/NotificationBell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        router.push('/login');
        return;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/dashboard/leads', label: 'Leads', icon: '👥' },
    { href: '/dashboard/campaigns', label: 'Campaigns', icon: '📢' },
    { href: '/dashboard/workflows', label: 'Workflows', icon: '⚙️' },
    { href: '/dashboard/content', label: 'Content', icon: '✍️' },
    { href: '/dashboard/scheduler', label: 'Scheduler', icon: '📅' },
    { href: '/dashboard/conversations', label: 'Conversations', icon: '💬' },
    { href: '/dashboard/reports', label: 'Reports', icon: '📈' },
    { href: '/dashboard/integrations', label: 'Integrations', icon: '🔗' },
  ];

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/');

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-black text-white overflow-y-auto">
        <div className="p-6">
          <h1 className="text-2xl font-bold">HaneXes</h1>
          <p className="text-xs text-gray-400 mt-1">AI Sales Outreach</p>
        </div>

        <nav className="space-y-1 px-3">
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                isActive(item.href)
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-300 hover:bg-gray-900'
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-gray-800 mt-8 pt-4 px-3 space-y-1">
          <Link
            href="/dashboard/audit"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              isActive('/dashboard/audit')
                ? 'bg-gray-900 text-white'
                : 'text-gray-300 hover:bg-gray-900'
            }`}
          >
            <span>🔐</span>
            Audit Logs
          </Link>

          <Link
            href="/dashboard/queue"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              isActive('/dashboard/queue')
                ? 'bg-gray-900 text-white'
                : 'text-gray-300 hover:bg-gray-900'
            }`}
          >
            <span>📦</span>
            Queue Monitor
          </Link>

          <Link
            href="/dashboard/settings"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
              isActive('/dashboard/settings')
                ? 'bg-gray-900 text-white'
                : 'text-gray-300 hover:bg-gray-900'
            }`}
          >
            <span>⚙️</span>
            Settings
          </Link>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center justify-end px-6 gap-3 shrink-0">
          <NotificationBell />
        </header>
        <div className="flex-1 overflow-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
