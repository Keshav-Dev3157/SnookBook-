// ===== SnookBook Type Definitions =====

export type TableType = 'normal' | 'steel' | 'mini';
export type GameMode = 'single' | 'double' | 'rummy' | 'shuffle';
export type PaymentMode = 'cash' | 'upi' | 'udhar';
export type UserRole = 'owner' | 'manager' | 'staff';
export type TableStatus = 'available' | 'in-session';

export interface Parlour {
  id: string;
  name: string;
  frameRateNormal: number;
  frameRateSteel: number;
  frameRateRummyNormal: number;
  frameRateRummySteel: number;
}

export interface Table {
  id: string;
  number: number;
  type: TableType;
  parlourId: string;
  status: TableStatus;
  activeSessionId?: string;
}

export interface Player {
  id: string;
  name: string;
  createdAt: string;
  parlourId: string;
  totalSessions: number;
  totalPaid: number;
  udharBalance: number;
}

export interface Staff {
  id: string;
  name: string;
  pinHash: string;
  phone?: string;
  role: UserRole;
  parlourId: string;
}

export interface Session {
  id: string;
  tableId: string;
  tableNumber: number;
  tableType: TableType;
  gameMode: GameMode;
  totalFrames: number;
  totalAmount: number;
  startedAt: string;
  closedAt?: string;
  createdBy: string;
  parlourId: string;
  players: SessionPlayer[];
}

export interface SessionPlayer {
  id: string;
  sessionId: string;
  playerId: string;
  playerName: string;
  framesPaid: number;
  amountDue: number;
  paymentMode: PaymentMode;
  paid: boolean;
}

export interface UdharEntry {
  id: string;
  playerId: string;
  playerName: string;
  sessionPlayerId: string;
  amount: number;
  settled: boolean;
  settledAt?: string;
  settledMode?: 'cash' | 'upi';
  parlourId: string;
  // Denormalized for display
  sessionDate: string;
  gameMode: GameMode;
  tableNumber: number;
  frames: number;
}

export interface AuditLog {
  id: string;
  staffId: string;
  staffName: string;
  action: string;
  details: string;
  timestamp: string;
  parlourId: string;
}

// ===== Form / UI Types =====

export interface NewSessionForm {
  tableId: string;
  gameMode: GameMode | null;
  players: Player[];
  totalFrames: number;
  // Per-player frame allocation (for rummy mode)
  playerFrames: Record<string, number>;
  // Per-player payment info
  playerPayments: Record<string, {
    amount: number;
    paymentMode: PaymentMode;
  }>;
  // Single mode: who pays
  singlePayerType: 'split' | 'one-pays';
  singlePayerId?: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}
