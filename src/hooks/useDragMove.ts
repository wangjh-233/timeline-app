import { useCallback, useRef, useState } from 'react';
import { calcTimeFromPosition, snapToMinutes } from '@/utils/time';

interface UseDragMoveOptions {
  viewStartMs: number;
  scaleMs: number;
  scaleWidth: number;
  trackHeight: number;
  onMoveStart: (itemId: string) => void;
  onMove: (itemId: string, newStart: string, newEnd: string, newTrack: number) => void;
  onMoveEnd: (itemId: string) => void;
}

export function useDragMove({
  viewStartMs,
  scaleMs,
  scaleWidth,
  trackHeight,
  onMoveStart,
  onMove,
  onMoveEnd,
}: UseDragMoveOptions) {
  const [dragState, setDragState] = useState<{
    itemId: string;
    originalStart: string;
    originalEnd: string;
    originalTrack: number;
    durationMs: number;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);

  const doubleClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clickCount = useRef(0);
  const lastClickTime = useRef(0);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, itemId: string) => {
      const now = Date.now();
      if (now - lastClickTime.current < 400) {
        clickCount.current++;
        if (clickCount.current >= 2) {
          clickCount.current = 0;
          if (doubleClickTimer.current) clearTimeout(doubleClickTimer.current);
          const itemEl = (e.target as HTMLElement).closest('[data-item-id]') as HTMLElement;
          if (!itemEl) return;
          const originalStart = itemEl.dataset.start || '';
          const originalEnd = itemEl.dataset.end || '';
          const originalTrack = parseInt(itemEl.dataset.track || '0', 10);
          const durationMs = new Date(originalEnd).getTime() - new Date(originalStart).getTime();

          setDragState({
            itemId,
            originalStart,
            originalEnd,
            originalTrack,
            durationMs,
            startX: e.clientX,
            startY: e.clientY,
            active: true,
          });
          onMoveStart(itemId);
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          e.preventDefault();
          return;
        }
      } else {
        clickCount.current = 1;
      }
      lastClickTime.current = now;

      if (doubleClickTimer.current) clearTimeout(doubleClickTimer.current);
      doubleClickTimer.current = setTimeout(() => {
        clickCount.current = 0;
      }, 400);
    },
    [onMoveStart]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragState?.active) return;
      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      const timeDeltaMs = (dx / scaleWidth) * scaleMs;
      const trackDelta = Math.round(dy / trackHeight);

      const newStartMs = snapToMinutes(new Date(dragState.originalStart).getTime() + timeDeltaMs);
      const newEndMs = newStartMs + dragState.durationMs;
      const newTrack = Math.max(0, dragState.originalTrack + trackDelta);

      onMove(
        dragState.itemId,
        new Date(newStartMs).toISOString(),
        new Date(newEndMs).toISOString(),
        newTrack
      );
    },
    [dragState, scaleWidth, scaleMs, trackHeight, onMove]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!dragState?.active) return;
      setDragState(null);
      onMoveEnd(dragState.itemId);
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    },
    [dragState, onMoveEnd]
  );

  return {
    dragState,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
