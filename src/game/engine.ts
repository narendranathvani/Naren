import {
  ActiveAnimation,
  BattleLogEntry,
  Difficulty,
  FIGHTERS,
  FighterId,
  FighterState,
  LEO_INFO,
  MAX_HYPE,
  MAX_STANDING,
  MAX_TURNS,
  MatchState,
  MoveDefinition,
  getOpponent,
} from './data';

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function createFighterState(id: FighterId): FighterState {
  return {
    id,
    standing: MAX_STANDING,
    maxStanding: MAX_STANDING,
    hype: 25,
    maxHype: MAX_HYPE,
    statuses: {},
    cooldowns: {},
    lastMoveCategory: null,
    streak: 0,
    damageDealt: 0,
    movesUsed: 0,
  };
}

export function createInitialMatch(firstTurn: FighterId = 'maya'): MatchState {
  return {
    turn: 1,
    maxTurns: MAX_TURNS,
    activeFighter: firstTurn,
    sway: 0,
    fighters: {
      maya: createFighterState('maya'),
      chloe: createFighterState('chloe'),
    },
    winner: null,
    winReason: null,
    log: [],
    bestStreak: 0,
    leoMood: 'nervous',
    leoLine: LEO_INFO.idleLines[0],
  };
}

export function isMoveAvailable(fighter: FighterState, move: MoveDefinition): boolean {
  const cd = fighter.cooldowns[move.id] ?? 0;
  if (cd > 0) return false;
  if (fighter.hype < move.hypeCost) return false;
  return true;
}

export interface MoveResolution {
  nextMatch: MatchState;
  animation: ActiveAnimation;
  counterDamage: number;
  blocked: boolean;
  specialUsed: boolean;
}

