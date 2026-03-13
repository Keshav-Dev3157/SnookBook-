// ===== SnookBook Mock Data =====
// Used for UI development — will be replaced by Supabase queries later

import type { Player, Session, Table, UdharEntry, Staff, Parlour, AuditLog } from './types';

// ----- Parlour -----
export const mockParlour: Parlour = {
  id: 'parlour-1',
  name: 'Legacy Snook Nation',
  frameRateNormal: 60,
  frameRateSteel: 100,
  frameRateRummyNormal: 100,
  frameRateRummySteel: 120,
};

// ----- Tables -----
export const mockTables: Table[] = [
  { id: 't1', number: 1, type: 'normal', parlourId: 'parlour-1', status: 'available' },
  { id: 't2', number: 2, type: 'normal', parlourId: 'parlour-1', status: 'in-session', activeSessionId: 's1' },
  { id: 't3', number: 3, type: 'steel', parlourId: 'parlour-1', status: 'available' },
  { id: 't4', number: 4, type: 'normal', parlourId: 'parlour-1', status: 'in-session', activeSessionId: 's2' },
  { id: 't5', number: 5, type: 'steel', parlourId: 'parlour-1', status: 'available' },
  { id: 't6', number: 6, type: 'normal', parlourId: 'parlour-1', status: 'available' },
  { id: 't7', number: 7, type: 'steel', parlourId: 'parlour-1', status: 'in-session', activeSessionId: 's3' },
];

// ----- Players -----
export const mockPlayers: Player[] = [
  { id: 'p1', name: 'Rahul Sharma', createdAt: '2025-01-15', parlourId: 'parlour-1', totalSessions: 45, totalPaid: 12600, udharBalance: 450 },
  { id: 'p2', name: 'Amit Patel', createdAt: '2025-02-01', parlourId: 'parlour-1', totalSessions: 32, totalPaid: 8400, udharBalance: 0 },
  { id: 'p3', name: 'Vikram Singh', createdAt: '2025-01-20', parlourId: 'parlour-1', totalSessions: 58, totalPaid: 15200, udharBalance: 800 },
  { id: 'p4', name: 'Ravi Kumar', createdAt: '2025-03-05', parlourId: 'parlour-1', totalSessions: 12, totalPaid: 3600, udharBalance: 200 },
  { id: 'p5', name: 'Suresh Yadav', createdAt: '2025-02-14', parlourId: 'parlour-1', totalSessions: 28, totalPaid: 7200, udharBalance: 0 },
  { id: 'p6', name: 'Deepak Joshi', createdAt: '2025-04-01', parlourId: 'parlour-1', totalSessions: 15, totalPaid: 4500, udharBalance: 600 },
  { id: 'p7', name: 'Karan Malhotra', createdAt: '2025-03-20', parlourId: 'parlour-1', totalSessions: 22, totalPaid: 5800, udharBalance: 0 },
  { id: 'p8', name: 'Nikhil Gupta', createdAt: '2025-05-10', parlourId: 'parlour-1', totalSessions: 8, totalPaid: 2400, udharBalance: 300 },
  { id: 'p9', name: 'Arjun Reddy', createdAt: '2025-04-15', parlourId: 'parlour-1', totalSessions: 35, totalPaid: 9100, udharBalance: 0 },
  { id: 'p10', name: 'Manish Tiwari', createdAt: '2025-06-01', parlourId: 'parlour-1', totalSessions: 5, totalPaid: 1500, udharBalance: 100 },
];

// ----- Active Sessions -----
const now = new Date();
const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString();
const fortyFiveMinsAgo = new Date(now.getTime() - 45 * 60 * 1000).toISOString();
const twentyMinsAgo = new Date(now.getTime() - 20 * 60 * 1000).toISOString();

