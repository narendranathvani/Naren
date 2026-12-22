import { useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  ASSETS,
  Difficulty,
  FIGHTERS,
  FighterId,
  GameMode,
  LEO_INFO,
  STAGES,
  StageId,
} from '../game/data';
import { PlayerRecords } from '../game/storage';
import { AvatarPortrait } from './AvatarPortrait';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleScreenProps {
  selectedFighter: FighterId;
  mode: GameMode;
  difficulty: Difficulty;
  stageId: StageId;
  records: PlayerRecords;
  onSelectFighter: (id: FighterId) => void;
  onSelectMode: (mode: GameMode) => void;
  onSelectDifficulty: (diff: Difficulty) => void;
  onSelectStage: (stage: StageId) => void;
  onToggleMute: () => void;
  onStart: () => void;
}

export function TitleScreen({
  selectedFighter,
  mode,
  difficulty,
  stageId,
  records,
  onSelectFighter,
  onSelectMode,
  onSelectDifficulty,
  onSelectStage,
  onToggleMute,
  onStart,
}: TitleScreenProps) {
  const [posterFailed, setPosterFailed] = useState(false);
  const fighters = [FIGHTERS.maya, FIGHTERS.chloe];

  return (
    <div className="min-h-screen bg-[#fff8f1] text-[#1f1826]">
      {/* Simple top bar following 3-zone clarity */}
      <header className="border-b-2 border-[#1f1826] bg-[#fff8f1]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <span className="font-display text-lg font-extrabold tracking-tight text-[#1f1826] whitespace-nowrap shrink-0 sm:text-xl">
            Heartbreak Brawl
          </span>

          <p className="hidden text-xs font-medium text-[#5e5266] md:block tabular-nums whitespace-nowrap">
            {FIGHTERS.maya.name} {records.mayaWins} wins · {FIGHTERS.chloe.name} {records.chloeWins} wins · Best streak {records.bestStreak}
          </p>

          <div className="flex shrink-0 items-center gap-2">
            <PWAInstallButton />
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={records.muted ? 'Unmute sound' : 'Mute sound'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#1f1826] bg-white text-[#1f1826] transition-colors hover:bg-[#f6ece0] focus-visible:outline-2 focus-visible:outline-[#d98c1c]"
            >
              {records.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
        {/* Hero Split */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Key art showcase */}
          <div className="ink-card relative overflow-hidden rounded-2xl bg-[#f5e3cc] lg:col-span-7">
            <div className="relative aspect-[16/10] w-full lg:h-full lg:min-h-[380px] lg:aspect-auto">
              {!posterFailed ? (
                <img
                  src={ASSETS.titlePoster}
                  alt="Niharika and Vennela competing for Narendra's attention in a sunlit café courtyard"
                  referrerPolicy="no-referrer"
                  onError={() => setPosterFailed(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#fde8e6] via-[#fff2d6] to-[#e6eeff] p-6">
                  <div className="flex items-center gap-4">
                    <AvatarPortrait
                      src={ASSETS.mayaPortrait}
                      alt="Niharika"
                      name="Niharika"
                      accentColor="#e14942"
                      className="h-24 w-24 rounded-2xl border-2 border-[#1f1826]"
                    />
                    <AvatarPortrait
                      src={ASSETS.leoPortrait}
                      alt="Narendra"
                      name="Narendra"
                      accentColor="#d98c1c"
                      className="h-20 w-20 rounded-2xl border-2 border-[#1f1826]"
                    />
                    <AvatarPortrait
                      src={ASSETS.chloePortrait}
                      alt="Vennela"
                      name="Vennela"
                      accentColor="#2858d6"
                      className="h-24 w-24 rounded-2xl border-2 border-[#1f1826]"
                    />
                  </div>
                </div>
              )}

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1f1826]/85 via-[#1f1826]/45 to-transparent p-4 pt-12 text-white sm:p-6">
                <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-balance sm:text-4xl lg:text-5xl">
                  Two rivals. One boyfriend.
                </h1>
                <p className="mt-1.5 max-w-lg text-sm font-medium text-white/90 sm:text-base">
                  Out-charm, out-guard, and drop your signature special to drain your rival’s standing and sway {LEO_INFO.name}.
                </p>
              </div>
            </div>
          </div>

          {/* Match setup panel */}
          <div className="ink-card flex flex-col justify-between rounded-2xl p-4 sm:p-6 lg:col-span-5">
            <div className="space-y-5">
              {/* Mode selector */}
              <div>
                <p className="mb-2 text-xs font-bold text-[#5e5266]">Match mode</p>
                <div className="grid grid-cols-2 gap-2 rounded-xl border-2 border-[#1f1826] bg-[#f6ece0] p-1">
                  <button
                    type="button"
                    onClick={() => onSelectMode('bot')}
                    className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
                      mode === 'bot'
                        ? 'bg-[#1f1826] text-white'
                        : 'text-[#1f1826] hover:bg-white/60'
                    }`}
                  >
                    1 Player · Vs Bot
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectMode('local')}
                    className={`min-h-[40px] rounded-lg px-3 py-2 text-sm font-bold transition-colors whitespace-nowrap ${
                      mode === 'local'
                        ? 'bg-[#1f1826] text-white'
                        : 'text-[#1f1826] hover:bg-white/60'
                    }`}
                  >
                    2 Players · Local
                  </button>
                </div>
              </div>

              {/* Fighter selection */}
              <div>
                <p className="mb-2 text-xs font-bold text-[#5e5266]">
                  {mode === 'bot' ? 'Choose your rival' : 'First turn'}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {fighters.map((f) => {
                    const selected = selectedFighter === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onSelectFighter(f.id)}
                        className={`flex flex-col items-start rounded-xl border-2 border-[#1f1826] p-2.5 text-left transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-[#d98c1c] ${
                          selected
                            ? 'bg-white shadow-[3px_3px_0_#1f1826] -translate-y-0.5'
                            : 'bg-[#fcf5ec] opacity-85 hover:opacity-100'
                        }`}
                      >
                        <div className="flex w-full items-center gap-2.5">
                          <div
                            className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 border-[#1f1826]"
                            style={{ backgroundColor: f.colorSoft }}
                          >
                            <AvatarPortrait
                              src={f.portrait}
                              alt={`${f.name} portrait`}
                              name={f.name}
                              accentColor={f.color}
                              className="h-full w-full"
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="font-display text-base font-extrabold leading-tight text-[#1f1826] truncate">
                              {f.name}
                            </div>
                            <div
                              className="text-[11px] font-bold truncate"
                              style={{ color: f.color }}
                            >
                              {selected ? 'Selected' : f.title}
                            </div>
                          </div>
                        </div>
                        <p className="mt-2 text-[11px] font-medium leading-snug text-[#5e5266]">
                          {f.tagline}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Difficulty (bot mode only) */}
              {mode === 'bot' && (
                <div>
                  <p className="mb-2 text-xs font-bold text-[#5e5266]">Bot difficulty</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['chill', 'spicy', 'drama'] as Difficulty[]).map((level) => {
                      const active = difficulty === level;
                      const label =
                        level === 'chill' ? 'Chill' : level === 'spicy' ? 'Spicy' : 'Drama';
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => onSelectDifficulty(level)}
                          className={`min-h-[40px] rounded-lg border-2 border-[#1f1826] px-2 text-xs font-bold transition-colors whitespace-nowrap sm:text-sm ${
                            active
                              ? 'bg-[#d98c1c] text-white'
                              : 'bg-white text-[#1f1826] hover:bg-[#f6ece0]'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Stage mood */}
              <div>
                <p className="mb-2 text-xs font-bold text-[#5e5266]">Arena atmosphere</p>
                <div className="grid grid-cols-3 gap-2">
                  {STAGES.map((s) => {
                    const active = stageId === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onSelectStage(s.id)}
                        className={`min-h-[40px] rounded-lg border-2 border-[#1f1826] px-2 text-xs font-bold transition-colors truncate ${
                          active
                            ? 'bg-[#1f1826] text-white'
                            : 'bg-white text-[#1f1826] hover:bg-[#f6ece0]'
                        }`}
                      >
                        {s.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6">
              <button
                type="button"
                onClick={onStart}
                className="ink-btn flex h-13 w-full items-center justify-center rounded-xl bg-[#e14942] px-6 font-display text-lg font-extrabold text-white cursor-pointer"
              >
                Start Match
              </button>
              <p className="mt-2.5 text-center text-[11px] font-medium text-[#5e5266] md:hidden tabular-nums">
                {FIGHTERS.maya.name} {records.mayaWins} wins · {FIGHTERS.chloe.name} {records.chloeWins} wins · Best streak {records.bestStreak}
              </p>
            </div>
          </div>
        </section>

        {/* Clean how-to-play strip */}
        <section className="mt-6 grid grid-cols-1 gap-4 border-t-2 border-[#1f1826]/15 pt-5 sm:grid-cols-3 sm:gap-6">
          <div>
            <h2 className="font-display text-base font-extrabold text-[#1f1826]">
              01. Drain standing
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5e5266]">
              Every move lowers your rival’s affection bar or pulls {LEO_INFO.name}’s sway meter closer to your side.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#1f1826]">
              02. Guard into counter
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5e5266]">
              Block big hits to stack hype, then follow up with a quick strike for bonus counter damage.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-extrabold text-[#1f1826]">
              03. Unleash your special
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-[#5e5266]">
              Fill your hype gauge to 100% for Sneaker Slam or Runway Sweep to swing the entire match.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
