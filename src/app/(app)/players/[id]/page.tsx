'use client';

import { useParams, useRouter } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { usePlayerStore } from '@/store/player-store';
import { useSessionStore } from '@/store/session-store';
import { mockUdharEntries } from '@/lib/mock-data';
import { formatCurrency, formatDateTime, formatDate } from '@/lib/constants';
import { cn } from '@/lib/utils';
import {
  IndianRupee,
  CheckCircle2,
  Clock,
  Hash,
  Gamepad2,
} from 'lucide-react';

export default function PlayerProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { players } = usePlayerStore();
  const playerId = params.id as string;
  const player = players.find((p) => p.id === playerId);

  if (!player) {
    return (
      <>
        <PageHeader title="Player" showBack />
        <div className="flex flex-col items-center gap-2 py-20 text-muted-foreground">
          <p>Player not found</p>
        </div>
      </>
    );
  }

  const { closedSessions, activeSessions } = useSessionStore();

  const udharEntries = mockUdharEntries.filter(
    (u) => u.playerId === playerId && !u.settled
  );
  
  // Combine closed and active sessions, sort by newest first, and filter for this player
  let sessionHistory = [...closedSessions, ...activeSessions]
    .filter((s) => s.players.some((sp) => sp.playerId === playerId))
    .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime());

  // Pad history with dummy sessions to match player's totalSessions stat
  if (sessionHistory.length < player.totalSessions) {
    const missingCount = player.totalSessions - sessionHistory.length;
    const baseDate = sessionHistory.length > 0 
      ? new Date(sessionHistory[sessionHistory.length - 1].startedAt) 
      : new Date();
    
    const ghostSessions = Array.from({ length: missingCount }).map((_, i) => {
      const pastDate = new Date(baseDate.getTime() - (i + 1) * 24 * 60 * 60 * 1000);
      const isPaid = Math.random() > 0.1; // 90% paid rate for history
      return {
        id: `mock-history-${i}`,
        tableNumber: Math.floor(Math.random() * 7) + 1,
        gameMode: ['single', 'double', 'rummy', 'shuffle'][Math.floor(Math.random() * 4)],
        totalFrames: Math.floor(Math.random() * 5) + 2,
        startedAt: pastDate.toISOString(),
        closedAt: new Date(pastDate.getTime() + 45 * 60 * 1000).toISOString(),
        players: [
          {
            playerId: playerId,
            playerName: player.name,
            amountDue: Math.floor(Math.random() * 300) + 100,
            paid: isPaid,
            paymentMode: isPaid ? (Math.random() > 0.5 ? 'cash' : 'upi') : 'udhar'
          },
          {
            playerId: 'unknown',
            playerName: 'Guest Player',
            amountDue: 0,
            paid: true,
            paymentMode: 'cash'
          }
        ]
      };
    });
    
    sessionHistory = [...sessionHistory, ...ghostSessions] as any;
  }

  return (
    <>
      <PageHeader title={player.name} showBack />

      <div className="px-4 py-4 space-y-4">
        {/* Header Card */}
        <div className="rounded-2xl gold-border bg-card p-5 space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-mid/30 text-lg font-bold text-green-light heading">
              {player.name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div>
              <h2 className="heading text-xl text-ivory-ball">{player.name}</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Player since {formatDate(player.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-green-mid/15 p-3 text-center">
              <p className="text-lg font-bold text-ivory-ball heading">
                {player.totalSessions}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Sessions
              </p>
            </div>
            <div className="rounded-xl bg-green-mid/15 p-3 text-center">
              <p className="text-lg font-bold text-gold-cushion heading">
                {formatCurrency(player.totalPaid)}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Total Paid
              </p>
            </div>
            <div
              className={cn(
                'rounded-xl p-3 text-center',
                player.udharBalance > 0
                  ? 'bg-red-ball/15'
                  : 'bg-green-mid/15'
              )}
            >
              <p
                className={cn(
                  'text-lg font-bold heading',
                  player.udharBalance > 0
                    ? 'text-red-ball'
                    : 'text-green-light'
                )}
              >
                {formatCurrency(player.udharBalance)}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                Owes
              </p>
            </div>
          </div>
        </div>

        {/* Udhar Section */}
        {udharEntries.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="heading text-base text-red-ball flex items-center gap-2">
                <IndianRupee size={16} />
                Amount Owed
              </h3>
              <button className="rounded-lg bg-gold-cushion px-3 py-1.5 text-xs font-semibold text-black-ball active:scale-95">
                Settle All
              </button>
            </div>

            {udharEntries.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between rounded-xl border border-red-ball/20 bg-red-ball/5 p-3"
              >
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-ivory-ball">
                    {formatCurrency(entry.amount)}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span>T{entry.tableNumber}</span>
                    <span>·</span>
                    <span className="capitalize">{entry.gameMode}</span>
                    <span>·</span>
                    <span>{entry.frames} fr</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground/60">
                    {formatDate(entry.sessionDate)}
                  </p>
                </div>
                <button className="flex items-center gap-1 rounded-lg bg-green-mid/20 px-2.5 py-1.5 text-xs font-medium text-green-light hover:bg-green-mid/30 active:scale-95">
                  <CheckCircle2 size={12} />
                  Paid
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Session History */}
        <div className="space-y-2">
          <h3 className="heading text-base text-ivory-ball flex items-center gap-2">
            <Clock size={16} />
            Session History
          </h3>

          {sessionHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground/50 py-6 text-center">
              No session history yet
            </p>
          ) : (
            sessionHistory.map((session) => {
              const sp = session.players.find(
                (p) => p.playerId === playerId
              );
              const isPaid = sp?.paid ?? false;
              const isUdhar = sp?.paymentMode === 'udhar';

              return (
                <div
                  key={session.id}
                  className={cn(
                    'rounded-xl gold-border bg-card p-3 space-y-1.5',
                    isPaid && 'border-green-light/20',
                    isUdhar && 'border-red-ball/20'
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Hash size={10} />T{session.tableNumber}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <Gamepad2 size={10} />
                        <span className="capitalize">{session.gameMode}</span>
                      </span>
                      <span className="text-muted-foreground">
                        {session.totalFrames} fr
                      </span>
                    </div>
                    <span
                      className={cn(
                        'rounded-md px-2 py-0.5 text-[10px] font-semibold',
                        isPaid
                          ? 'bg-green-light/15 text-green-light'
                          : isUdhar
                          ? 'bg-red-ball/15 text-red-ball'
                          : 'bg-gold-cushion/15 text-gold-cushion'
                      )}
                    >
                      {isPaid ? 'PAID' : isUdhar ? 'UDHAR' : 'PENDING'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] text-muted-foreground/60">
                      {session.closedAt
                        ? formatDateTime(session.closedAt)
                        : formatDateTime(session.startedAt)}
                    </p>
                    <p className="text-sm font-semibold text-ivory-ball">
                      {sp ? formatCurrency(sp.amountDue) : '—'}
                    </p>
                  </div>
                  <p className="text-[10px] text-muted-foreground/50">
                    with{' '}
                    {session.players
                      .filter((p) => p.playerId !== playerId)
                      .map((p) => p.playerName.split(' ')[0])
                      .join(', ')}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
