import { FighterId } from './data';

const STORAGE_KEY = 'heartbreak_brawl_records_v1';

export interface PlayerRecords {
  totalMatches: number;
  mayaWins: number;
  chloeWins: number;
  bestStreak: number;
  muted: boolean;
}

const DEFAULT_RECORDS: PlayerRecords = {
  totalMatches: 0,
  mayaWins: 0,
  chloeWins: 0,
  bestStreak: 0,
  muted: false,
};

export function loadRecords(): PlayerRecords {
  if (typeof window === 'undefined') return DEFAULT_RECORDS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_RECORDS;
    const parsed = JSON.parse(raw) as Partial<PlayerRecords>;
    return {
      totalMatches: typeof parsed.totalMatches === 'number' ? parsed.totalMatches : 0,
      mayaWins: typeof parsed.mayaWins === 'number' ? parsed.mayaWins : 0,
      chloeWins: typeof parsed.chloeWins === 'number' ? parsed.chloeWins : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return DEFAULT_RECORDS;
  }
}

export function saveRecords(records: PlayerRecords): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function recordMatchWin(
  current: PlayerRecords,
  winner: FighterId,
  bestStreak: number,
): PlayerRecords {
  const next: PlayerRecords = {
    ...current,
    totalMatches: current.totalMatches + 1,
    mayaWins: current.mayaWins + (winner === 'maya' ? 1 : 0),
    chloeWins: current.chloeWins + (winner === 'chloe' ? 1 : 0),
    bestStreak: Math.max(current.bestStreak, bestStreak),
  };
  saveRecords(next);
  return next;
}
