import { useCallback, useEffect } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { NotificationData } from '@/types';

const SNOOZE_DURATION = 30 * 60 * 1000;
const CLOSE_DURATION = 10 * 60 * 1000;
const VIEW_DURATION = 60 * 60 * 1000;

const snoozeMap = new Map<string, number>();
const recentNotifIds = new Set<string>();
let globalTimer: ReturnType<typeof setInterval> | null = null;

export function useReminder() {
  const snoozeItem = useCallback((itemId: string, durationMs: number) => {
    snoozeMap.set(`reminder-${itemId}`, Date.now() + durationMs);
  }, []);

  return { snoozeItem, SNOOZE_DURATION, CLOSE_DURATION, VIEW_DURATION };
}

export function useReminderTimer() {
  useEffect(() => {
    if (globalTimer) return;
    globalTimer = setInterval(() => {
      const now = Date.now();
      const state = useTimelineStore.getState();
      for (const item of state.items) {
        const endMs = new Date(item.endTime).getTime();
        const remainingMs = endMs - now;
        if (remainingMs <= 0 || remainingMs > 60 * 60 * 1000) continue;

        const key = `reminder-${item.id}`;
        const snoozedUntil = snoozeMap.get(key);
        if (snoozedUntil && now < snoozedUntil) continue;

        const dedupKey = `${item.id}-${Math.floor(now / 10000)}`;
        if (recentNotifIds.has(dedupKey)) continue;
        recentNotifIds.add(dedupKey);
        if (recentNotifIds.size > 200) recentNotifIds.clear();

        state.addNotification({
          id: `${key}-${now}`,
          itemId: item.id,
          itemName: item.name,
          remainingMs,
          createdAt: now,
        });
      }
    }, 10000);

    return () => {
      if (globalTimer) {
        clearInterval(globalTimer);
        globalTimer = null;
      }
    };
  }, []);
}
