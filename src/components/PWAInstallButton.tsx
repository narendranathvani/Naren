import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="ink-btn flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#d98c1c] px-3 text-xs font-extrabold text-white cursor-pointer whitespace-nowrap sm:text-sm"
      >
        <Download className="h-4 w-4" />
        <span>Install</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="ink-btn flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-extrabold text-[#1f1826] cursor-pointer whitespace-nowrap sm:text-sm"
        >
          <Download className="h-4 w-4" />
          <span>Install</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Install Heartbreak Brawl on iPhone or iPad"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1f1826]/60 p-4 backdrop-blur-xs"
          >
            <div className="ink-card animate-pop-in w-full max-w-sm rounded-2xl p-6 text-left">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-display text-xl font-extrabold text-[#1f1826]">
                  Add to Home Screen
                </h2>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close instructions"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-[#1f1826] bg-[#fff8f1] text-[#1f1826]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm font-medium text-[#3c3342]">
                <li className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-[#e14942]">1.</span>
                  <span>
                    Tap the <strong>Share</strong> icon{' '}
                    <Share className="inline h-4 w-4 align-text-bottom text-[#2858d6]" /> in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-[#e14942]">2.</span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-display font-extrabold text-[#e14942]">3.</span>
                  <span>
                    Tap <strong>Add</strong> to play full-screen like an app.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="ink-btn mt-5 flex h-11 w-full items-center justify-center rounded-xl bg-[#1f1826] font-display text-sm font-extrabold text-white cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
