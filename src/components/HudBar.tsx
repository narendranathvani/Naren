import { History, Pause, Volume2, VolumeX } from 'lucide-react';
import {
  FIGHTERS,
  FighterId,
  MatchState,
  STATUS_LABELS,
  StatusEffect,
  getStandingLabel,
} from '../game/data';
import { AvatarPortrait } from './AvatarPortrait';

interface HudBarProps {
  match: MatchState;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenHistory: () => void;
}

function FighterMeter({
  id,
  match,
  align,
}: {
  id: FighterId;
  match: MatchState;
  align: 'left' | 'right';
}) {
  const def = FIGHTERS[id];
  const state = match.fighters[id];
  const pct = Math.max(0, Math.min(100, (state.standing / state.maxStanding) * 100));
  const hypePct = Math.max(0, Math.min(100, (state.hype / state.maxHype) * 100));
  const isActive = !match.winner && match.activeFighter === id;
  const activeStatuses = (Object.keys(state.statuses) as StatusEffect[]).filter(
    (s) => Boolean(state.statuses[s]),
  );

  return (
    <div
      className={`flex min-w-0 flex-1 items-center gap-2 sm:gap-3 ${
        align === 'right' ? 'flex-row-reverse text-right' : 'text-left'
      }`}
    >
      <div
        className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border-2 border-[#1f1826] transition-transform duration-150 sm:h-14 sm:w-14 ${
          isActive ? 'scale-105 ring-2 ring-[#d98c1c] ring-offset-1' : 'opacity-90'
        }`}
      >
        <AvatarPortrait
          src={def.portrait}
          alt={`${def.name} portrait`}
          name={def.name}
          accentColor={def.color}
          className="h-full w-full"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div
          className={`mb-1 flex items-baseline justify-between gap-2 ${
            align === 'right' ? 'flex-row-reverse' : ''
          }`}
        >
          <span className="font-display text-sm font-extrabold leading-none text-[#1f1826] sm:text-base truncate">
            {def.name}
          </span>
          <span className="tabular-nums text-[11px] font-semibold text-[#5e5266] whitespace-nowrap sm:text-xs">
            {state.standing}/{state.maxStanding}
            <span className="hidden sm:inline"> · {getStandingLabel(state.standing)}</span>
          </span>
        </div>

        {/* Affection / Standing Bar */}
        <div
          className="relative h-3.5 w-full overflow-hidden rounded-md border-2 border-[#1f1826] bg-[#f4e8da] sm:h-4"
          role="progressbar"
          aria-label={`${def.name} standing`}
          aria-valuenow={state.standing}
          aria-valuemin={0}
          aria-valuemax={state.maxStanding}
        >
          <div
            className="h-full transition-[width] duration-300 ease-out"
            style={{
              width: `${pct}%`,
              backgroundColor: def.color,
              marginLeft: align === 'right' ? 'auto' : undefined,
            }}
          />
        </div>

        {/* Hype meter + quiet unboxed status text */}
        <div
          className={`mt-1 flex items-center gap-2 text-[10px] font-semibold text-[#5e5266] sm:text-[11px] ${
            align === 'right' ? 'flex-row-reverse' : ''
          }`}
        >
          <div className="h-1.5 w-14 shrink-0 overflow-hidden rounded-sm border border-[#1f1826]/40 bg-[#f4e8da] sm:w-20">
            <div
              className="h-full transition-[width] duration-300"
              style={{
                width: `${hypePct}%`,
                backgroundColor: hypePct >= 100 ? '#d98c1c' : '#85778c',
                marginLeft: align === 'right' ? 'auto' : undefined,
              }}
            />
          </div>
          <span className="tabular-nums whitespace-nowrap truncate">
            {hypePct >= 100 ? 'Special ready' : `Hype ${Math.round(hypePct)}%`}
            {activeStatuses.length > 0
              ? ` · ${activeStatuses.map((s) => STATUS_LABELS[s]).join(', ')}`
              : ''}
          </span>
        </div>
      </div>
    </div>
  );
}

export function HudBar({
  match,
  muted,
  onToggleMute,
  onPause,
  onOpenHistory,
}: HudBarProps) {
  const swayLeader =
    match.sway < -12
      ? `${FIGHTERS.maya.name} leads`
      : match.sway > 12
        ? `${FIGHTERS.chloe.name} leads`
        : 'Even sway';

  return (
    <header className="w-full shrink-0 border-b-2 border-[#1f1826] bg-[#fff8f1] px-3 py-2 sm:px-5 sm:py-2.5">
      <div className="mx-auto flex max-w-6xl items-center gap-2 sm:gap-4">
        <FighterMeter id="maya" match={match} align="left" />

        {/* Center turn + utility controls */}
        <div className="flex shrink-0 flex-col items-center justify-center px-1 sm:px-2">
          <span className="font-display text-xs font-extrabold leading-none text-[#1f1826] tabular-nums whitespace-nowrap sm:text-sm">
            Turn {match.turn}/{match.maxTurns}
          </span>
          <span className="mt-0.5 hidden text-[10px] font-semibold text-[#6c5c75] whitespace-nowrap sm:inline">
            {swayLeader}
          </span>
          <div className="mt-1 flex items-center gap-1">
            <button
              type="button"
              onClick={onOpenHistory}
              aria-label="Battle history"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1f1826]/30 bg-white text-[#1f1826] transition-colors hover:bg-[#f6ece0] focus-visible:outline-2 focus-visible:outline-[#d98c1c] sm:h-8 sm:w-8"
            >
              <History className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Unmute sound' : 'Mute sound'}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1f1826]/30 bg-white text-[#1f1826] transition-colors hover:bg-[#f6ece0] focus-visible:outline-2 focus-visible:outline-[#d98c1c] sm:h-8 sm:w-8"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onPause}
              aria-label="Pause match"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#1f1826]/30 bg-white text-[#1f1826] transition-colors hover:bg-[#f6ece0] focus-visible:outline-2 focus-visible:outline-[#d98c1c] sm:h-8 sm:w-8"
            >
              <Pause className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <FighterMeter id="chloe" match={match} align="right" />
      </div>
    </header>
  );
}
