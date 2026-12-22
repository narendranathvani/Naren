export type FighterId = 'maya' | 'chloe';
export type GameMode = 'bot' | 'local';
export type Difficulty = 'chill' | 'spicy' | 'drama';
export type StageId = 'sunset' | 'twilight' | 'blossom';
export type MoveCategory = 'quick' | 'charm' | 'guard' | 'special';
export type ScreenState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'MATCH_OVER';

export type StatusEffect =
  | 'guarding'
  | 'counter'
  | 'smug'
  | 'rattled'
  | 'dazed';

export interface MoveDefinition {
  id: string;
  name: string;
  category: MoveCategory;
  shortTag: string;
  description: string;
  damageMin: number;
  damageMax: number;
  heal: number;
  hypeGain: number;
  hypeCost: number;
  cooldown: number;
  swayPull: number;
  comicWord: string;
  leoQuote: string;
  appliesSelf?: StatusEffect[];
  appliesTarget?: StatusEffect[];
}

export interface FighterDefinition {
  id: FighterId;
  name: string;
  title: string;
  tagline: string;
  color: string;
  colorDark: string;
  colorSoft: string;
  portrait: string;
  moves: MoveDefinition[];
}

export interface FighterState {
  id: FighterId;
  standing: number;
  maxStanding: number;
  hype: number;
  maxHype: number;
  statuses: Partial<Record<StatusEffect, number>>;
  cooldowns: Record<string, number>;
  lastMoveCategory: MoveCategory | null;
  streak: number;
  damageDealt: number;
  movesUsed: number;
}

export interface BattleLogEntry {
  id: number;
  turn: number;
  actor: FighterId;
  moveName: string;
  category: MoveCategory;
  damage: number;
  heal: number;
  swayDelta: number;
  bonusLabel: string | null;
  summary: string;
}

export interface StageDefinition {
  id: StageId;
  name: string;
  tint: string;
  petalColor: string;
  glowColor: string;
}

export interface ActiveAnimation {
  id: number;
  actor: FighterId;
  target: FighterId;
  moveId: string;
  category: MoveCategory;
  comicWord: string;
  damage: number;
  heal: number;
  blocked: boolean;
  bonusLabel: string | null;
  leoQuote: string;
  startedAt: number;
  duration: number;
}

export interface MatchState {
  turn: number;
  maxTurns: number;
  activeFighter: FighterId;
  sway: number; // -100 favors Maya, +100 favors Chloe
  fighters: Record<FighterId, FighterState>;
  winner: FighterId | null;
  winReason: 'ko' | 'sway' | 'turns' | null;
  log: BattleLogEntry[];
  bestStreak: number;
  leoMood: 'nervous' | 'maya' | 'chloe' | 'stunned';
  leoLine: string;
}

export const ASSETS = {
  stageCafe: '/src/assets/images/stage_cafe_courtyard_1797964191980.jpg',
  mayaPortrait: '/src/assets/images/fighter_maya_portrait_1797964196290.jpg',
  chloePortrait: '/src/assets/images/fighter_chloe_portrait_1797964195508.jpg',
  leoPortrait: '/src/assets/images/boyfriend_leo_portrait_1797964195980.jpg',
  titlePoster: '/src/assets/images/title_poster_bg_1797964196656.jpg',
} as const;

export const MAX_STANDING = 100;
export const MAX_HYPE = 100;
export const MAX_TURNS = 16;

export const STAGES: StageDefinition[] = [
  {
    id: 'sunset',
    name: 'Sunset Café',
    tint: 'rgba(255, 224, 178, 0.08)',
    petalColor: '#f7a6b2',
    glowColor: 'rgba(255, 200, 112, 0.35)',
  },
  {
    id: 'twilight',
    name: 'Evening Lights',
    tint: 'rgba(40, 62, 130, 0.22)',
    petalColor: '#ffd285',
    glowColor: 'rgba(130, 170, 255, 0.3)',
  },
  {
    id: 'blossom',
    name: 'Cherry Breeze',
    tint: 'rgba(255, 198, 214, 0.14)',
    petalColor: '#ff96b1',
    glowColor: 'rgba(255, 175, 205, 0.32)',
  },
];

