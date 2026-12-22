import { X } from 'lucide-react';
import { BattleLogEntry, FIGHTERS } from '../game/data';

interface HistoryDrawerProps {
  log: BattleLogEntry[];
  onClose: () => void;
}

export function HistoryDrawer({ log, onClose }: HistoryDrawerProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Battle history"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1f1826]/55 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="ink-card animate-pop-in flex max-h-[75vh] w-full max-w-lg flex-col rounded-t-3xl bg-white sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#1f1826]/12 px-5 py-3.5">
          <h2 className="font-display text-lg font-extrabold text-[#1f1826]">
            Battle history
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close battle history"
            className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-[#1f1826]/20 bg-[#fff8f1] text-[#1f1826] hover:bg-[#f6ece0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-3">
          {log.length === 0 ? (
            <p className="py-8 text-center text-sm font-medium text-[#5e5266]">
              No moves yet. Pick an attack to kick off the rivalry.
            </p>
          ) : (
            <ul className="divide-y divide-[#1f1826]/10">
              {log.map((entry) => {
                const actor = FIGHTERS[entry.actor];
                return (
                  <li key={entry.id} className="flex items-baseline justify-between gap-3 py-2.5 text-sm">
                    <div className="min-w-0">
                      <span
                        className="font-display font-extrabold"
                        style={{ color: actor.color }}
                      >
                        {actor.name}
                      </span>
                      <span className="font-medium text-[#1f1826]">
                        {' '}used {entry.moveName}
                      </span>
                      <div className="mt-0.5 text-xs font-medium text-[#5e5266] tabular-nums">
                        Turn {entry.turn}
                        {entry.damage > 0 ? ` · ${entry.damage} dmg` : ''}
                        {entry.heal > 0 ? ` · +${entry.heal} standing` : ''}
                        {entry.bonusLabel ? ` · ${entry.bonusLabel}` : ''}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
