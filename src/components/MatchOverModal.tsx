import { FIGHTERS, LEO_INFO, MatchState } from '../game/data';
import { AvatarPortrait } from './AvatarPortrait';

interface MatchOverModalProps {
  match: MatchState;
  onPlayAgain: () => void;
  onReturnTitle: () => void;
}

export function MatchOverModal({
  match,
  onPlayAgain,
  onReturnTitle,
}: MatchOverModalProps) {
  if (!match.winner) return null;
  const winner = FIGHTERS[match.winner];
  const winnerState = match.fighters[match.winner];
  const reasonText =
    match.winReason === 'ko'
      ? 'Affection Knockout'
      : match.winReason === 'sway'
        ? `Won ${LEO_INFO.name} Over Completely`
        : 'Closing Time Decision';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${winner.name} wins`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1826]/60 p-4 backdrop-blur-xs"
    >
      <div className="ink-card animate-pop-in w-full max-w-md rounded-2xl p-6 text-center">
        <p className="text-xs font-bold text-[#5e5266]">{reasonText}</p>
        <h2
          className="mt-1 font-display text-3xl font-extrabold tracking-tight"
          style={{ color: winner.color }}
        >
          {winner.name} wins {LEO_INFO.name}!
        </h2>

        <div className="mt-5 flex items-center justify-center gap-3">
          <div className="h-24 w-24 overflow-hidden rounded-2xl border-2 border-[#1f1826] shadow-[3px_3px_0_#1f1826]">
            <AvatarPortrait
              src={winner.portrait}
              alt={`${winner.name} victory portrait`}
              name={winner.name}
              accentColor={winner.color}
              className="h-full w-full"
            />
          </div>
          <div className="h-20 w-20 overflow-hidden rounded-2xl border-2 border-[#1f1826] shadow-[2px_2px_0_#1f1826]">
            <AvatarPortrait
              src={LEO_INFO.portrait}
              alt={`${LEO_INFO.name} blushing portrait`}
              name={LEO_INFO.name}
              accentColor="#d98c1c"
              className="h-full w-full"
            />
          </div>
        </div>

        <p className="mt-4 text-sm font-medium text-[#3c3342]">
          “{match.leoLine}”
        </p>

        <div className="mt-5 grid grid-cols-3 gap-2 border-y-2 border-[#1f1826]/12 py-3 text-center">
          <div>
            <div className="font-display text-xl font-extrabold tabular-nums text-[#1f1826]">
              {winnerState.standing}
            </div>
            <div className="text-[11px] font-semibold text-[#5e5266]">Standing</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold tabular-nums text-[#1f1826]">
              {match.turn}
            </div>
            <div className="text-[11px] font-semibold text-[#5e5266]">Turns</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold tabular-nums text-[#1f1826]">
              {winnerState.damageDealt}
            </div>
            <div className="text-[11px] font-semibold text-[#5e5266]">Damage</div>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={onPlayAgain}
            style={{ backgroundColor: winner.color }}
            className="ink-btn flex h-12 flex-1 items-center justify-center rounded-xl px-4 font-display text-base font-extrabold text-white cursor-pointer whitespace-nowrap"
          >
            Play Again
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="ink-btn flex h-12 flex-1 items-center justify-center rounded-xl bg-white px-4 font-display text-base font-extrabold text-[#1f1826] cursor-pointer whitespace-nowrap"
          >
            Change Setup
          </button>
        </div>
      </div>
    </div>
  );
}
