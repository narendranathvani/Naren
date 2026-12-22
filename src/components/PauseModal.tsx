interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export function PauseModal({
  onResume,
  onRestart,
  onReturnTitle,
}: PauseModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Match paused"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1826]/55 p-4 backdrop-blur-xs"
    >
      <div className="ink-card animate-pop-in w-full max-w-xs rounded-2xl p-6 text-center">
        <h2 className="font-display text-2xl font-extrabold text-[#1f1826]">
          Paused
        </h2>
        <p className="mt-1 text-sm font-medium text-[#5e5266]">
          Narendra is catching his breath.
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="ink-btn flex h-12 items-center justify-center rounded-xl bg-[#e14942] font-display text-base font-extrabold text-white cursor-pointer"
          >
            Resume
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="ink-btn flex h-11 items-center justify-center rounded-xl bg-white font-display text-sm font-extrabold text-[#1f1826] cursor-pointer"
          >
            Restart Match
          </button>
          <button
            type="button"
            onClick={onReturnTitle}
            className="ink-btn flex h-11 items-center justify-center rounded-xl bg-[#fff8f1] font-display text-sm font-extrabold text-[#1f1826] cursor-pointer"
          >
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
