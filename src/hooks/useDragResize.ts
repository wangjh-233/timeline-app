import { useCallback, useRef, useState } from 'react';
import { calcTimeFromPosition, snapToMinutes } from '@/utils/time';

interface UseDragResizeOptions {
  viewStartMs: number;
  scaleMs: number;
  scaleWidth: number;
  onResizeStart: (itemId: string) => void;
  onResize: (itemId: string, newStart: string, newEnd: string) => void;
  onResizeEnd: (itemId: string) => void;
}

export function useDragResize({
  viewStartMs,
  scaleMs,
  scaleWidth,
  onResizeStart,
  onResize,
  onResizeEnd,
}: UseDragResizeOptions) {
  const [dragging, setDragging] = useState<{
    itemId: string;
    edge: 'left' | 'right';
    originalStart: string;
    originalEnd: string;
    startX: number;
  } | null>(null);

  const ghostRef = useRef<HTMLDivElement | null>(null);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent, itemId: string, edge: 'left' | 'right') => {
      e.stopPropagation();
      e.preventDefault();
      const itemEl = (e.target as HTMLElement).closest('[data-item-id]') as HTMLElement;
      if (!itemEl) return;
      const originalStart = itemEl.dataset.start || '';
      const originalEnd = itemEl.dataset.end || '';

      setDragging({ itemId, edge, originalStart, originalEnd, startX: e.clientX });
      onResizeStart(itemId);
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [onResizeStart]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - dragging.startX;
      const timeDelta = (dx / scaleWidth) * scaleMs;

      if (dragging.edge === 'left') {
        const newStartMs = snapToMinutes(new Date(dragging.originalStart).getTime() + timeDelta);
        const newEnd = new Date(dragging.originalEnd).getTime();
        if (newStartMs < newEnd) {
          onResize(dragging.itemId, new Date(newStartMs).toISOString(), dragging.originalEnd);
        }
      } else {
        const newEndMs = snapToMinutes(new Date(dragging.originalEnd).getTime() + timeDelta);
        const newStart = new Date(dragging.originalStart).getTime();
        if (newEndMs > newStart) {
          onResize(dragging.itemId, dragging.originalStart, new Date(newEndMs).toISOString());
        }
      }
    },
    [dragging, scaleWidth, scaleMs, onResize]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      setDragging(null);
      onResizeEnd(dragging.itemId);
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    },
    [dragging, onResizeEnd]
  );

  return {
    dragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
