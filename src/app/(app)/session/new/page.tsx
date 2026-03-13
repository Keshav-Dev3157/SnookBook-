'use client';

import { useState, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { useSessionStore } from '@/store/session-store';
import { usePlayerStore } from '@/store/player-store';
import { mockParlour } from '@/lib/mock-data';
import {
  formatCurrency,
  GAME_MODES,
  getFrameRate,
  getGameModeConfig,
} from '@/lib/constants';
import { cn } from '@/lib/utils';
import type { GameMode, Player, TableType } from '@/lib/types';
import {
  ChevronRight,
  Minus,
  Plus,
  Search,
  X,
  Play,
} from 'lucide-react';

const STEPS = ['Table', 'Mode', 'Players', 'Frames'];

function NewSessionContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { tables, startSession } = useSessionStore();
  const { players } = usePlayerStore();

  const preselectedTable = searchParams.get('table');

  const [step, setStep] = useState(preselectedTable ? 2 : 1);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(
    preselectedTable
  );
  const [selectedMode, setSelectedMode] = useState<GameMode | null>(null);
  const [selectedPlayers, setSelectedPlayers] = useState<Player[]>([]);
  const [playerSearch, setPlayerSearch] = useState('');
  const [totalFrames, setTotalFrames] = useState(1);

  // Derived
  const selectedTable = tables.find((t) => t.id === selectedTableId);
  const tableType: TableType = selectedTable?.type ?? 'normal';
  const rate = selectedMode ? getFrameRate(tableType, selectedMode) : 0;
  const totalAmount = totalFrames * rate;
  const modeConfig = selectedMode ? getGameModeConfig(selectedMode) : null;

  // Min frames: rummy needs 2, everything else 1
  const minFrames = selectedMode === 'rummy' ? 2 : 1;

  // Filter available tables
  const availableTables = tables.filter((t) => t.status === 'available');

  // Player search
  const searchResults = useMemo(() => {
    if (!playerSearch.trim()) return [];
    const q = playerSearch.toLowerCase();
    return players
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) &&
          !selectedPlayers.some((sp) => sp.id === p.id)
      )
      .slice(0, 5);
  }, [playerSearch, players, selectedPlayers]);

  // Step navigation
  const canProceed = () => {
    switch (step) {
      case 1:
        return !!selectedTableId;
      case 2:
        return !!selectedMode;
      case 3:
        if (!modeConfig) return false;
        return (
          selectedPlayers.length >= modeConfig.minPlayers &&
          selectedPlayers.length <= modeConfig.maxPlayers
        );
      case 4:
        return totalFrames >= minFrames;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleStartSession = () => {
    if (!selectedTable || !selectedMode) return;

    // Create real session in the store
    const newSessionId = startSession({
      tableId: selectedTable.id,
      tableNumber: selectedTable.number,
      tableType: selectedTable.type,
      gameMode: selectedMode,
      totalFrames,
      players: selectedPlayers,
    });

    // Navigate to the active session view
    router.replace(`/session/${newSessionId}`);
  };

  return (
    <>
      <PageHeader
        title="New Session"
        subtitle={
          selectedTable
            ? `Table ${selectedTable.number} — ${selectedTable.type === 'steel' ? 'Steel' : 'Normal'}`
            : 'Select a table'
        }
        showBack
      />

      <div className="px-4 py-3 space-y-4">
        {/* Progress */}
        <div className="flex items-center gap-1">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1 flex flex-col items-center gap-1">
              <div
                className={cn(
                  'h-1 w-full rounded-full transition-colors',
                  i + 1 <= step ? 'bg-gold-cushion' : 'bg-muted'
                )}
              />
              <span
                className={cn(
                  'text-[9px] font-medium',
                  i + 1 === step
                    ? 'text-gold-cushion'
                    : i + 1 < step
                    ? 'text-green-light'
                    : 'text-muted-foreground/40'
                )}
              >
                {s}
              </span>
            </div>
          ))}
        </div>

        {/* ===== STEP 1: TABLE ===== */}
        {step === 1 && (
          <div className="space-y-3 animate-in fade-in">
            <h2 className="heading text-lg text-ivory-ball">Select Table</h2>
            <div className="grid grid-cols-2 gap-3">
              {availableTables.map((table) => (
                <button
                  key={table.id}
                  onClick={() => setSelectedTableId(table.id)}
                  className={cn(
                    'rounded-2xl p-4 text-left transition-all active:scale-[0.97]',
                    selectedTableId === table.id
                      ? 'bg-gold-cushion/15 gold-border-strong gold-glow'
                      : 'bg-card gold-border hover:bg-green-mid/15'
                  )}
                >
                  <span className="heading text-xl text-ivory-ball">
                    T{table.number}
                  </span>
                  <br />
                  <span
                    className={cn(
                      'text-[11px] font-medium',
                      table.type === 'steel'
                        ? 'text-gold-cushion'
                        : 'text-green-light'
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
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== STEP 2: GAME MODE ===== */}
        {step === 2 && (
          <div className="space-y-3 animate-in fade-in">
            <h2 className="heading text-lg text-ivory-ball">Game Mode</h2>
            <div className="grid grid-cols-2 gap-3">
              {GAME_MODES.map((mode) => (
                <button
                  key={mode.value}
                  onClick={() => {
                    setSelectedMode(mode.value);
                    setSelectedPlayers([]);
                    setTotalFrames(mode.value === 'rummy' ? 2 : 1);
                  }}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-2xl p-4 transition-all active:scale-[0.97]',
                    selectedMode === mode.value
                      ? 'bg-gold-cushion/15 gold-border-strong gold-glow'
                      : 'bg-card gold-border hover:bg-green-mid/15'
                  )}
                >
                  <span className="text-2xl">{mode.icon}</span>
                  <span className="text-sm font-semibold text-ivory-ball">
                    {mode.label}
                  </span>
                  <span className="text-[10px] text-muted-foreground text-center">
                    {mode.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ===== STEP 3: ADD PLAYERS ===== */}
        {step === 3 && modeConfig && (
          <div className="space-y-3 animate-in fade-in">
            <div className="flex items-center justify-between">
              <h2 className="heading text-lg text-ivory-ball">Add Players</h2>
              <span className="text-xs text-muted-foreground">
                {selectedPlayers.length}/{modeConfig.maxPlayers}
              </span>
            </div>

            {selectedPlayers.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedPlayers.map((p) => (
                  <span
                    key={p.id}
                    className="flex items-center gap-1.5 rounded-full bg-green-mid/20 pl-3 pr-1.5 py-1.5 text-xs font-medium text-green-light"
                  >
                    {p.name.split(' ')[0]}
                    <button
                      onClick={() =>
                        setSelectedPlayers((prev) =>
                          prev.filter((sp) => sp.id !== p.id)
                        )
                      }
                      className="rounded-full p-0.5 hover:bg-red-ball/20 hover:text-red-ball"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {selectedPlayers.length < modeConfig.maxPlayers && (
              <>
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50"
                  />
                  <input
                    type="text"
                    value={playerSearch}
                    onChange={(e) => setPlayerSearch(e.target.value)}
                    placeholder="Search or add player..."
                    className="w-full rounded-xl border border-gold-cushion/15 bg-card py-2.5 pl-9 pr-3 text-sm text-ivory-ball placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-gold-cushion/40"
                    autoFocus
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck="false"
                  />
                </div>

                {playerSearch.trim() && (
                  <div className="space-y-1 rounded-xl bg-card gold-border p-2">
                    {searchResults.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedPlayers((prev) => [...prev, p]);
                          setPlayerSearch('');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-green-mid/15 active:bg-green-mid/25"
                      >
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-mid/20 text-[10px] font-bold text-green-light">
                          {p.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)}
                        </div>
                        <span className="text-sm text-ivory-ball">
                          {p.name}
                        </span>
                      </button>
                    ))}
                    {!searchResults.some(p => p.name.toLowerCase() === playerSearch.trim().toLowerCase()) && (
                      <button
                        type="button"
                        onClick={() => {
                          const newP: Player = {
                            id: `p-new-${Date.now()}`,
                            name: playerSearch.trim(),
                            createdAt: new Date().toISOString(),
                            parlourId: 'parlour-1',
                            totalSessions: 0,
                            totalPaid: 0,
                            udharBalance: 0,
                          };
                          setSelectedPlayers((prev) => [...prev, newP]);
                          setPlayerSearch('');
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-gold-cushion/10"
                      >
                        <Plus size={14} className="text-gold-cushion" />
                        <span className="text-sm text-gold-cushion">
                          Add &quot;{playerSearch.trim()}&quot;
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ===== STEP 4: FRAMES & START ===== */}
        {step === 4 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="heading text-lg text-ivory-ball">
              How many frames?
            </h2>

            <div className="rounded-2xl gold-border bg-card p-5 text-center">
              <p className="text-xs text-muted-foreground mb-3">
                Frames to play
              </p>
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={() =>
                    setTotalFrames(Math.max(minFrames, totalFrames - 1))
                  }
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-green-mid/20 text-ivory-ball active:scale-90"
                >
                  <Minus size={20} />
                </button>
                <span className="heading text-4xl text-gold-cushion min-w-[60px]">
                  {totalFrames}
                </span>
                <button
                  onClick={() => setTotalFrames(totalFrames + 1)}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-green-mid/20 text-ivory-ball active:scale-90"
                >
                  <Plus size={20} />
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                Rate: {formatCurrency(rate)}/frame
              </p>
              <p className="heading text-2xl text-gold-cushion mt-2">
                Estimated: {formatCurrency(totalAmount)}
              </p>
              <p className="text-[10px] text-muted-foreground/50 mt-1">
                You can adjust frames during or after the game
              </p>
            </div>

            {/* Session Summary */}
            <div className="rounded-2xl gold-border bg-card p-4 space-y-2">
              <p className="text-xs text-muted-foreground uppercase tracking-wider">
                Session Summary
              </p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ivory-ball/70">Table</span>
                <span className="text-ivory-ball font-medium">
                  T{selectedTable?.number} ({selectedTable?.type})
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ivory-ball/70">Mode</span>
                <span className="text-ivory-ball font-medium capitalize">
                  {modeConfig?.icon} {selectedMode}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-ivory-ball/70">Players</span>
                <span className="text-ivory-ball font-medium">
                  {selectedPlayers
                    .map((p) => p.name.split(' ')[0])
                    .join(', ')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 pt-2 pb-4">
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="flex-1 rounded-xl border border-gold-cushion/20 py-3 text-sm font-medium text-muted-foreground active:scale-[0.98]"
            >
              Back
            </button>
          )}
          {step < 4 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all active:scale-[0.98]',
                canProceed()
                  ? 'bg-gold-cushion text-black-ball hover:brightness-110'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              )}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={handleStartSession}
              disabled={!canProceed()}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition-all active:scale-[0.98]',
                canProceed()
                  ? 'bg-gold-cushion text-black-ball hover:brightness-110 gold-glow'
                  : 'bg-muted text-muted-foreground cursor-not-allowed'
              )}
            >
              <Play size={16} /> Start Session
            </button>
          )}
        </div>
      </div>
    </>
  );
}

export default function NewSessionPage() {
  return (
    <Suspense fallback={
      <div className="flex h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground animate-pulse">Loading setup...</p>
      </div>
    }>
      <NewSessionContent />
    </Suspense>
  );
}