export function executeMove(
  match: MatchState,
  moveId: string,
  animCounter: number,
): MoveResolution {
  const actorId = match.activeFighter;
  const targetId = getOpponent(actorId);
  const actorDef = FIGHTERS[actorId];
  const move = actorDef.moves.find((m) => m.id === moveId) ?? actorDef.moves[0];

  const actor: FighterState = {
    ...match.fighters[actorId],
    statuses: { ...match.fighters[actorId].statuses },
    cooldowns: { ...match.fighters[actorId].cooldowns },
  };
  const target: FighterState = {
    ...match.fighters[targetId],
    statuses: { ...match.fighters[targetId].statuses },
    cooldowns: { ...match.fighters[targetId].cooldowns },
  };

  // Tick down actor cooldowns for moves they didn't just use
  for (const key of Object.keys(actor.cooldowns)) {
    if (actor.cooldowns[key] > 0) {
      actor.cooldowns[key] = Math.max(0, actor.cooldowns[key] - 1);
    }
  }
  if (move.cooldown > 0) {
    actor.cooldowns[move.id] = move.cooldown;
  }

  // Spend hype for special
  if (move.hypeCost > 0) {
    actor.hype = Math.max(0, actor.hype - move.hypeCost);
  }

  // Alternating move types builds combo streak
  if (actor.lastMoveCategory && actor.lastMoveCategory !== move.category) {
    actor.streak += 1;
  } else {
    actor.streak = 1;
  }

  let damage = 0;
  let bonusLabel: string | null = null;
  let blocked = false;
  let counterDamage = 0;

  const isAttack = move.damageMax > 0;
  if (isAttack) {
    damage = randomInt(move.damageMin, move.damageMax);

    // Bonus: Quick strike after Guard triggers Counter Strike
    if (move.category === 'quick' && actor.lastMoveCategory === 'guard') {
      damage = Math.round(damage * 1.3);
      bonusLabel = 'Counter Bonus';
    }

    // Bonus: Smug amplifies next attack
    if (actor.statuses.smug) {
      damage = Math.round(damage * 1.25);
      bonusLabel = bonusLabel ? 'Smug Counter' : 'Smug Boost';
      delete actor.statuses.smug;
    }

    // Streak bonus for 3+ alternating moves
    if (actor.streak >= 3 && move.category !== 'special') {
      damage += 4;
      if (!bonusLabel) bonusLabel = `${actor.streak}× Streak`;
    }

    // Rattled weakens incoming attack
    if (actor.statuses.rattled) {
      damage = Math.round(damage * 0.8);
      delete actor.statuses.rattled;
    }

    // Dazed slightly weakens next attack
    if (actor.statuses.dazed) {
      damage = Math.round(damage * 0.82);
      delete actor.statuses.dazed;
    }

    // Target guarding halves damage
    if (target.statuses.guarding) {
      damage = Math.max(4, Math.round(damage * 0.45));
      blocked = true;
      delete target.statuses.guarding;
      bonusLabel = 'Blocked';

      // Target counter stance reflects playful damage
      if (target.statuses.counter && move.category !== 'special') {
        counterDamage = 8;
        actor.standing = clamp(actor.standing - counterDamage, 0, actor.maxStanding);
        delete target.statuses.counter;
        bonusLabel = 'Counter Hit!';
      }
    }

    target.standing = clamp(target.standing - damage, 0, target.maxStanding);
    actor.damageDealt += damage;
    target.hype = clamp(target.hype + 12, 0, target.maxHype);
  } else {
    // Clearing debuffs when taking a Guard stance
    delete actor.statuses.rattled;
  }

  // Apply healing
  let heal = move.heal;
  if (heal > 0) {
    const before = actor.standing;
    actor.standing = clamp(actor.standing + heal, 0, actor.maxStanding);
    heal = actor.standing - before;
  }

  // Gain hype
  if (move.hypeGain > 0) {
    const hypeBonus = move.category === 'quick' && actor.lastMoveCategory === 'guard' ? 8 : 0;
    actor.hype = clamp(actor.hype + move.hypeGain + hypeBonus, 0, actor.maxHype);
  }

  // Apply self and target status effects
  if (move.appliesSelf) {
    for (const s of move.appliesSelf) {
      actor.statuses[s] = 1;
    }
  }
  if (move.appliesTarget && !blocked) {
    for (const s of move.appliesTarget) {
      target.statuses[s] = 1;
    }
  }

  // Sway calculation: negative pulls toward Maya, positive toward Chloe
  let swayPull = move.swayPull;
  const rivalHasSway = (actorId === 'maya' && match.sway > 18) || (actorId === 'chloe' && match.sway < -18);
  if (move.category === 'charm' && rivalHasSway) {
    swayPull = Math.round(swayPull * 1.45);
    if (!bonusLabel) bonusLabel = 'Comeback Charm';
  }
  if (blocked) {
    swayPull = Math.round(swayPull * 0.45);
  }
  const signedDelta = actorId === 'maya' ? -swayPull : swayPull;
  const nextSway = clamp(match.sway + signedDelta, -100, 100);

  actor.lastMoveCategory = move.category;
  actor.movesUsed += 1;

  // Build concise human summary
  const actorName = FIGHTERS[actorId].name;
  const parts: string[] = [];
  if (damage > 0) parts.push(`${damage} dmg`);
  if (heal > 0) parts.push(`+${heal} standing`);
  if (move.category === 'guard') parts.push('guard up');
  if (counterDamage > 0) parts.push(`counter -${counterDamage}`);
  if (bonusLabel) parts.push(bonusLabel);
  const summary = `${actorName} used ${move.name} (${parts.join(' · ')})`;

  const logEntry: BattleLogEntry = {
    id: animCounter,
    turn: match.turn,
    actor: actorId,
    moveName: move.name,
    category: move.category,
    damage,
    heal,
    swayDelta: signedDelta,
    bonusLabel,
    summary,
  };

  // Determine Leo mood
  let leoMood: MatchState['leoMood'] = 'nervous';
  if (move.category === 'special') {
    leoMood = 'stunned';
  } else if (nextSway <= -20) {
    leoMood = 'maya';
  } else if (nextSway >= 20) {
    leoMood = 'chloe';
  }

  // Check victory conditions
  let winner: FighterId | null = null;
  let winReason: MatchState['winReason'] = null;
  let leoLine = move.leoQuote;

  if (target.standing <= 0) {
    winner = actorId;
    winReason = 'ko';
    leoLine = `Okay, okay! ${actorName}, you totally win me over!`;
  } else if (actor.standing <= 0) {
    winner = targetId;
    winReason = 'ko';
    leoLine = `${FIGHTERS[targetId].name}'s comeback was unbelievable!`;
  } else if (Math.abs(nextSway) >= 100) {
    winner = nextSway < 0 ? 'maya' : 'chloe';
    winReason = 'sway';
    leoLine = `I’m sold — ${FIGHTERS[winner].name}, let’s grab dinner!`;
  } else if (match.turn >= match.maxTurns) {
    const mayaScore = (actorId === 'maya' ? actor.standing : target.standing) + Math.max(0, -nextSway) * 0.4;
    const chloeScore = (actorId === 'chloe' ? actor.standing : target.standing) + Math.max(0, nextSway) * 0.4;
    winner = mayaScore >= chloeScore ? 'maya' : 'chloe';
    winReason = 'turns';
    leoLine = `Closing time! Gotta give this one to ${FIGHTERS[winner].name}!`;
  }

  const nextMatch: MatchState = {
    turn: winner ? match.turn : match.turn + 1,
    maxTurns: match.maxTurns,
    activeFighter: winner ? actorId : targetId,
    sway: nextSway,
    fighters: {
      maya: actorId === 'maya' ? actor : target,
      chloe: actorId === 'chloe' ? actor : target,
    },
    winner,
    winReason,
    log: [logEntry, ...match.log].slice(0, 24),
    bestStreak: Math.max(match.bestStreak, actor.streak),
    leoMood,
    leoLine,
  };

  const animation: ActiveAnimation = {
    id: animCounter,
    actor: actorId,
    target: targetId,
    moveId: move.id,
    category: move.category,
    comicWord: blocked ? 'BLOCK!' : move.comicWord,
    damage,
    heal,
    blocked,
    bonusLabel,
    leoQuote: leoLine,
    startedAt: performance.now(),
    duration: move.category === 'special' ? 1150 : 760,
  };

  return {
    nextMatch,
    animation,
    counterDamage,
    blocked,
    specialUsed: move.category === 'special',
  };
}

