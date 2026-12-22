import { useCallback, useEffect, useRef, useState } from 'react';
import { BattleCanvas } from './components/BattleCanvas';
import { HistoryDrawer } from './components/HistoryDrawer';
import { HudBar } from './components/HudBar';
import { MatchOverModal } from './components/MatchOverModal';
import { MoveDeck } from './components/MoveDeck';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PauseModal } from './components/PauseModal';
import { TitleScreen } from './components/TitleScreen';
import { playSound } from './game/audio';
import {
  ActiveAnimation,
  Difficulty,
  FIGHTERS,
  FighterId,
  GameMode,
  MatchState,
  ScreenState,
  StageId,
} from './game/data';
import { chooseBotMove, createInitialMatch, executeMove, isMoveAvailable } from './game/engine';
import { PlayerRecords, loadRecords, recordMatchWin, saveRecords } from './game/storage';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('bot');
  const [playerFighter, setPlayerFighter] = useState<FighterId>('maya');
  const [difficulty, setDifficulty] = useState<Difficulty>('spicy');
  const [stageId, setStageId] = useState<StageId>('sunset');
  const [match, setMatch] = useState<MatchState>(() => createInitialMatch('maya'));
  const [activeAnim, setActiveAnim] = useState<ActiveAnimation | null>(null);
  const [busy, setBusy] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [records, setRecords] = useState<PlayerRecords>(() => loadRecords());
  const [reducedMotion, setReducedMotion] = useState(false);

  const animCounterRef = useRef(1);
  const animTimerRef = useRef<number | null>(null);
  const botTimerRef = useRef<number | null>(null);
  const matchRef = useRef(match);
  matchRef.current = match;

  const clearTimers = useCallback(() => {
    if (animTimerRef.current !== null) {
      window.clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      clearTimers();
    };
  }, [clearTimers]);

  const toggleMute = useCallback(() => {
    setRecords((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveRecords(next);
      return next;
    });
  }, []);

  const performMove = useCallback(
    (moveId: string) => {
      const current = matchRef.current;
      if (current.winner) return;

      const animId = animCounterRef.current++;
      const resolution = executeMove(current, moveId, animId);
      const { nextMatch, animation, blocked, specialUsed } = resolution;

      setBusy(true);
      setActiveAnim(animation);
      setMatch(nextMatch);

      if (specialUsed) {
        playSound('special', records.muted);
      } else if (blocked) {
        playSound('block', records.muted);
      } else if (animation.category === 'charm') {
        playSound('charm', records.muted);
      } else if (animation.category === 'guard') {
        playSound('guard', records.muted);
      } else {
        playSound('quick', records.muted);
      }

      if (animTimerRef.current !== null) {
        window.clearTimeout(animTimerRef.current);
      }

      animTimerRef.current = window.setTimeout(() => {
        setActiveAnim(null);
        if (nextMatch.winner) {
          playSound('victory', records.muted);
          setRecords((prev) => recordMatchWin(prev, nextMatch.winner!, nextMatch.bestStreak));
          setScreen('MATCH_OVER');
          setBusy(false);
        } else {
          setBusy(false);
        }
      }, animation.duration);
    },
    [records.muted],
  );

  // Automatic bot turn scheduling
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (mode !== 'bot') return;
    if (busy) return;
    if (match.winner) return;
    if (match.activeFighter === playerFighter) return;

    botTimerRef.current = window.setTimeout(() => {
      const latest = matchRef.current;
      if (latest.winner || latest.activeFighter === playerFighter) return;
      const moveId = chooseBotMove(latest, difficulty);
      performMove(moveId);
    }, 680);

    return () => {
      if (botTimerRef.current !== null) {
        window.clearTimeout(botTimerRef.current);
        botTimerRef.current = null;
      }
    };
  }, [screen, mode, busy, match.winner, match.activeFighter, playerFighter, difficulty, performMove]);

  const startMatch = useCallback(() => {
    clearTimers();
    playSound('start', records.muted);
    setActiveAnim(null);
    setBusy(false);
    setShowHistory(false);
    setMatch(createInitialMatch(playerFighter));
    setScreen('PLAYING');
  }, [clearTimers, playerFighter, records.muted]);

  const returnToTitle = useCallback(() => {
    clearTimers();
    playSound('tap', records.muted);
    setActiveAnim(null);
    setBusy(false);
    setShowHistory(false);
    setScreen('TITLE_MENU');
  }, [clearTimers, records.muted]);

  const handleSelectMove = useCallback(
    (moveId: string) => {
      if (busy || screen !== 'PLAYING') return;
      if (mode === 'bot' && matchRef.current.activeFighter !== playerFighter) return;
      performMove(moveId);
    },
    [busy, mode, performMove, playerFighter, screen],
  );

  // Keyboard shortcuts for snappy desktop play (1-4 for moves, Esc to pause)
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showHistory) setShowHistory(false);
        else setScreen('PAUSED');
        return;
      }
      if (showHistory || busy) return;
      const index = Number(e.key) - 1;
      if (index >= 0 && index <= 3) {
        const current = matchRef.current;
        if (mode === 'bot' && current.activeFighter !== playerFighter) return;
        const move = FIGHTERS[current.activeFighter].moves[index];
        const actor = current.fighters[current.activeFighter];
        if (move && isMoveAvailable(actor, move)) {
          performMove(move.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, showHistory, busy, mode, playerFighter, performMove]);

  if (screen === 'TITLE_MENU') {
    return (
      <>
        <TitleScreen
          selectedFighter={playerFighter}
          mode={mode}
          difficulty={difficulty}
          stageId={stageId}
          records={records}
          onSelectFighter={(id) => {
            playSound('tap', records.muted);
            setPlayerFighter(id);
          }}
          onSelectMode={(m) => {
            playSound('tap', records.muted);
            setMode(m);
          }}
          onSelectDifficulty={(d) => {
            playSound('tap', records.muted);
            setDifficulty(d);
          }}
          onSelectStage={(s) => {
            playSound('tap', records.muted);
            setStageId(s);
          }}
          onToggleMute={toggleMute}
          onStart={startMatch}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#fff8f1] text-[#1f1826]">
      <HudBar
        match={match}
        muted={records.muted}
        onToggleMute={toggleMute}
        onPause={() => {
          playSound('tap', records.muted);
          setScreen('PAUSED');
        }}
        onOpenHistory={() => {
          playSound('tap', records.muted);
          setShowHistory(true);
        }}
      />

      {/* Active animated stage */}
      <main className="relative min-h-0 flex-1 overflow-hidden bg-[#f4e4cd]">
        <BattleCanvas
          match={match}
          stageId={stageId}
          activeAnim={activeAnim}
          reducedMotion={reducedMotion}
        />
      </main>

      {/* Bottom ergonomic move controls */}
      <MoveDeck
        match={match}
        mode={mode}
        busy={busy || (mode === 'bot' && match.activeFighter !== playerFighter)}
        onSelectMove={handleSelectMove}
      />

      {showHistory && (
        <HistoryDrawer log={match.log} onClose={() => setShowHistory(false)} />
      )}

      {screen === 'PAUSED' && (
        <PauseModal
          onResume={() => setScreen('PLAYING')}
          onRestart={startMatch}
          onReturnTitle={returnToTitle}
        />
      )}

      {screen === 'MATCH_OVER' && (
        <MatchOverModal
          match={match}
          onPlayAgain={startMatch}
          onReturnTitle={returnToTitle}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
