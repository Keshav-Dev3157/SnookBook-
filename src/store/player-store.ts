// ===== SnookBook Player Store =====

import { create } from 'zustand';
import type { Player } from '@/lib/types';
import { mockPlayers } from '@/lib/mock-data';

interface PlayerState {
  players: Player[];
  searchQuery: string;

  // Computed
  filteredPlayers: () => Player[];

  // Actions
  setPlayers: (players: Player[]) => void;
  setSearchQuery: (query: string) => void;
  addPlayer: (name: string) => void;
}

export const usePlayerStore = create<PlayerState>()((set, get) => ({
  players: mockPlayers,
  searchQuery: '',

  filteredPlayers: () => {
    const { players, searchQuery } = get();
    if (!searchQuery.trim()) return players;
    const q = searchQuery.toLowerCase();
    return players.filter((p) => p.name.toLowerCase().includes(q));
  },

  setPlayers: (players) => set({ players }),

  setSearchQuery: (query) => set({ searchQuery: query }),

  addPlayer: (name) =>
    set((state) => ({
      players: [
        ...state.players,
        {
          id: `p-${Date.now()}`,
          name,
          createdAt: new Date().toISOString(),
          parlourId: 'parlour-1',
          totalSessions: 0,
          totalPaid: 0,
          udharBalance: 0,
        },
      ],
    })),
}));