export function chooseBotMove(match: MatchState, difficulty: Difficulty): string {
  const botId = match.activeFighter;
  const rivalId = getOpponent(botId);
  const bot = match.fighters[botId];
  const rival = match.fighters[rivalId];
  const available = FIGHTERS[botId].moves.filter((m) => isMoveAvailable(bot, m));

  if (available.length === 1) return available[0].id;

  const special = available.find((m) => m.category === 'special');
  const quick = available.find((m) => m.category === 'quick');
  const charm = available.find((m) => m.category === 'charm');
  const guard = available.find((m) => m.category === 'guard');

  // Chill bot plays fairly casually with occasional smart choices
  if (difficulty === 'chill') {
    if (special && Math.random() < 0.7) return special.id;
    if (bot.standing < 45 && charm && Math.random() < 0.5) return charm.id;
    return available[Math.floor(Math.random() * available.length)].id;
  }

  // Dramatic or Spicy bot evaluates state
  if (special) {
    // Finish off or go big when rival isn't guarding
    if (rival.standing <= 40 || !rival.statuses.guarding || difficulty === 'drama') {
      return special.id;
    }
  }

  // Follow up a guard with a strong Counter Quick strike
  if (bot.lastMoveCategory === 'guard' && quick && !rival.statuses.guarding) {
    return quick.id;
  }

  // Expect rival Special if their hype is full
  if (rival.hype >= 100 && guard && !bot.statuses.guarding) {
    const guardChance = difficulty === 'drama' ? 0.72 : 0.45;
    if (Math.random() < guardChance) return guard.id;
  }

  // Heal/comeback charm if standing is low or Leo favors rival
  const losingSway = (botId === 'maya' && match.sway > 20) || (botId === 'chloe' && match.sway < -20);
  if (charm && (bot.standing < 55 || losingSway)) {
    if (Math.random() < (difficulty === 'drama' ? 0.75 : 0.55)) return charm.id;
  }

  // Spicy/Drama weights
  const pool: MoveDefinition[] = [];
  if (quick) pool.push(quick, quick, quick);
  if (charm) pool.push(charm, charm);
  if (guard) pool.push(guard);
  return (pool[Math.floor(Math.random() * pool.length)] ?? available[0]).id;
}
