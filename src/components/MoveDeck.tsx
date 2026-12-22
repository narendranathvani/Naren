import { Heart, Shield, Sparkles, Zap } from 'lucide-react';
import {
  FIGHTERS,
  GameMode,
  MatchState,
  MoveCategory,
  MoveDefinition,
} from '../game/data';
import { isMoveAvailable } from '../game/engine';

interface MoveDeckProps {
  match: MatchState;
  mode: GameMode;
  busy: boolean;
  onSelectMove: (moveId: string) => void;
}

function categoryIcon(category: MoveCategory) {
  switch (category) {
    case 'quick':
      return <Zap className="h-4 w-4 shrink-0" />;
    case 'charm':
      return <Heart className="h-4 w-4 shrink-0" />;
    case 'guard':
      return <Shield className="h-4 w-4 shrink-0" />;
    case 'special':
      return <Sparkles className="h-4 w-4 shrink-0" />;
  }
}

export function MoveDeck({ match, mode, busy, onSelectMove }: MoveDeckProps) {
  const actorId = match.activeFighter;
  const actorDef = FIGHTERS[actorId];
  const actorState = match.fighters[actorId];
  const lastLog = match.log[0];
  const waitingForBot = mode === 'bot' && busy;

  const isSpecialReady = actorState.hype >= 100;

  return (
    <section
      aria-label={`${actorDef.name}'s moves`}
      className="w-full shrink-0 border-t-2 border-[#1f1826] bg-[#fff8f1] px-3 pt-2.5 pb-safe sm:px-5 sm:pt-3 sm:pb-4"
    >
      <div className="mx-auto max-w-6xl">
        {/* Turn indicator & latest move line */}
        <div className="mb-2 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-sm border border-[#1f1826]"
              style={{ backgroundColor: actorDef.color }}
              aria-hidden="true"
            />
            <span className="font-display text-sm font-extrabold text-[#1f1826] whitespace-nowrap sm:text-base">
              {waitingForBot ? `${actorDef.name} is choosing...` : `${actorDef.name}'s turn`}
            </span>
            {actorState.streak >= 2 && (
              <span className="text-xs font-semibold text-[#b87114] whitespace-nowrap tabular-nums">
                · {actorState.streak}× combo
              </span>
            )}
          </div>

          {lastLog && (
            <p className="hidden min-w-0 truncate text-xs font-medium text-[#5e5266] md:block">
              {lastLog.summary}
            </p>
          )}
        </div>

        {/* 2x2 on mobile, 4-across on desktop */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          {actorDef.moves.map((move: MoveDefinition) => {
            const available = isMoveAvailable(actorState, move);
            const disabled = busy || !available || Boolean(match.winner);
            const cooldown = actorState.cooldowns[move.id] ?? 0;
            const isSpecial = move.category === 'special';
            const hypePct = Math.min(100, Math.round((actorState.hype / actorState.maxHype) * 100));

            let bgClass = 'bg-white text-[#1f1826]';
            let accentStyle: React.CSSProperties | undefined;

            if (isSpecial && available) {
              bgClass = 'text-white';
              accentStyle = { backgroundColor: actorDef.color };
            } else if (isSpecial) {
              bgClass = 'bg-[#f4e9dc] text-[#5e5266]';
            } else if (available && move.category === 'charm') {
              bgClass = 'bg-[#fff3f5] text-[#1f1826]';
            }

            return (
              <button
                key={move.id}
                type="button"
                disabled={disabled}
                onClick={() => onSelectMove(move.id)}
                style={accentStyle}
                className={`ink-btn relative flex min-h-[60px] flex-col justify-between overflow-hidden rounded-xl px-3 py-2.5 text-left sm:min-h-[72px] sm:px-3.5 sm:py-3 ${bgClass} ${
                  disabled ? 'cursor-not-allowed opacity-60 shadow-none' : 'cursor-pointer'
                }`}
              >
                {/* Live hype fill behind special move */}
                {isSpecial && !available && (
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 bg-[#f0cfa0]/55 transition-[width] duration-300"
                    style={{ width: `${hypePct}%` }}
                    aria-hidden="true"
                  />
                )}

                <div className="relative z-10 flex w-full items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5 font-display text-sm font-extrabold leading-tight sm:text-[15px]">
                    {categoryIcon(move.category)}
                    <span className="truncate">{move.name}</span>
                  </span>

                  {cooldown > 0 ? (
                    <span className="shrink-0 text-[11px] font-bold tabular-nums opacity-80">
                      {cooldown}t
                    </span>
                  ) : isSpecial ? (
                    <span className="shrink-0 text-[11px] font-bold tabular-nums">
                      {isSpecialReady ? 'Ready' : `${hypePct}%`}
                    </span>
                  ) : null}
                </div>

                <span
                  className={`relative z-10 mt-1 text-[11px] font-semibold leading-tight tabular-nums sm:text-xs ${
                    isSpecial && available ? 'text-white/95' : 'text-[#5e5266]'
                  }`}
                >
                  {move.shortTag}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile latest action recap line */}
        {lastLog && (
          <p className="mt-2 truncate text-[11px] font-medium text-[#5e5266] md:hidden">
            {lastLog.summary}
          </p>
        )}
      </div>
    </section>
  );
}
