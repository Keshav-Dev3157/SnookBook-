'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { useSessionStore } from '@/store/session-store';
import {
  formatCurrency,
  getElapsedTime,
  getGameModeConfig,
  getFrameRate,
} from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { PaymentMode, Session } from '@/lib/types';
import {
  Activity,
  Hash,
  Users,
  X,
  Edit3,
  Minus,
  Plus,
  Trophy,
  ChevronRight,
  Check,
  Banknote,
  Smartphone,
  AlertTriangle,
  SquareX,
  RotateCcw,
} from 'lucide-react';

type CloseStep = 'confirm' | 'frames' | 'rummy-split' | 'split' | 'payment' | 'done';

export default function ActiveSessionPage() {
  const params = useParams();
  const router = useRouter();
  const sessionId = params.id as string;
  const { activeSessions, closeSession: storeClose, reopenSession } = useSessionStore();

  // Find the session from the store — this is the real source of truth
  const session = activeSessions.find((s) => s.id === sessionId);

  // Snapshot: preserved session data for the "done" screen after store removal
  const [closedSnapshot, setClosedSnapshot] = useState<Session | null>(null);
  const [reopenConfirm, setReopenConfirm] = useState(false);

  const [elapsed, setElapsed] = useState('');
  const [frames, setFrames] = useState(0);
  const [editingFrames, setEditingFrames] = useState(false);

  // Frame winner tracking (optional)
  const [showWinTracker, setShowWinTracker] = useState(false);
  const [frameWinners, setFrameWinners] = useState<
    { frame: number; winnerId: string; winnerName: string }[]
  >([]);

  // Close flow state
  const [closeStep, setCloseStep] = useState<CloseStep | null>(null);

  // Rummy per-player frames
  const [playerFrames, setPlayerFrames] = useState<Record<string, number>>({});

  // Payment split — applies to ALL modes (except rummy which uses per-player frames)
  const [splitType, setSplitType] = useState<'split' | 'one-pays'>('split');
  const [onePaysId, setOnePaysId] = useState<string | null>(null);

  // Payment modes per player
  const [playerPayments, setPlayerPayments] = useState<Record<string, PaymentMode>>({});

  // Initialize frames from session when it loads
  useEffect(() => {
    if (session) {
      setFrames(session.totalFrames);
    }
  }, [session]);

  // Timer
  useEffect(() => {
    if (!session) return;
    const update = () => setElapsed(getElapsedTime(session.startedAt));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [session]);

  // Use the live session or the snapshot (for done screen)
  const activeData = session || closedSnapshot;

  // Session not found AND no snapshot — truly missing
  if (!activeData) {
    return (
      <>
        <PageHeader title="Session" showBack />
        <div className="flex flex-col items-center gap-3 py-20 text-center px-6">
          <p className="text-muted-foreground">Session not found</p>
          <button
            onClick={() => router.replace('/dashboard')}
            className="rounded-xl bg-gold-cushion px-6 py-2.5 text-sm font-medium text-black-ball"
          >
            Back to Dashboard
          </button>
        </div>
      </>
    );
  }

  // ---- Derived values from session or snapshot ----
  const gameMode = getGameModeConfig(activeData.gameMode);
  const rate = getFrameRate(activeData.tableType, activeData.gameMode);
  const totalAmount = frames * rate;

  // Player win counts
  const winCounts: Record<string, number> = {};
  activeData.players.forEach((p) => (winCounts[p.playerId] = 0));
  frameWinners.forEach((fw) => {
    winCounts[fw.winnerId] = (winCounts[fw.winnerId] || 0) + 1;
  });

  // Log a frame winner
  const logFrameWinner = (playerId: string, playerName: string) => {
    if (frameWinners.length >= frames) return;
    setFrameWinners((prev) => [
      ...prev,
      { frame: prev.length + 1, winnerId: playerId, winnerName: playerName },
    ]);
  };

  const undoLastWinner = () => {
    setFrameWinners((prev) => prev.slice(0, -1));
  };

  // Rummy total check
  const rummyFrameTotal = Object.values(playerFrames).reduce((s, f) => s + f, 0);

  // Calculate per-player amounts based on the ACTUAL game mode
  const getPlayerAmounts = (): Record<string, number> => {
    const amounts: Record<string, number> = {};

    if (activeData.gameMode === 'rummy') {
      // Rummy: per-player frames × rate — each player pays for frames they lost
      activeData.players.forEach((p) => {
        const pf = playerFrames[p.playerId] || 0;
        amounts[p.playerId] = pf * rate;
      });
    } else {
      // Single, Double, Shuffle — all support split equally or one pays
      if (splitType === 'split') {
        activeData.players.forEach((p) => {
          amounts[p.playerId] = totalAmount / activeData.players.length;
        });
      } else if (onePaysId) {
        activeData.players.forEach((p) => {
          amounts[p.playerId] = p.playerId === onePaysId ? totalAmount : 0;
        });
      } else {
        activeData.players.forEach((p) => {
          amounts[p.playerId] = 0;
        });
      }
    }
    return amounts;
  };

  const playerAmounts = closeStep ? getPlayerAmounts() : {};

  // ---- Close flow navigation ----

  // Determine which close steps apply for this game mode
  const getCloseSteps = (): CloseStep[] => {
    const steps: CloseStep[] = ['confirm', 'frames'];
    if (activeData.gameMode === 'rummy') {
      steps.push('rummy-split');
    } else {
      // Single, Double, Shuffle — all get split choice (equally / one pays)
      steps.push('split');
    }
    steps.push('payment');
    return steps;
  };

  const closeSteps = getCloseSteps();

  const startCloseFlow = () => setCloseStep('confirm');

  const nextCloseStep = () => {
    if (closeStep === 'done') {
      router.replace('/dashboard');
      return;
    }
    const idx = closeSteps.indexOf(closeStep!);
    if (idx < closeSteps.length - 1) {
      setCloseStep(closeSteps[idx + 1]);
    } else {
      // We were on the last step (payment) — save snapshot then close
      const amounts = getPlayerAmounts();
      setClosedSnapshot({ ...activeData });
      storeClose({
        sessionId,
        finalFrames: frames,
        playerAmounts: amounts,
        playerPayments,
      });
      setCloseStep('done');
    }
  };

  const prevCloseStep = () => {
    const idx = closeSteps.indexOf(closeStep!);
    if (idx > 0) {
      setCloseStep(closeSteps[idx - 1]);
    }
  };

  const canProceedClose = () => {
    switch (closeStep) {
      case 'confirm':
        return true;
      case 'frames':
        return frames >= 1;
      case 'rummy-split':
        return rummyFrameTotal === frames;
      case 'split':
        if (splitType === 'one-pays') return !!onePaysId;
        return true;
      case 'payment':
        return activeData.players
          .filter((p) => (getPlayerAmounts()[p.playerId] || 0) > 0)
          .every((p) => playerPayments[p.playerId]);
      case 'done':
        return true;
      default:
        return false;
    }
  };

  // ============================
  // CLOSE FLOW SCREENS
  // ============================
  if (closeStep) {
    return (
      <>
        <PageHeader
          title="Close Session"
          subtitle={`Table ${activeData.tableNumber} · ${gameMode.icon} ${gameMode.label}`}
          showBack
          rightAction={
            closeStep !== 'done' ? (
              <button
                onClick={() => setCloseStep(null)}
                className="text-xs text-muted-foreground hover:text-ivory-ball"
              >
                Cancel
              </button>
            ) : undefined
          }
        />

        <div className="px-4 py-4 space-y-4">
          {/* Progress bar */}
          {closeStep !== 'done' && (
            <div className="flex items-center gap-1">
              {closeSteps.map((s, i) => {
                const currentIdx = closeSteps.indexOf(closeStep!);
                return (
                  <div
                    key={s}
                    className={cn(
                      'h-1 flex-1 rounded-full transition-colors',
                      i <= currentIdx ? 'bg-gold-cushion' : 'bg-muted'
                    )}
                  />
                );
              })}
            </div>
          )}

          {/* ===== CONFIRM ===== */}
          {closeStep === 'confirm' && (
            <div className="space-y-4 animate-in fade-in">
              <div className="rounded-2xl gold-border bg-card p-5 text-center space-y-2">
                <SquareX size={32} className="mx-auto text-gold-cushion" />
                <h2 className="heading text-xl text-ivory-ball">
                  End this session?
                </h2>
                <p className="text-sm text-muted-foreground">
                  Table {activeData.tableNumber} · {gameMode.icon} {gameMode.label} · {elapsed}
                </p>
                <p className="text-sm text-ivory-ball/60 mt-1">
                  {activeData.players.map((p) => p.playerName.split(' ')[0]).join(', ')}
                </p>
                <p className="text-xs text-muted-foreground/60 mt-2">
                  You&apos;ll confirm final frames and collect payment next.
                </p>
              </div>
            </div>
          )}

          {/* ===== FINAL FRAME COUNT ===== */}
          {closeStep === 'frames' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="heading text-lg text-ivory-ball">
                Final frame count
              </h2>
              <p className="text-xs text-muted-foreground -mt-2">
                Adjust if players played more or fewer frames than planned
              </p>

              <div className="rounded-2xl gold-border bg-card p-5 text-center">
                <div className="flex items-center justify-center gap-6">
                  <button
                    onClick={() => setFrames(Math.max(1, frames - 1))}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-green-mid/20 text-ivory-ball active:scale-90"
                  >
                    <Minus size={20} />
                  </button>
                  <span className="heading text-4xl text-gold-cushion min-w-[60px]">
                    {frames}
                  </span>
                  <button
                    onClick={() => setFrames(frames + 1)}
                    className="flex h-12 w-12 items-center justify-center rounded-full bg-green-mid/20 text-ivory-ball active:scale-90"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  {formatCurrency(rate)}/frame
                </p>
                <p className="heading text-2xl text-gold-cushion mt-2">
                  Total: {formatCurrency(totalAmount)}
                </p>
              </div>

              {/* Frame winners summary if any were logged */}
              {frameWinners.length > 0 && (
                <div className="rounded-xl gold-border bg-card p-3 space-y-1">
                  <p className="text-xs text-muted-foreground">
                    Frame winners logged:
                  </p>
                  {frameWinners.map((fw) => (
                    <div key={fw.frame} className="flex items-center justify-between text-xs">
                      <span className="text-ivory-ball/70">Frame {fw.frame}</span>
                      <span className="text-gold-cushion font-medium">🏆 {fw.winnerName.split(' ')[0]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ===== RUMMY: PER-PLAYER FRAMES ===== */}
          {closeStep === 'rummy-split' && (
            <div className="space-y-3 animate-in fade-in">
              <h2 className="heading text-lg text-ivory-ball">
                Frames per player
              </h2>
              <p className="text-xs text-muted-foreground -mt-1">
                How many frames did each player lose? Must total {frames}.
              </p>

              {activeData.players.map((p) => {
                const pf = playerFrames[p.playerId] || 0;
                return (
                  <div key={p.playerId} className="flex items-center justify-between rounded-xl bg-card gold-border p-3">
                    <div>
                      <span className="text-sm text-ivory-ball">{p.playerName.split(' ')[0]}</span>
                      <span className="text-xs text-muted-foreground ml-2">{formatCurrency(pf * rate)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setPlayerFrames((prev) => ({ ...prev, [p.playerId]: Math.max(0, pf - 1) }))}
                        disabled={pf === 0}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full transition-all",
                          pf === 0 ? "opacity-30 bg-muted/20" : "bg-green-mid/20 active:scale-90"
                        )}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="text-lg font-bold text-gold-cushion heading min-w-[24px] text-center">{pf}</span>
                      <button
                        onClick={() => {
                          if (rummyFrameTotal < frames) {
                            setPlayerFrames((prev) => ({ ...prev, [p.playerId]: pf + 1 }));
                          }
                        }}
                        disabled={rummyFrameTotal >= frames}
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full transition-all",
                          rummyFrameTotal >= frames ? "opacity-30 bg-muted/20" : "bg-green-mid/20 active:scale-90"
                        )}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className={cn('text-xs font-medium text-center py-1', rummyFrameTotal === frames ? 'text-green-light' : 'text-red-ball')}>
                {rummyFrameTotal}/{frames} frames assigned{rummyFrameTotal === frames && ' ✓'}
              </div>
            </div>
          )}

          {/* ===== SPLIT (All modes except Rummy) ===== */}
          {closeStep === 'split' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="heading text-lg text-ivory-ball">Payment Split</h2>
              <p className="text-xs text-muted-foreground -mt-2">
                {activeData.players.length} players · {formatCurrency(totalAmount)} total
              </p>

              <div className="flex gap-2">
                <button
                  onClick={() => setSplitType('split')}
                  className={cn(
                    'flex-1 rounded-xl py-3 text-sm font-medium transition-all active:scale-[0.97]',
                    splitType === 'split'
                      ? 'bg-gold-cushion text-black-ball'
                      : 'bg-card gold-border text-muted-foreground'
                  )}
                >
                  Split Equally
                </button>
                <button
                  onClick={() => setSplitType('one-pays')}
                  className={cn(
                    'flex-1 rounded-xl py-3 text-sm font-medium transition-all active:scale-[0.97]',
                    splitType === 'one-pays'
                      ? 'bg-gold-cushion text-black-ball'
                      : 'bg-card gold-border text-muted-foreground'
                  )}
                >
                  One Pays
                </button>
              </div>

              {splitType === 'one-pays' && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">Who pays the full amount?</p>
                  {activeData.players.map((p) => (
                    <button
                      key={p.playerId}
                      onClick={() => setOnePaysId(p.playerId)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-xl p-3 transition-all active:scale-[0.98]',
                        onePaysId === p.playerId ? 'bg-gold-cushion/15 gold-border-strong' : 'bg-card gold-border'
                      )}
                    >
                      <span className="text-sm text-ivory-ball">{p.playerName}</span>
                      {onePaysId === p.playerId && <Check size={16} className="text-gold-cushion" />}
                    </button>
                  ))}
                </div>
              )}

              {/* Amount preview */}
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Each player pays</p>
                {activeData.players.map((p) => (
                  <div key={p.playerId} className="flex items-center justify-between rounded-xl bg-card gold-border p-3">
                    <span className="text-sm text-ivory-ball">{p.playerName}</span>
                    <span className="text-sm font-bold text-gold-cushion heading">{formatCurrency(playerAmounts[p.playerId] || 0)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== PAYMENT MODE ===== */}
          {closeStep === 'payment' && (
            <div className="space-y-4 animate-in fade-in">
              <h2 className="heading text-lg text-ivory-ball">How are they paying?</h2>

              {activeData.players
                .filter((p) => (getPlayerAmounts()[p.playerId] || 0) > 0)
                .map((p) => (
                  <div key={p.playerId} className="rounded-2xl gold-border bg-card p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-ivory-ball">{p.playerName}</span>
                      <span className="text-sm font-bold text-gold-cushion heading">
                        {formatCurrency(getPlayerAmounts()[p.playerId] || 0)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {([
                        { mode: 'cash' as PaymentMode, icon: Banknote, label: 'Cash' },
                        { mode: 'upi' as PaymentMode, icon: Smartphone, label: 'UPI' },
                        { mode: 'udhar' as PaymentMode, icon: AlertTriangle, label: 'Udhar' },
                      ] as const).map((pm) => {
                        const Icon = pm.icon;
                        const isSelected = playerPayments[p.playerId] === pm.mode;
                        return (
                          <button
                            key={pm.mode}
                            onClick={() =>
                              setPlayerPayments((prev) => ({ ...prev, [p.playerId]: pm.mode }))
                            }
                            className={cn(
                              'flex flex-col items-center gap-1.5 rounded-xl py-3 text-xs font-medium transition-all active:scale-95 gold-border',
                              isSelected ? 'gold-border-strong' : ''
                            )}
                            style={{
                              backgroundColor: isSelected
                                ? pm.mode === 'cash' ? 'rgba(200,230,201,0.15)' : pm.mode === 'upi' ? 'rgba(201,162,39,0.15)' : 'rgba(198,40,40,0.15)'
                                : 'rgba(27,52,34,0.5)',
                              color: isSelected
                                ? pm.mode === 'cash' ? '#C8E6C9' : pm.mode === 'upi' ? '#C9A227' : '#C62828'
                                : '#8BA68F',
                            }}
                          >
                            <Icon size={18} />
                            {pm.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* ===== DONE ===== */}
          {closeStep === 'done' && (
            <div className="space-y-4 animate-in fade-in text-center py-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-mid/30">
                <Check size={32} className="text-green-light" />
              </div>
              <h2 className="heading text-xl text-ivory-ball">Session Closed!</h2>
              <p className="text-sm text-muted-foreground">
                Table {activeData.tableNumber} is now available · Saved to Log
              </p>

              {/* Summary */}
              <div className="rounded-2xl gold-border bg-card p-4 text-left space-y-2 mt-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Mode</span>
                  <span className="text-ivory-ball font-medium">{gameMode.icon} {gameMode.label}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Frames</span>
                  <span className="text-ivory-ball font-medium">{frames}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total</span>
                  <span className="heading text-lg text-gold-cushion">{formatCurrency(totalAmount)}</span>
                </div>
                <div className="border-t border-gold-cushion/10 my-1" />
                {activeData.players.map((p) => {
                  const amt = getPlayerAmounts()[p.playerId] || 0;
                  if (amt <= 0) return null;
                  return (
                    <div key={p.playerId} className="flex items-center justify-between text-sm">
                      <span className="text-ivory-ball/70">{p.playerName}</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            'rounded px-1.5 py-0.5 text-[10px] font-medium uppercase',
                            playerPayments[p.playerId] === 'cash' && 'bg-green-light/15 text-green-light',
                            playerPayments[p.playerId] === 'upi' && 'bg-gold-cushion/15 text-gold-cushion',
                            playerPayments[p.playerId] === 'udhar' && 'bg-red-ball/15 text-red-ball'
                          )}
                        >
                          {playerPayments[p.playerId] || '—'}
                        </span>
                        <span className="font-medium text-ivory-ball">{formatCurrency(amt)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reopen with confirmation */}
              {!reopenConfirm ? (
                <button
                  onClick={() => setReopenConfirm(true)}
                  className="w-full flex items-center justify-center gap-2 rounded-xl border border-dashed border-gold-cushion/30 py-3 text-sm font-medium text-gold-cushion/70 hover:border-gold-cushion/50 hover:text-gold-cushion active:scale-[0.98] mt-2"
                >
                  <RotateCcw size={14} /> Reopen this session
                </button>
              ) : (
                <div className="rounded-xl gold-border bg-card p-4 space-y-3 text-left mt-2">
                  <p className="text-sm text-ivory-ball">Reopen this session on Table {activeData.tableNumber}?</p>
                  <p className="text-xs text-muted-foreground">The same players and game mode will be restored. The table will be marked as in-session.</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setReopenConfirm(false)}
                      className="flex-1 rounded-xl border border-gold-cushion/20 py-2.5 text-sm text-muted-foreground active:scale-[0.98]"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => {
                        if (!closedSnapshot) return;
                        const newId = reopenSession(closedSnapshot.id);
                        if (newId) {
                          router.replace(`/session/${newId}`);
                        } else {
                          // Table might be occupied
                          setReopenConfirm(false);
                          alert('Table is currently in use. Cannot reopen.');
                        }
                      }}
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-gold-cushion py-2.5 text-sm font-semibold text-black-ball active:scale-[0.98]"
                    >
                      <RotateCcw size={14} /> Reopen
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Close Flow Navigation */}
          <div className="flex gap-3 pt-2 pb-4">
            {closeStep !== 'done' && closeStep !== 'confirm' && (
              <button
                onClick={prevCloseStep}
                className="flex-1 rounded-xl border border-gold-cushion/20 py-3 text-sm font-medium text-muted-foreground active:scale-[0.98]"
              >
                Back
              </button>
            )}
            <button
              onClick={nextCloseStep}
              disabled={!canProceedClose()}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all active:scale-[0.98]',
                canProceedClose()
                  ? closeStep === 'done'
                    ? 'bg-green-mid text-ivory-ball'
                    : 'bg-gold-cushion text-black-ball hover:brightness-110'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              )}
            >
              {closeStep === 'confirm' && <>Yes, Close <ChevronRight size={16} /></>}
              {closeStep === 'frames' && <>Next <ChevronRight size={16} /></>}
              {(closeStep === 'split' || closeStep === 'rummy-split') && <>Next <ChevronRight size={16} /></>}
              {closeStep === 'payment' && <><Check size={16} /> Confirm & Close</>}
              {closeStep === 'done' && <>Back to Dashboard</>}
            </button>
          </div>
        </div>
      </>
    );
  }

  // ============================
  // LIVE SESSION VIEW
  // ============================
  return (
    <>
      <PageHeader
        title={`Table ${activeData.tableNumber}`}
        subtitle="Live Session"
        showBack
      />

      <div className="px-4 py-4 space-y-4">
        {/* Timer Card */}
        <div className="rounded-2xl gold-border bg-gradient-to-br from-green-mid/40 to-green-baize/40 p-6 text-center gold-glow">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Activity size={16} className="text-gold-cushion animate-pulse-gold" />
            <span className="text-xs font-medium text-gold-cushion">IN SESSION</span>
          </div>
          <p className="heading text-4xl text-ivory-ball">{elapsed}</p>
          <p className="text-xs text-muted-foreground mt-2">
            Started {new Date(activeData.startedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </p>
        </div>

        {/* Session Details */}
        <div className="rounded-2xl gold-border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl">{gameMode.icon}</span>
              <div>
                <p className="text-sm font-semibold text-ivory-ball">{gameMode.label} Mode</p>
                <p className="text-[11px] text-muted-foreground">{gameMode.description}</p>
              </div>
            </div>
            <span
              className={cn(
                'rounded-md px-2 py-0.5 text-[11px] font-medium',
                activeData.tableType === 'steel' ? 'bg-gold-cushion/15 text-gold-cushion' : 'bg-green-light/15 text-green-light'
              )}
            >
              {activeData.tableType === 'steel' ? 'Steel' : 'Normal'}
            </span>
          </div>

          {/* Frames — editable */}
          <div className="flex items-center justify-between rounded-xl bg-muted/50 p-3">
            <div className="flex items-center gap-2">
              <Hash size={14} className="text-muted-foreground" />
              <span className="text-sm text-ivory-ball/80">Frames</span>
            </div>
            {editingFrames ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setFrames(Math.max(1, frames - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-green-mid/20 active:scale-90"
                >
                  <Minus size={14} />
                </button>
                <span className="heading text-lg text-gold-cushion min-w-[24px] text-center">{frames}</span>
                <button
                  onClick={() => setFrames(frames + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-green-mid/20 active:scale-90"
                >
                  <Plus size={14} />
                </button>
                <button onClick={() => setEditingFrames(false)} className="text-green-light text-xs font-medium">
                  Done
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gold-cushion heading">{frames}</span>
                <button onClick={() => setEditingFrames(true)} className="text-muted-foreground hover:text-ivory-ball">
                  <Edit3 size={13} />
                </button>
              </div>
            )}
          </div>

          {/* Amount */}
          <div className="flex items-center justify-between rounded-xl bg-muted/50 p-3">
            <span className="text-sm text-ivory-ball/80">Estimated</span>
            <span className="heading text-lg text-gold-cushion">{formatCurrency(totalAmount)}</span>
          </div>

          {/* Players */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
              <Users size={12} />
              Players ({activeData.players.length})
            </div>
            {activeData.players.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2">
                <span className="text-sm text-ivory-ball/80">{p.playerName}</span>
                {winCounts[p.playerId] > 0 && (
                  <span className="flex items-center gap-1 text-xs text-gold-cushion font-medium">
                    <Trophy size={11} />
                    {winCounts[p.playerId]} won
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Frame Winner Tracker (Optional) */}
        <div className="rounded-2xl gold-border bg-card overflow-hidden">
          <button
            onClick={() => setShowWinTracker(!showWinTracker)}
            className="flex w-full items-center justify-between p-4 active:bg-green-mid/10"
          >
            <div className="flex items-center gap-2">
              <Trophy size={16} className="text-gold-cushion" />
              <div className="text-left">
                <p className="text-sm font-medium text-ivory-ball">Track Frame Winners</p>
                <p className="text-[10px] text-muted-foreground">Optional · Log who won each frame</p>
              </div>
            </div>
            <span className="text-xs text-muted-foreground">{frameWinners.length} logged</span>
          </button>

          {showWinTracker && (
            <div className="border-t border-gold-cushion/10 p-4 space-y-3 animate-in slide-in-from-top-1">
              {frameWinners.length >= frames ? (
                <div className="rounded-xl bg-gold-cushion/10 p-4 text-center border border-gold-cushion/20">
                  <p className="text-sm font-medium text-gold-cushion">All {frames} frames logged! 🎯</p>
                  <p className="text-xs text-muted-foreground mt-1">If more frames were played, increase the frame count.</p>
                </div>
              ) : (
                <>
                  <p className="text-xs text-muted-foreground">
                    Tap the player who won frame {frameWinners.length + 1}:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {activeData.players.map((p) => (
                      <button
                        key={p.playerId}
                        onClick={() => logFrameWinner(p.playerId, p.playerName)}
                        className="rounded-xl bg-green-mid/20 py-3 text-sm font-medium text-ivory-ball hover:bg-green-mid/30 active:scale-95 active:bg-gold-cushion/15"
                      >
                        {p.playerName.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {frameWinners.length > 0 && (
                <div className="space-y-1">
                  {frameWinners.map((fw) => (
                    <div key={fw.frame} className="flex items-center justify-between text-xs rounded-lg bg-muted/30 px-3 py-1.5">
                      <span className="text-muted-foreground">Frame {fw.frame}</span>
                      <span className="text-gold-cushion font-medium">🏆 {fw.winnerName.split(' ')[0]}</span>
                    </div>
                  ))}
                  <button onClick={undoLastWinner} className="flex items-center gap-1 text-xs text-red-ball/60 hover:text-red-ball mt-1">
                    <X size={10} />
                    Undo last
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Close Session Button */}
        <button
          onClick={startCloseFlow}
          className="w-full rounded-xl bg-gold-cushion py-3.5 text-sm font-bold text-black-ball transition-all hover:brightness-110 active:scale-[0.98] gold-glow"
        >
          Close Session
        </button>
      </div>
    </>
  );
}
