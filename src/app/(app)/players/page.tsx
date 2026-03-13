'use client';

import { PageHeader } from '@/components/layout/page-header';
import { Search, Plus, IndianRupee } from 'lucide-react';
import { usePlayerStore } from '@/store/player-store';
import { formatCurrency } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function PlayersPage() {
  const { players, searchQuery, setSearchQuery, filteredPlayers, addPlayer } =
    usePlayerStore();
  const router = useRouter();
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');

  const filtered = filteredPlayers();

  const handleAdd = () => {
    if (newName.trim()) {
      addPlayer(newName.trim());
      setNewName('');
      setShowAdd(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Players"
        subtitle={`${players.length} registered`}
        rightAction={
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-cushion/15 text-gold-cushion transition-colors hover:bg-gold-cushion/25 active:scale-95"
            aria-label="Add player"
          >
            <Plus size={18} />
          </button>
        }
      />

      <div className="px-4 py-3">
        {/* Add Player Inline */}
        {showAdd && (
          <div className="mb-3 flex gap-2 animate-in slide-in-from-top-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Player name"
              className="flex-1 rounded-xl border border-gold-cushion/20 bg-card px-3 py-2.5 text-sm text-ivory-ball placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-gold-cushion/40"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') setShowAdd(false);
              }}
            />
            <button
              onClick={handleAdd}
              className="rounded-xl bg-gold-cushion px-4 py-2.5 text-sm font-semibold text-black-ball active:scale-95"
            >
              Add
            </button>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-4">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground/50"
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search players..."
            className="w-full rounded-xl border border-gold-cushion/15 bg-card py-2.5 pl-9 pr-3 text-sm text-ivory-ball placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-gold-cushion/40"
          />
        </div>

        {/* Player List */}
        <div className="space-y-2">
          {filtered.map((player) => (
            <button
              key={player.id}
              onClick={() => router.push(`/players/${player.id}`)}
              className="flex w-full items-center justify-between rounded-2xl gold-border bg-card p-4 transition-all hover:bg-green-mid/15 active:scale-[0.98]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-mid/30 text-sm font-semibold text-green-light">
                  {player.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div className="text-left">
                  <p className="text-sm font-medium text-ivory-ball">
                    {player.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {player.totalSessions} sessions
                  </p>
                </div>
              </div>
              <div className="text-right">
                {player.udharBalance > 0 ? (
                  <span className="flex items-center gap-0.5 text-sm font-semibold text-red-ball">
                    <IndianRupee size={12} />
                    {Math.round(player.udharBalance).toLocaleString('en-IN')}
                  </span>
                ) : (
                  <span className="text-xs font-medium text-green-light/60">
                    ₹0 owed
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-16 text-muted-foreground/50">
            <Search size={32} />
            <p className="text-sm">No players found</p>
          </div>
        )}
      </div>
    </>
  );
}