export const mockSessions: Session[] = [
  {
    id: 's1',
    tableId: 't2',
    tableNumber: 2,
    tableType: 'normal',
    gameMode: 'single',
    totalFrames: 5,
    totalAmount: 300,
    startedAt: twoHoursAgo,
    createdBy: 'staff-1',
    parlourId: 'parlour-1',
    players: [
      { id: 'sp1', sessionId: 's1', playerId: 'p1', playerName: 'Rahul Sharma', framesPaid: 5, amountDue: 150, paymentMode: 'cash', paid: false },
      { id: 'sp2', sessionId: 's1', playerId: 'p2', playerName: 'Amit Patel', framesPaid: 5, amountDue: 150, paymentMode: 'cash', paid: false },
    ],
  },
  {
    id: 's2',
    tableId: 't4',
    tableNumber: 4,
    tableType: 'normal',
    gameMode: 'double',
    totalFrames: 3,
    totalAmount: 180,
    startedAt: fortyFiveMinsAgo,
    createdBy: 'staff-1',
    parlourId: 'parlour-1',
    players: [
      { id: 'sp3', sessionId: 's2', playerId: 'p3', playerName: 'Vikram Singh', framesPaid: 3, amountDue: 90, paymentMode: 'cash', paid: false },
      { id: 'sp4', sessionId: 's2', playerId: 'p4', playerName: 'Ravi Kumar', framesPaid: 3, amountDue: 90, paymentMode: 'upi', paid: false },
      { id: 'sp5', sessionId: 's2', playerId: 'p5', playerName: 'Suresh Yadav', framesPaid: 3, amountDue: 90, paymentMode: 'cash', paid: false },
      { id: 'sp6', sessionId: 's2', playerId: 'p6', playerName: 'Deepak Joshi', framesPaid: 3, amountDue: 90, paymentMode: 'udhar', paid: false },
    ],
  },
  {
    id: 's3',
    tableId: 't7',
    tableNumber: 7,
    tableType: 'steel',
    gameMode: 'rummy',
    totalFrames: 4,
    totalAmount: 480,
    startedAt: twentyMinsAgo,
    createdBy: 'staff-2',
    parlourId: 'parlour-1',
    players: [
      { id: 'sp7', sessionId: 's3', playerId: 'p7', playerName: 'Karan Malhotra', framesPaid: 2, amountDue: 240, paymentMode: 'cash', paid: false },
      { id: 'sp8', sessionId: 's3', playerId: 'p8', playerName: 'Nikhil Gupta', framesPaid: 1, amountDue: 120, paymentMode: 'udhar', paid: false },
      { id: 'sp9', sessionId: 's3', playerId: 'p9', playerName: 'Arjun Reddy', framesPaid: 1, amountDue: 120, paymentMode: 'upi', paid: false },
    ],
  },
];

// ----- Closed Sessions (for log/history) -----
export const mockClosedSessions: Session[] = [
  {
    id: 's-h1',
    tableId: 't1',
    tableNumber: 1,
    tableType: 'normal',
    gameMode: 'single',
    totalFrames: 4,
    totalAmount: 240,
    startedAt: '2026-03-12T14:00:00+05:30',
    closedAt: '2026-03-12T15:20:00+05:30',
    createdBy: 'staff-1',
    parlourId: 'parlour-1',
    players: [
      { id: 'sp-h1', sessionId: 's-h1', playerId: 'p1', playerName: 'Rahul Sharma', framesPaid: 4, amountDue: 120, paymentMode: 'cash', paid: true },
      { id: 'sp-h2', sessionId: 's-h1', playerId: 'p2', playerName: 'Amit Patel', framesPaid: 4, amountDue: 120, paymentMode: 'upi', paid: true },
    ],
  },
  {
    id: 's-h2',
    tableId: 't3',
    tableNumber: 3,
    tableType: 'steel',
    gameMode: 'shuffle',
    totalFrames: 6,
    totalAmount: 600,
    startedAt: '2026-03-12T16:00:00+05:30',
    closedAt: '2026-03-12T17:45:00+05:30',
    createdBy: 'staff-2',
    parlourId: 'parlour-1',
    players: [
      { id: 'sp-h3', sessionId: 's-h2', playerId: 'p3', playerName: 'Vikram Singh', framesPaid: 6, amountDue: 200, paymentMode: 'cash', paid: true },
      { id: 'sp-h4', sessionId: 's-h2', playerId: 'p5', playerName: 'Suresh Yadav', framesPaid: 6, amountDue: 200, paymentMode: 'cash', paid: true },
      { id: 'sp-h5', sessionId: 's-h2', playerId: 'p9', playerName: 'Arjun Reddy', framesPaid: 6, amountDue: 200, paymentMode: 'udhar', paid: false },
    ],
  },
  {
    id: 's-h3',
    tableId: 't5',
    tableNumber: 5,
    tableType: 'steel',
    gameMode: 'rummy',
    totalFrames: 5,
    totalAmount: 600,
    startedAt: '2026-03-12T18:00:00+05:30',
    closedAt: '2026-03-12T19:30:00+05:30',
    createdBy: 'staff-1',
    parlourId: 'parlour-1',
    players: [
      { id: 'sp-h6', sessionId: 's-h3', playerId: 'p6', playerName: 'Deepak Joshi', framesPaid: 3, amountDue: 360, paymentMode: 'udhar', paid: false },
      { id: 'sp-h7', sessionId: 's-h3', playerId: 'p7', playerName: 'Karan Malhotra', framesPaid: 2, amountDue: 240, paymentMode: 'cash', paid: true },
    ],
  },
];

