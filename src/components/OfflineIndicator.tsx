import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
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
    <div className="rounded-2xl bg-amber-500 text-white px-3.5 py-2 text-xs font-extrabold flex items-center gap-2 shadow-sm">
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>Modo sin conexión · Usando datos locales y mapa Offline PP</span>
    </div>
  );
};
