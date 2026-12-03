import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="lj-neu-btn fixed bottom-4 left-4 z-50 flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[var(--lj-text)]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[var(--lj-accent)]" />
      <span>Offline Mode — All cached lessons ready</span>
    </div>
  );
}