// ----- Udhar Entries -----
export const mockUdharEntries: UdharEntry[] = [
  { id: 'u1', playerId: 'p1', playerName: 'Rahul Sharma', sessionPlayerId: 'sp-old1', amount: 450, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-10T20:00:00+05:30', gameMode: 'single', tableNumber: 2, frames: 5 },
  { id: 'u2', playerId: 'p3', playerName: 'Vikram Singh', sessionPlayerId: 'sp-old2', amount: 300, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-11T14:00:00+05:30', gameMode: 'rummy', tableNumber: 5, frames: 3 },
  { id: 'u3', playerId: 'p3', playerName: 'Vikram Singh', sessionPlayerId: 'sp-old3', amount: 500, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-12T16:00:00+05:30', gameMode: 'shuffle', tableNumber: 3, frames: 6 },
  { id: 'u4', playerId: 'p4', playerName: 'Ravi Kumar', sessionPlayerId: 'sp-old4', amount: 200, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-12T18:00:00+05:30', gameMode: 'double', tableNumber: 4, frames: 3 },
  { id: 'u5', playerId: 'p6', playerName: 'Deepak Joshi', sessionPlayerId: 'sp-h6', amount: 360, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-12T18:00:00+05:30', gameMode: 'rummy', tableNumber: 5, frames: 3 },
  { id: 'u6', playerId: 'p6', playerName: 'Deepak Joshi', sessionPlayerId: 'sp-old5', amount: 240, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-09T12:00:00+05:30', gameMode: 'single', tableNumber: 1, frames: 4 },
  { id: 'u7', playerId: 'p8', playerName: 'Nikhil Gupta', sessionPlayerId: 'sp8', amount: 300, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-12T21:00:00+05:30', gameMode: 'rummy', tableNumber: 7, frames: 1 },
  { id: 'u8', playerId: 'p10', playerName: 'Manish Tiwari', sessionPlayerId: 'sp-old6', amount: 100, settled: false, parlourId: 'parlour-1', sessionDate: '2026-03-11T20:00:00+05:30', gameMode: 'single', tableNumber: 6, frames: 2 },
];

// ----- Staff -----
export const mockStaff: Staff[] = [
  { id: 'staff-1', name: 'Shoeb Sayyed', role: 'owner', pinHash: '1234', phone: '+91 9876543210', parlourId: 'parlour-1' },
  { id: 'staff-2', name: 'Ravi Verma', role: 'manager', pinHash: '5678', phone: '+91 9876543211', parlourId: 'parlour-1' },
  { id: 'staff-3', name: 'Deepak Kumar', role: 'staff', pinHash: '9012', phone: '+91 9876543212', parlourId: 'parlour-1' },
];

// ----- Audit Logs -----
export const mockAuditLogs: AuditLog[] = [
  { id: 'al1', staffId: 'staff-2', staffName: 'Sanjay', action: 'session_created', details: 'New single game on Table 2 — Rahul vs Amit', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), parlourId: 'parlour-1' },
  { id: 'al2', staffId: 'staff-1', staffName: 'Shoeb Sayyed', action: 'session_created', details: 'New double game on Table 4', timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(), parlourId: 'parlour-1' },
  { id: 'al3', staffId: 'staff-2', staffName: 'Sanjay', action: 'session_created', details: 'New rummy game on Table 7', timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(), parlourId: 'parlour-1' },
  { id: 'al4', staffId: 'staff-1', staffName: 'Shoeb Sayyed', action: 'udhar_settled', details: 'Settled ₹200 for Ravi Kumar via UPI', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), parlourId: 'parlour-1' },
  { id: 'al5', staffId: 'staff-3', staffName: 'Mohan', action: 'player_added', details: 'Added new player: Manish Tiwari', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), parlourId: 'parlour-1' },
];

// ----- Daily Report Summary -----
export const mockDailyReport = {
  totalSessions: 8,
  totalRevenue: 3420,
  cashCollected: 1980,
  upiCollected: 640,
  newUdharAdded: 800,
  udharSettled: 200,
  netCashInHand: 2620,
};
