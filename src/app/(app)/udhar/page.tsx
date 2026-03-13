'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { mockUdharEntries } from '@/lib/mock-data';
import { formatCurrency, formatDate } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { IndianRupee, Filter, ChevronRight, AlertTriangle } from 'lucide-react';

type UdharFilter = 'all' | 'high' | 'recent';

export default function UdharPage() {
  const router = useRouter();
  const [filter, setFilter] = useState<UdharFilter>('all');

  // Group by player
  const playerUdhar = useMemo(() => {
    const grouped: Record<
      string,
      { playerId: string; playerName: string; total: number; lastDate: string; entries: typeof mockUdharEntries }
    > = {};

    mockUdharEntries
      .filter((u) => !u.settled)
      .forEach((entry) => {
        if (!grouped[entry.playerId]) {
          grouped[entry.playerId] = {
            playerId: entry.playerId,
            playerName: entry.playerName,
            total: 0,
            lastDate: entry.sessionDate,
            entries: [],
          };
        }
        grouped[entry.playerId].total += entry.amount;
        grouped[entry.playerId].entries.push(entry);
        if (entry.sessionDate > grouped[entry.playerId].lastDate) {
          grouped[entry.playerId].lastDate = entry.sessionDate;
        }
      });

    let result = Object.values(grouped).sort((a, b) => b.total - a.total);

    if (filter === 'high') {
      result = result.filter((p) => p.total > 500);
    } else if (filter === 'recent') {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      result = result.filter(
        (p) => new Date(p.lastDate) >= sevenDaysAgo
      );
    }

    return result;
  }, [filter]);

  const totalOutstanding = playerUdhar.reduce((sum, p) => sum + p.total, 0);

  const filters: { value: UdharFilter; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'high', label: 'High (>₹500)' },
    { value: 'recent', label: 'Last 7 Days' },
  ];

  return (
    <>
      <PageHeader title="Udhar" subtitle="Amount owed by players" />

      <div className="px-4 py-4 space-y-4">
        {/* Total Outstanding Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-red-ball/20 to-red-ball/5 gold-border p-5 text-center">
          <p className="text-xs text-muted-foreground mb-1 flex items-center justify-center gap-1">
            <AlertTriangle size={12} />
            Total Outstanding
          </p>
          <p className="heading text-3xl text-red-ball">
            {formatCurrency(totalOutstanding)}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {playerUdhar.length} player{playerUdhar.length !== 1 ? 's' : ''} with
            pending amount
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {filters.map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95',
                filter === f.value
                  ? 'bg-gold-cushion text-black-ball'
                  : 'bg-card gold-border text-muted-foreground hover:text-ivory-ball'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Player List */}
        <div className="space-y-2">
          {playerUdhar.map((item) => (
            <button
              key={item.playerId}
              onClick={() => router.push(`/players/${item.playerId}`)}
              className="flex w-full items-center justify-between rounded-2xl gold-border bg-card p-4 transition-all hover:bg-green-mid/10 active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-ball/15 text-sm font-semibold text-red-ball">
                  {item.playerName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-ivory-ball">
                    {item.playerName}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Last: {formatDate(item.lastDate)} · {item.entries.length}{' '}
                    session{item.entries.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold text-red-ball heading">
                  {formatCurrency(item.total)}
                </span>
                <ChevronRight size={16} className="text-muted-foreground/40" />
              </div>
            </button>
          ))}
        </div>

        {playerUdhar.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground/50">
            <IndianRupee size={40} />
            <p className="text-sm">No outstanding udhar</p>
          </div>
        )}
      </div>
    </>
  );
}