export const FIGHTERS: Record<FighterId, FighterDefinition> = {
  maya: {
    id: 'maya',
    name: 'Niharika',
    title: 'Sporty Rival',
    tagline: 'Fast counters, bold energy, iced coffee bribery.',
    color: '#e14942',
    colorDark: '#b22c26',
    colorSoft: '#fde8e6',
    portrait: ASSETS.mayaPortrait,
    moves: [
      {
        id: 'playful_jab',
        name: 'Playful Jab',
        category: 'quick',
        shortTag: '15–19 dmg · +20 hype',
        description: 'Quick shoulder bop that sparks a comeback counter after guarding.',
        damageMin: 15,
        damageMax: 19,
        heal: 0,
        hypeGain: 20,
        hypeCost: 0,
        cooldown: 0,
        swayPull: 10,
        comicWord: 'BOP!',
        leoQuote: 'Whoa, easy you two!',
      },
      {
        id: 'coffee_run',
        name: 'Iced Latte',
        category: 'charm',
        shortTag: 'Heal +15 · 11 dmg',
        description: 'Brings Narendra his favorite latte to boost standing and sway him left.',
        damageMin: 10,
        damageMax: 12,
        heal: 15,
        hypeGain: 18,
        hypeCost: 0,
        cooldown: 2,
        swayPull: 22,
        comicWord: 'SIP!',
        leoQuote: 'Wait... extra caramel?!',
      },
      {
        id: 'tease_dodge',
        name: 'Tease & Dodge',
        category: 'guard',
        shortTag: 'Shield · Counter · +26 hype',
        description: 'Halves next hit, snaps back with a counter, and fires up hype.',
        damageMin: 0,
        damageMax: 0,
        heal: 5,
        hypeGain: 26,
        hypeCost: 0,
        cooldown: 0,
        swayPull: 6,
        comicWord: 'NOPE!',
        leoQuote: 'Oh, smooth sidestep!',
        appliesSelf: ['guarding', 'counter'],
      },
      {
        id: 'sneaker_slam',
        name: 'Sneaker Slam',
        category: 'special',
        shortTag: '35–42 dmg · Big sway',
        description: 'Signature whirlwind spin that stuns Narendra and shakes Vennela’s composure.',
        damageMin: 35,
        damageMax: 42,
        heal: 6,
        hypeGain: 0,
        hypeCost: 100,
        cooldown: 0,
        swayPull: 34,
        comicWord: 'BOOM!',
        leoQuote: 'MY HEART CAN’T TAKE THIS!',
        appliesTarget: ['rattled'],
      },
    ],
  },
  chloe: {
    id: 'chloe',
    name: 'Vennela',
    title: 'Chic Rival',
    tagline: 'Sharp comebacks, rose charms, smug setups.',
    color: '#2858d6',
    colorDark: '#1b3d9c',
    colorSoft: '#e6eeff',
    portrait: ASSETS.chloePortrait,
    moves: [
      {
        id: 'bag_bop',
        name: 'Bag Bop',
        category: 'quick',
        shortTag: '14–18 dmg · Rattles',
        description: 'Crisp designer bag tap that softens the rival’s next attack.',
        damageMin: 14,
        damageMax: 18,
        heal: 0,
        hypeGain: 20,
        hypeCost: 0,
        cooldown: 0,
        swayPull: 10,
        comicWord: 'POW!',
        leoQuote: 'Careful, that bag looks pricey!',
        appliesTarget: ['rattled'],
      },
      {
        id: 'rose_flip',
        name: 'Rose Flip',
        category: 'charm',
        shortTag: 'Heal +13 · 13 dmg',
        description: 'Flashes a red rose and steals the spotlight to swing Narendra right.',
        damageMin: 12,
        damageMax: 15,
        heal: 13,
        hypeGain: 18,
        hypeCost: 0,
        cooldown: 2,
        swayPull: 24,
        comicWord: 'SWOON!',
        leoQuote: 'Is that... a fresh rose?',
      },
      {
        id: 'side_eye',
        name: 'Side-Eye Shield',
        category: 'guard',
        shortTag: 'Shield · Smug +25% · +26 hype',
        description: 'Halves next hit and powers up your next move with smug confidence.',
        damageMin: 0,
        damageMax: 0,
        heal: 4,
        hypeGain: 26,
        hypeCost: 0,
        cooldown: 0,
        swayPull: 6,
        comicWord: 'HA!',
        leoQuote: 'That glare gave me chills...',
        appliesSelf: ['guarding', 'smug'],
      },
      {
        id: 'runway_sweep',
        name: 'Runway Sweep',
        category: 'special',
        shortTag: '34–41 dmg · Dazes',
        description: 'Signature couture scarf sweep that dazzles Narendra and shakes Niharika.',
        damageMin: 34,
        damageMax: 41,
        heal: 5,
        hypeGain: 0,
        hypeCost: 100,
        cooldown: 0,
        swayPull: 34,
        comicWord: 'SLAY!',
        leoQuote: 'Okay, that entrance was unreal!',
        appliesTarget: ['dazed'],
      },
    ],
  },
};

export const LEO_INFO = {
  name: 'Narendra',
  portrait: ASSETS.leoPortrait,
  idleLines: [
    'Please don’t spill my coffee...',
    'Can’t we just share fries?',
    'Who gets the last rose?',
    'Everyone is staring at us!',
  ],
};

export const STATUS_LABELS: Record<StatusEffect, string> = {
  guarding: 'Shield',
  counter: 'Counter',
  smug: 'Smug',
  rattled: 'Rattled',
  dazed: 'Dazed',
};

export function getStandingLabel(value: number): string {
  if (value <= 0) return 'Won Over';
  if (value <= 25) return 'On the Ropes';
  if (value <= 55) return 'Flustered';
  if (value <= 80) return 'Competing';
  return 'Steady';
}

export function getOpponent(id: FighterId): FighterId {
  return id === 'maya' ? 'chloe' : 'maya';
}
