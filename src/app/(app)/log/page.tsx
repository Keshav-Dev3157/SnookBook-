'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { mockClosedSessions, mockSessions } from '@/lib/mock-data';
import { formatCurrency, formatDateTime, formatTime } from '@/lib/constants';
import { cn } from '@/lib/utils';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Hash,
  Users,
  Banknote,
  Smartphone,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

type DateFilter = 'today' | 'week' | 'month' | 'all';

import { useSessionStore } from '@/store/session-store';

export default function LogPage() {
  const router = useRouter();
  const { activeSessions, closedSessions, reopenSession } = useSessionStore();
  
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allSessions = [...closedSessions, ...activeSessions].sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );

  const filteredSessions = useMemo(() => {
    const now = new Date();
    return allSessions.filter((s) => {
      const d = new Date(s.startedAt);
      switch (dateFilter) {
        case 'today':
          return d.toDateString() === now.toDateString();
        case 'week': {
          const weekAgo = new Date(now);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return d >= weekAgo;
        }
        case 'month': {
          return (
            d.getMonth() === now.getMonth() &&
            d.getFullYear() === now.getFullYear()
          );
        }
        default:
          return true;
      }
    });
  }, [dateFilter, allSessions]);

  // Summary
  const summary = useMemo(() => {
    let totalFrames = 0;
    let totalRevenue = 0;
    let cash = 0;
    let upi = 0;
    let udhar = 0;

    filteredSessions.forEach((s) => {
      totalFrames += s.totalFrames;
      totalRevenue += s.totalAmount;
      s.players.forEach((p) => {
        if (p.paymentMode === 'cash') cash += p.amountDue;
        else if (p.paymentMode === 'upi') upi += p.amountDue;
        else udhar += p.amountDue;
      });
    });

    return { totalFrames, totalRevenue, cash, upi, udhar };
  }, [filteredSessions]);

  const filters: { value: DateFilter; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'all', label: 'All' },
  ];

  return (
    <>
      <PageHeader title="Sessions Log" subtitle="Full game history" />

      <div className="px-4 py-4 space-y-4">
        {/* Date Filters */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setDateFilter(f.value)}
              className={cn(
                'flex-shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95',
                dateFilter === f.value
                  ? 'bg-gold-cushion text-black-ball'
                  : 'bg-card gold-border text-muted-foreground hover:text-ivory-ball'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Session List */}
        <div className="space-y-2">
          {filteredSessions.map((session) => {
            const isExpanded = expandedId === session.id;
            const isActive = !session.closedAt;

            return (
              <div
                key={session.id}
                className={cn(
                  'rounded-2xl gold-border bg-card overflow-hidden transition-all',
                  isActive && 'border-gold-cushion/40'
                )}
              >
                <button
                  onClick={() =>
                    setExpandedId(isExpanded ? null : session.id)
                  }
                  className="flex w-full items-center justify-between p-3 text-left active:bg-green-mid/10"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold heading',
                        isActive
                          ? 'bg-gold-cushion/20 text-gold-cushion'
                          : 'bg-green-mid/20 text-green-light'
                      )}
                    >
                      T{session.tableNumber}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-ivory-ball capitalize">
                          {session.gameMode}
                        </span>
                        {isActive && (
                          <span className="rounded bg-gold-cushion/20 px-1.5 py-0.5 text-[9px] font-bold text-gold-cushion animate-pulse-gold">
                            LIVE
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {formatDateTime(session.startedAt)} ·{' '}
                        {session.totalFrames} frames
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gold-cushion heading">
                      {formatCurrency(session.totalAmount)}
                    </span>
                    {isExpanded ? (
                      <ChevronUp size={14} className="text-muted-foreground" />
                    ) : (
                      <ChevronDown size={14} className="text-muted-foreground" />
                    )}
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-gold-cushion/10 px-3 py-3 space-y-2 animate-in slide-in-from-top-1">
                    {session.players.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-ivory-ball/80">
                          {p.playerName}
                        </span>
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'rounded px-1.5 py-0.5 text-[10px] font-medium uppercase',
                              p.paymentMode === 'cash' &&
                                'bg-green-light/15 text-green-light',
                              p.paymentMode === 'upi' &&
                                'bg-gold-cushion/15 text-gold-cushion',
                              p.paymentMode === 'udhar' &&
                                'bg-red-ball/15 text-red-ball'
                            )}
                          >
                            {p.paymentMode}
                          </span>
                          <span className="font-medium text-ivory-ball">
                            {formatCurrency(p.amountDue)}
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Reopen Button for Closed Sessions */}
                    {!isActive && (
                      <div className="pt-2 border-t border-gold-cushion/10 mt-2">
                        <button
                          onClick={() => {
                            const newId = reopenSession(session.id);
                            if (newId) {
                              router.push(`/session/${newId}`);
                            } else {
                              alert('Cannot reopen: Table is currently in-use by another session.');
                            }
                          }}
                          className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-gold-cushion/30 py-2.5 text-xs font-medium text-gold-cushion/80 hover:border-gold-cushion/50 hover:text-gold-cushion active:scale-95 transition-all"
                        >
                          <RotateCcw size={12} /> Reopen this session
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredSessions.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground/50">
            <Calendar size={32} />
            <p className="text-sm">No sessions in this period</p>
          </div>
        )}

        {/* Summary Bar */}
        {filteredSessions.length > 0 && (
          <div className="rounded-2xl gold-border bg-card p-4 space-y-3">
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Summary
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <Hash size={14} className="text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Sessions</p>
                  <p className="text-sm font-bold text-ivory-ball">
                    {filteredSessions.length}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users size={14} className="text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Frames</p>
                  <p className="text-sm font-bold text-ivory-ball">
                    {summary.totalFrames}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Banknote size={14} className="text-green-light" />
                <div>
                  <p className="text-xs text-muted-foreground">Cash</p>
                  <p className="text-sm font-bold text-green-light">
                    {formatCurrency(summary.cash)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Smartphone size={14} className="text-gold-cushion" />
                <div>
                  <p className="text-xs text-muted-foreground">UPI</p>
                  <p className="text-sm font-bold text-gold-cushion">
                    {formatCurrency(summary.upi)}
                  </p>
                </div>
              </div>
            </div>
            {summary.udhar > 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-red-ball/10 px-3 py-2">
                <AlertTriangle size={14} className="text-red-ball" />
                <span className="text-xs text-red-ball font-medium">
                  {formatCurrency(summary.udhar)} in udhar
                </span>
              </div>
            )}
            <div className="border-t border-gold-cushion/10 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  Total Revenue
                </span>
                <span className="text-lg font-bold text-gold-cushion heading">
                  {formatCurrency(summary.totalRevenue)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
