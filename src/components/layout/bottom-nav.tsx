'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Users,
  IndianRupee,
  ClipboardList,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Home', href: '/dashboard', icon: LayoutGrid },
  { label: 'Players', href: '/players', icon: Users },
  { label: 'Udhar', href: '/udhar', icon: IndianRupee },
  { label: 'Log', href: '/log', icon: ClipboardList },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-[#0A1410]/95 backdrop-blur-lg"
      style={{
        borderColor: 'rgba(201, 162, 39, 0.15)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div className="mx-auto flex max-w-md items-center justify-around px-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center gap-0.5 px-3 py-2.5 text-xs font-medium transition-colors duration-200',
                isActive
                  ? 'text-gold-cushion'
                  : 'text-muted-foreground hover:text-ivory-ball'
              )}
            >
              {/* Active indicator line */}
              {isActive && (
                <span
                  className="absolute -top-px left-1/2 h-[2px] w-8 -translate-x-1/2 rounded-full bg-gold-cushion"
                  style={{
                    boxShadow: '0 0 8px rgba(201, 162, 39, 0.5)',
                  }}
                />
              )}
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 1.8}
                className={cn(
                  'transition-transform duration-200',
                  isActive && 'scale-110'
                )}
              />
              <span className="mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
