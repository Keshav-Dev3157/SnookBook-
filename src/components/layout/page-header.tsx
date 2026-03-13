'use client';

import { ChevronLeft, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  showLogout?: boolean;
  onLogout?: () => void;
  rightAction?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  showBack = false,
  showLogout = false,
  onLogout,
  rightAction,
  className,
}: PageHeaderProps) {
  const router = useRouter();

  return (
    <header
      className={cn(
        'sticky top-0 z-40 flex items-center justify-between px-4 py-3 backdrop-blur-lg',
        'bg-[#0A1410]/90 border-b',
        className
      )}
      style={{ borderColor: 'rgba(201, 162, 39, 0.1)' }}
    >
      <div className="flex items-center gap-2">
        {showBack && (
          <button
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-ivory-ball/70 transition-colors hover:bg-green-mid/30 hover:text-ivory-ball active:scale-95"
            aria-label="Go back"
          >
            <ChevronLeft size={22} />
          </button>
        )}
        <div>
          <h1 className="heading text-lg text-ivory-ball leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {rightAction}
        {showLogout && (
          <button
            onClick={onLogout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-red-ball/70 transition-colors hover:bg-red-ball/10 hover:text-red-ball active:scale-95"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
