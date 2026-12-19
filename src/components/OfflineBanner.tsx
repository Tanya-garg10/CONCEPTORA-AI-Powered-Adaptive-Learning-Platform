import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineBannerProps {
  offlineSavedCount: number;
  onOpenOfflineShelf?: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ offlineSavedCount, onOpenOfflineShelf }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      className="border-b border-[#E5C99A] bg-[#FDF6E8] px-4 py-2.5 text-xs text-[#5E3E0B]"
      role="status"
      aria-live="polite"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            <strong>You are offline.</strong> Saved lessons and pre-loaded sample quizzes remain readable locally.
            Generating new AI explanations, translations, or quizzes requires an internet connection.
          </span>
        </div>
        {offlineSavedCount > 0 && onOpenOfflineShelf && (
          <button
            type="button"
            onClick={onOpenOfflineShelf}
            className="font-semibold text-[#5E3E0B] underline underline-offset-2 whitespace-nowrap shrink-0"
          >
            Open saved lessons ({offlineSavedCount})
          </button>
        )}
      </div>
    </div>
  );
};
