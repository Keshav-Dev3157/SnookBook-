'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/layout/page-header';
import { useSessionStore } from '@/store/session-store';
import { useAuthStore } from '@/store/auth-store';
import { mockParlour } from '@/lib/mock-data';
import { formatCurrency, getElapsedTime, getGameModeConfig } from '@/lib/constants';
import type { Table, Session } from '@/lib/types';

// ===== Table Card Component =====
function TableCard({
  table,
  session,
}: {
  table: Table;
  session?: Session;
}) {
  const router = useRouter();
  const isActive = table.status === 'in-session' && session;
  const [elapsed, setElapsed] = useState('');

  // Live timer update
  useEffect(() => {
    if (!isActive || !session) return;
    const update = () => setElapsed(getElapsedTime(session.startedAt));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [isActive, session]);

  const handleTap = () => {
    if (isActive && session) {
      router.push(`/session/${session.id}`);
    } else {
      router.push(`/session/new?table=${table.id}`);
    }
  };

  const gameMode = session?.gameMode
    ? getGameModeConfig(session.gameMode)
    : null;

  return (
    <button
      onClick={handleTap}
      className={cn(
        'relative flex flex-col items-start gap-2 rounded-2xl p-4 text-left transition-all duration-200 active:scale-[0.97]',
        'gold-border card-shine',
        isActive
          ? 'bg-gradient-to-br from-green-mid/40 to-green-baize/40 gold-glow'
          : 'bg-card hover:bg-green-mid/20'
      )}
    >
      {/* Table Number */}
      <div className="flex w-full items-start justify-between">
        <span className="heading text-2xl text-ivory-ball">
          T{table.number}
        </span>
        {/* Status Dot */}
        <div
          className={cn(
            'mt-1 h-2.5 w-2.5 rounded-full',
            isActive
              ? 'bg-gold-cushion animate-dot-pulse'
              : 'bg-green-light/60'
          )}
        />
      </div>

      {/* Table Type Badge */}
      <span
        className={cn(
          'rounded-md px-2 py-0.5 text-[11px] font-medium',
          table.type === 'steel'
            ? 'bg-gold-cushion/15 text-gold-cushion'
            : 'bg-green-light/15 text-green-light'
        )}
      >
        {table.type === 'steel' ? 'Steel' : 'Normal'} —{' '}
        {formatCurrency(
          table.type === 'steel'
            ? mockParlour.frameRateSteel
            : mockParlour.frameRateNormal
        )}
        /fr
      </span>

      {/* Active Session Info */}
      {isActive && session ? (
        <div className="mt-1 w-full space-y-1.5">
          {/* Game Mode Badge */}
          {gameMode && (
            <span className="inline-flex items-center gap-1 rounded-md bg-gold-cushion/20 px-2 py-0.5 text-[11px] font-medium text-gold-cushion">
              {gameMode.icon} {gameMode.label}
            </span>
          )}
          {/* Timer */}
          <div className="flex items-center gap-1.5 text-gold-light text-xs font-medium">
            <Activity size={12} className="animate-pulse-gold" />
            {elapsed}
          </div>
          {/* Player Names */}
          <p className="text-[11px] text-ivory-ball/60 leading-tight truncate">
            {session.players.map((p) => p.playerName.split(' ')[0]).join(', ')}
          </p>
        </div>
      ) : (
        <div className="mt-1 flex items-center gap-1.5 text-green-light/60 text-xs">
          <Plus size={12} />
          <span>Tap to start</span>
        </div>
      )}
    </button>
  );
}

// ===== Dashboard Page =====
export default function DashboardPage() {
  const { tables, activeSessions } = useSessionStore();
  const { staffName } = useAuthStore();
  const { logout } = useAuthStore();
  const router = useRouter();

  const sessionMap = useMemo(() => {
    const map: Record<string, Session> = {};
    activeSessions.forEach((s) => {
      map[s.id] = s;
    });
    return map;
  }, [activeSessions]);

  const activeCount = tables.filter((t) => t.status === 'in-session').length;

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  return (
    <>
      <PageHeader
        title={mockParlour.name}
        subtitle={staffName ? `Logged in as ${staffName}` : undefined}
        showLogout
        onLogout={handleLogout}
      />

      <div className="px-4 py-4">
        {/* Status Summary */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-xl bg-green-mid/20 px-3 py-2">
            <div className="h-2 w-2 rounded-full bg-green-light animate-dot-pulse" />
            <span className="text-xs font-medium text-green-light">
              {tables.length - activeCount} Available
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-gold-cushion/10 px-3 py-2">
            <div className="h-2 w-2 rounded-full bg-gold-cushion animate-dot-pulse" />
            <span className="text-xs font-medium text-gold-cushion">
              {activeCount} In Session
            </span>
          </div>
        </div>

        {/* Table Grid */}
        <div className="grid grid-cols-2 gap-3">
          {tables.map((table) => (
            <TableCard
              key={table.id}
              table={table}
              session={
                table.activeSessionId
                  ? sessionMap[table.activeSessionId]
                  : undefined
              }
            />
          ))}
        </div>
      </div>
    </>
  );
}
