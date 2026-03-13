// ===== SnookBook Constants =====

import type { GameMode, TableType } from './types';

// ----- Frame Rates (default, pulled from Parlour settings in prod) -----
export const DEFAULT_RATES: Record<string, number> = {
  'normal-standard': 60,
  'steel-standard': 100,
  'normal-rummy': 100,
  'steel-rummy': 120,
};

export function getFrameRate(tableType: TableType, gameMode: GameMode): number {
  const isRummy = gameMode === 'rummy';
  const key = `${tableType}-${isRummy ? 'rummy' : 'standard'}`;
  return DEFAULT_RATES[key] ?? 60;
}

// ----- Game Modes -----
export const GAME_MODES: {
  value: GameMode;
  label: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  icon: string;
}[] = [
  {
    value: 'single',
    label: 'Single',
    description: '2 players, 1v1',
    minPlayers: 2,
    maxPlayers: 2,
    icon: '🎯',
  },
  {
    value: 'double',
    label: 'Double',
    description: '4 players, 2 pairs',
    minPlayers: 4,
    maxPlayers: 4,
    icon: '👥',
  },
  {
    value: 'rummy',
    label: 'Rummy',
    description: '2+ players, pay per frame lost',
    minPlayers: 2,
    maxPlayers: 10,
    icon: '🃏',
  },
  {
    value: 'shuffle',
    label: 'Shuffle',
    description: '2+ players, flexible split',
    minPlayers: 2,
    maxPlayers: 10,
    icon: '🔀',
  },
];

export function getGameModeConfig(mode: GameMode) {
  return GAME_MODES.find(m => m.value === mode)!;
}

// ----- Navigation -----
export const NAV_ITEMS = [
  { label: 'Home', href: '/dashboard', icon: 'LayoutGrid' },
  { label: 'Players', href: '/players', icon: 'Users' },
  { label: 'Udhar', href: '/udhar', icon: 'IndianRupee' },
  { label: 'Log', href: '/log', icon: 'ClipboardList' },
  { label: 'Settings', href: '/settings', icon: 'Settings' },
] as const;

// ----- Formatting Helpers -----
export function formatCurrency(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatDateTime(dateStr: string): string {
  return `${formatDate(dateStr)}, ${formatTime(dateStr)}`;
}

export function getElapsedTime(startedAt: string): string {
  const start = new Date(startedAt).getTime();
  const now = Date.now();
  const diff = Math.floor((now - start) / 1000);
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m ${seconds}s`;
}

// ----- App Info -----
export const APP_NAME = 'SnookBook';
export const APP_DESCRIPTION = 'Snooker Parlour Manager';
