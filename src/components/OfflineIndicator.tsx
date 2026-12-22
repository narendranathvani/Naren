import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="ink-card-sm fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#fff2d6] px-3 py-1.5 text-xs font-bold text-[#1f1826]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#d98c1c]" />
      <span>Offline mode — game still playable</span>
    </div>
  );
}
