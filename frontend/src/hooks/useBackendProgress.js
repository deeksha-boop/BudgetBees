/**
 * src/hooks/useBackendProgress.js
 *
 * Thin wrapper that syncs local game events (XP, badges, calculator usage)
 * to the backend without changing any existing frontend behaviour.
 *
 * Usage:
 *   import { useSyncProgress } from '@/hooks/useBackendProgress';
 *   useSyncProgress(); // call once inside AppLayout or a top-level component
 */
import { useEffect, useRef } from "react";
import { progressAPI, badgeAPI } from "@/services/api";
import { useAuth } from "@/hooks/useAuth";

/**
 * Listens to the existing 'bb:game' custom event fired by lib/game.ts
 * and persists changes to the backend.
 *
 * This is additive — it does NOT replace localStorage-based game state.
 */
export function useSyncProgress() {
  const { isAuthenticated } = useAuth();
  const lastXp = useRef(0);
  const lastBadges = useRef([]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handler = async (e) => {
      const state = e.detail;
      if (!state) return;

      const xpDelta   = state.xp - lastXp.current;
      const newBadges = state.badges.filter((b) => !lastBadges.current.includes(b));

      // Fire-and-forget — don't block the UI
      if (xpDelta !== 0) {
        progressAPI
          .update({ xpDelta, reason: "Frontend game event", calcsTried: state.calcsTried })
          .catch(() => {});
      }

      for (const badgeId of newBadges) {
        badgeAPI.unlock(badgeId).catch(() => {});
      }

      lastXp.current     = state.xp;
      lastBadges.current = [...state.badges];
    };

    window.addEventListener("bb:game", handler);
    return () => window.removeEventListener("bb:game", handler);
  }, [isAuthenticated]);
}
