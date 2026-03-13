// ===== SnookBook Session Store =====

import { create } from 'zustand';
import type { Session, Table, GameMode, Player, PaymentMode, TableType } from '@/lib/types';
import { mockSessions, mockTables, mockClosedSessions, mockParlour } from '@/lib/mock-data';

interface SessionState {
  tables: Table[];
  activeSessions: Session[];
  closedSessions: Session[];
  rates: Record<string, { standard: number, rummy: number }>;

  // Actions
  setTables: (tables: Table[]) => void;
  setActiveSessions: (sessions: Session[]) => void;
  updateRate: (tableType: string, mode: 'standard' | 'rummy', val: number) => void;
  getFrameRate: (tableType: string, gameMode: GameMode) => number;

  // Start a new session — creates a Session in activeSessions and marks table in-session
  startSession: (params: {
    tableId: string;
    tableNumber: number;
    tableType: TableType;
    gameMode: GameMode;
    totalFrames: number;
    players: Player[];
  }) => string; // returns new session ID

  // Close a session — moves to closedSessions and marks table available
  closeSession: (params: {
    sessionId: string;
    finalFrames: number;
    playerAmounts: Record<string, number>;
    playerPayments: Record<string, PaymentMode>;
  }) => void;

  // Reopen a closed session — moves back to activeSessions
  reopenSession: (sessionId: string) => string | null;

  // Update frames on an active session
  updateSessionFrames: (sessionId: string, frames: number) => void;
}

export const useSessionStore = create<SessionState>()((set, get) => ({
  tables: mockTables,
  activeSessions: mockSessions,
  closedSessions: [...mockClosedSessions],
  rates: {
    normal: { standard: mockParlour.frameRateNormal, rummy: mockParlour.frameRateRummyNormal },
    steel: { standard: mockParlour.frameRateSteel, rummy: mockParlour.frameRateRummySteel },
    mini: { standard: 40, rummy: 60 } // Default for any new 'mini' table
  },

  setTables: (tables) => set({ tables }),
  setActiveSessions: (sessions) => set({ activeSessions: sessions }),
  
  updateRate: (tableType, mode, val) => set((state) => ({
    rates: {
      ...state.rates,
      [tableType]: {
        ...(state.rates[tableType] || { standard: 60, rummy: 100 }),
        [mode]: val
      }
    }
  })),

  getFrameRate: (tableType, gameMode) => {
    const isRummy = gameMode === 'rummy';
    const rateConfig = get().rates[tableType] || { standard: 60, rummy: 100 };
    return isRummy ? rateConfig.rummy : rateConfig.standard;
  },

  startSession: ({ tableId, tableNumber, tableType, gameMode, totalFrames, players }) => {
    const sessionId = `s-${Date.now()}`;
    const rate = get().getFrameRate(tableType, gameMode);
    const totalAmount = totalFrames * rate;
    const playerCount = players.length;

    const newSession: Session = {
      id: sessionId,
      tableId,
      tableNumber,
      tableType,
      gameMode,
      totalFrames,
      totalAmount,
      startedAt: new Date().toISOString(),
      createdBy: 'staff-1',
      parlourId: 'parlour-1',
      players: players.map((p, i) => ({
        id: `sp-${sessionId}-${i}`,
        sessionId,
        playerId: p.id,
        playerName: p.name,
        framesPaid: totalFrames,
        amountDue: totalAmount / playerCount,
        paymentMode: 'cash' as PaymentMode,
        paid: false,
      })),
    };

    set((state) => ({
      activeSessions: [...state.activeSessions, newSession],
      tables: state.tables.map((t) =>
        t.id === tableId
          ? { ...t, status: 'in-session' as const, activeSessionId: sessionId }
          : t
      ),
    }));

    return sessionId;
  },

  closeSession: ({ sessionId, finalFrames, playerAmounts, playerPayments }) => {
    const session = get().activeSessions.find((s) => s.id === sessionId);
    if (!session) return;

    // Build the closed session with final data
    const closedSession: Session = {
      ...session,
      totalFrames: finalFrames,
      totalAmount: Object.values(playerAmounts).reduce((sum, a) => sum + a, 0),
      closedAt: new Date().toISOString(),
      players: session.players.map((p) => ({
        ...p,
        amountDue: playerAmounts[p.playerId] || 0,
        paymentMode: playerPayments[p.playerId] || p.paymentMode,
        paid: (playerPayments[p.playerId] || 'cash') !== 'udhar',
        framesPaid: finalFrames,
      })),
    };

    set((state) => ({
      activeSessions: state.activeSessions.filter((s) => s.id !== sessionId),
      closedSessions: [closedSession, ...state.closedSessions],
      tables: state.tables.map((t) =>
        t.id === session.tableId
          ? { ...t, status: 'available' as const, activeSessionId: undefined }
          : t
      ),
    }));
  },

  reopenSession: (sessionId) => {
    const closed = get().closedSessions.find((s) => s.id === sessionId);
    if (!closed) return null;

    // Check if the table is available
    const table = get().tables.find((t) => t.id === closed.tableId);
    if (!table || table.status === 'in-session') return null;

    const newId = `s-${Date.now()}`;
    const reopened: Session = {
      ...closed,
      id: newId,
      closedAt: undefined,
      startedAt: new Date().toISOString(),
      players: closed.players.map((p, i) => ({
        ...p,
        id: `sp-${newId}-${i}`,
        sessionId: newId,
        paid: false,
      })),
    };

    set((state) => ({
      closedSessions: state.closedSessions.filter((s) => s.id !== sessionId),
      activeSessions: [...state.activeSessions, reopened],
      tables: state.tables.map((t) =>
        t.id === closed.tableId
          ? { ...t, status: 'in-session' as const, activeSessionId: newId }
          : t
      ),
    }));

    return newId;
  },

  updateSessionFrames: (sessionId, frames) => {
    set((state) => ({
      activeSessions: state.activeSessions.map((s) =>
        s.id === sessionId ? { ...s, totalFrames: frames } : s
      ),
    }));
  },
}));
