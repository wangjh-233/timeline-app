import { useMemo, useCallback, useRef, useEffect, useState } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import {
  getScaleMilliseconds,
  getViewStartTime,
  getViewEndTime,
  calcTimeFromPosition,
  snapToMinutes,
  itemsOverlapOnTrack,
} from '@/utils/time';
import { MAX_TRACK_COUNT, MIN_SCALE_WIDTH, MAX_SCALE_WIDTH } from '@/types';
import { useDragResize } from '@/hooks/useDragResize';
import { useDragMove } from '@/hooks/useDragMove';
import TimeScale from './TimeScale';
import TrackPanel from './TrackPanel';
import TimelineGrid from './TimelineGrid';
import TimelineItem from './TimelineItem';

const MIN_VISIBLE_TRACKS = 1;
const SCALE_STEP = 10;

export default function TimelineView() {
  const items = useTimelineStore((s) => s.items);
  const visibleItems = useMemo(() => items.filter((i) => !i.hiddenOnTimeline), [items]);
  const settings = useTimelineStore((s) => s.settings);
  const setSettings = useTimelineStore((s) => s.setSettings);
  const setContextMenu = useTimelineStore((s) => s.setContextMenu);
  const updateItem = useTimelineStore((s) => s.updateItem);
  const moveItem = useTimelineStore((s) => s.moveItem);
  const addItem = useTimelineStore((s) => s.addItem);

  const mainScrollRef = useRef<HTMLDivElement>(null);
  const scaleHeaderRef = useRef<HTMLDivElement>(null);
  const trackPanelContentRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(800);

  const panRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    scrollStartX: number;
    scrollStartY: number;
  } | null>(null);

  const maxItemTrack = useMemo(
    () => Math.max(-1, ...visibleItems.map((i) => i.trackIndex)),
    [visibleItems]
  );

  const trackPanelItems = useMemo(
    () => {
      const map = new Map<number, string>();
      for (const item of visibleItems) {
        if (!map.has(item.trackIndex)) {
          map.set(item.trackIndex, item.color);
        }
      }
      return Array.from(map.entries()).map(([trackIndex, color]) => ({ trackIndex, color }));
    },
    [visibleItems]
  );

  const effectiveTrackCount = useMemo(() => {
    const visibleCount = settings.visibleTrackCount ?? MIN_VISIBLE_TRACKS;
    const needed = Math.max(maxItemTrack + 1, visibleCount, MIN_VISIBLE_TRACKS);
    return Math.min(needed, MAX_TRACK_COUNT);
  }, [maxItemTrack, settings.visibleTrackCount]);

  const handleAddTrack = useCallback(() => {
    const next = Math.min(effectiveTrackCount + 1, MAX_TRACK_COUNT);
    setSettings({ visibleTrackCount: next });
  }, [effectiveTrackCount, setSettings]);

  const checkOverlap = useCallback(
    (newItem: { startTime: string; endTime: string; trackIndex: number }, excludeId?: string) => {
      for (const item of items) {
        if (excludeId && item.id === excludeId) continue;
        if (itemsOverlapOnTrack(newItem, item)) return true;
      }
      return false;
    },
    [items]
  );

  useEffect(() => {
    const el = mainScrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) setContainerWidth(entry.contentRect.width);
    });
    observer.observe(el);
    setContainerWidth(el.clientWidth || 800);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const mainScroll = mainScrollRef.current;
    const scaleHeader = scaleHeaderRef.current;
    if (!mainScroll) return;
    const sync = () => {
      if (scaleHeader) scaleHeader.scrollLeft = mainScroll.scrollLeft;
    };
    mainScroll.addEventListener('scroll', sync, { passive: true });
    return () => mainScroll.removeEventListener('scroll', sync);
  }, [settings.scaleWidth]);

  useEffect(() => {
    const mainScroll = mainScrollRef.current;
    const trackContent = trackPanelContentRef.current;
    if (!mainScroll || !trackContent) return;
    const sync = () => { trackContent.scrollTop = mainScroll.scrollTop; };
    mainScroll.addEventListener('scroll', sync, { passive: true });
    return () => mainScroll.removeEventListener('scroll', sync);
  }, [effectiveTrackCount]);

  useEffect(() => {
    const el = mainScrollRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const currentWidth = useTimelineStore.getState().settings.scaleWidth;
      const delta = e.deltaY > 0 ? -SCALE_STEP : SCALE_STEP;
      const newWidth = Math.max(MIN_SCALE_WIDTH, Math.min(MAX_SCALE_WIDTH, currentWidth + delta));
      setSettings({ scaleWidth: newWidth });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [setSettings]);

  const viewStartMs = useMemo(() => getViewStartTime(visibleItems).getTime(), [visibleItems]);
  const scaleMs = useMemo(() => getScaleMilliseconds(settings.scaleMode), [settings.scaleMode]);
  const viewEndMs = useMemo(
    () => getViewEndTime(visibleItems, settings.scaleMode, settings.scaleWidth, containerWidth).getTime(),
    [visibleItems, settings.scaleMode, settings.scaleWidth, containerWidth]
  );

  const visibleYear = useMemo(() => {
    const startYear = new Date(viewStartMs).getFullYear();
    const endYear = new Date(viewEndMs).getFullYear();
    if (startYear === endYear) return `${startYear}`;
    return `${startYear} - ${endYear}`;
  }, [viewStartMs, viewEndMs]);

  const [, forceTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const nowMs = Date.now();
  const nowLineX = ((nowMs - viewStartMs) / scaleMs) * settings.scaleWidth;

  useEffect(() => {
    const el = mainScrollRef.current;
    if (!el || containerWidth <= 0) return;
    const targetX = nowLineX - containerWidth * 0.25;
    el.scrollLeft = Math.max(0, targetX);
  }, [scaleMs, settings.scaleWidth]);

  const onResizeOverlap = useCallback(
    (id: string, newStart: string, newEnd: string) => {
      const item = items.find((i) => i.id === id);
      if (!item) return false;
      return checkOverlap({ startTime: newStart, endTime: newEnd, trackIndex: item.trackIndex }, id);
    },
    [items, checkOverlap]
  );

  const {
    dragging: resizeDrag,
    handlePointerDown: handleResizeDown,
    handlePointerMove: handleResizeMove,
    handlePointerUp: handleResizeUp,
  } = useDragResize({
    viewStartMs, scaleMs, scaleWidth: settings.scaleWidth,
    onResizeStart: useCallback(() => {}, []),
    onResize: useCallback((id, newStart, newEnd) => {
      if (!onResizeOverlap(id, newStart, newEnd)) {
        updateItem(id, { startTime: newStart, endTime: newEnd });
      }
    }, [updateItem, onResizeOverlap]),
    onResizeEnd: useCallback(() => {}, []),
  });

  const onMoveOverlap = useCallback(
    (id: string, newStart: string, newEnd: string, newTrack: number) => {
      return checkOverlap({ startTime: newStart, endTime: newEnd, trackIndex: newTrack }, id);
    },
    [checkOverlap]
  );

  const {
    dragState: moveDrag,
    handlePointerDown: handleMoveDown,
    handlePointerMove: handleMoveMove,
    handlePointerUp: handleMoveUp,
  } = useDragMove({
    viewStartMs, scaleMs, scaleWidth: settings.scaleWidth, trackHeight: 48,
    onMoveStart: useCallback(() => {}, []),
    onMove: useCallback((id, newStart, newEnd, newTrack) => {
      const clampedTrack = Math.min(newTrack, effectiveTrackCount - 1);
      if (!onMoveOverlap(id, newStart, newEnd, clampedTrack)) {
        moveItem(id, newStart, newEnd, clampedTrack);
      }
    }, [moveItem, effectiveTrackCount, onMoveOverlap]),
    onMoveEnd: useCallback(() => {}, []),
  });

  const onGridPointerDown = useCallback((e: React.PointerEvent) => {
    if (resizeDrag || moveDrag?.active) return;
    const target = e.target as HTMLElement;
    if (target.closest('[data-item-id]')) return;
    const el = mainScrollRef.current;
    if (!el) return;
    panRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollStartX: el.scrollLeft,
      scrollStartY: el.scrollTop,
    };
    el.setPointerCapture(e.pointerId);
    el.style.cursor = 'grabbing';
  }, [resizeDrag, moveDrag]);

  const isDragging = !!(resizeDrag || moveDrag?.active || panRef.current?.active);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (panRef.current?.active) {
      const pan = panRef.current;
      const el = mainScrollRef.current;
      if (!el) return;
      el.scrollLeft = pan.scrollStartX - (e.clientX - pan.startX);
      el.scrollTop = pan.scrollStartY - (e.clientY - pan.startY);
      return;
    }
    if (resizeDrag) handleResizeMove(e);
    if (moveDrag?.active) handleMoveMove(e);
  }, [resizeDrag, moveDrag, handleResizeMove, handleMoveMove]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (panRef.current?.active) {
      panRef.current = null;
      const el = mainScrollRef.current;
      if (el) { el.releasePointerCapture(e.pointerId); el.style.cursor = ''; }
      return;
    }
    if (resizeDrag) handleResizeUp(e);
    if (moveDrag?.active) handleMoveUp(e);
  }, [resizeDrag, moveDrag, handleResizeUp, handleMoveUp]);

  const handleGridContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const gridEl = e.currentTarget as HTMLElement;
    const scrollLeft = mainScrollRef.current?.scrollLeft || 0;
    const scrollTop = mainScrollRef.current?.scrollTop || 0;
    const clickX = e.clientX - gridEl.getBoundingClientRect().left + scrollLeft;
    const clickY = e.clientY - gridEl.getBoundingClientRect().top + scrollTop;
    const clickedTrack = Math.min(Math.max(0, Math.floor(clickY / 48)), effectiveTrackCount - 1);
    const clickedTimeMs = calcTimeFromPosition(clickX, viewStartMs, scaleMs, settings.scaleWidth);
    const snappedMs = snapToMinutes(clickedTimeMs);
    const endMs = snappedMs + 60 * 60 * 1000;

    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      itemId: null,
      extraData: {
        mode: 'blank',
        trackIndex: clickedTrack,
        startTime: new Date(snappedMs).toISOString(),
        endTime: new Date(endMs).toISOString(),
      },
    });
  }, [viewStartMs, scaleMs, settings.scaleWidth, effectiveTrackCount, setContextMenu]);

  return (
    <div
      className="flex flex-1 overflow-hidden"
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ touchAction: 'none' }}
    >
      <TrackPanel
        ref={trackPanelContentRef}
        items={visibleItems}
        trackCount={effectiveTrackCount}
        onAddTrack={handleAddTrack}
      />
      <div className="tl-view-right flex-1 flex flex-col overflow-hidden">
        <div className="tl-view-year h-5 flex items-center justify-center border-b border-white/[0.04] shrink-0">
          <span className="text-[11px] font-mono font-semibold text-gray-400 tracking-wide">{visibleYear}</span>
        </div>
        <div ref={scaleHeaderRef} className="flex overflow-hidden border-b border-white/[0.06]" style={{ paddingLeft: 60 }}>
          <TimeScale viewStartMs={viewStartMs} viewEndMs={viewEndMs} scaleMode={settings.scaleMode} scaleWidth={settings.scaleWidth} />
        </div>
        <div ref={mainScrollRef} className="tl-view-scroll flex-1 overflow-auto timeline-scroll" onPointerDown={onGridPointerDown} style={{ paddingLeft: 60 }}>
          <TimelineGrid
            viewStartMs={viewStartMs} viewEndMs={viewEndMs} scaleMs={scaleMs}
            scaleWidth={settings.scaleWidth} trackCount={effectiveTrackCount}
            onContextMenu={handleGridContextMenu}
          >
            {nowMs >= viewStartMs && nowMs <= viewEndMs && (
              <div
                className="absolute top-0 bottom-0 w-0.5 z-20 pointer-events-none"
                style={{
                  left: nowLineX,
                  background: 'linear-gradient(180deg, #ef4444 0%, #f87171 100%)',
                  boxShadow: '0 0 6px rgba(239,68,68,0.4)',
                }}
              >
                <div
                  className="absolute -top-1 -left-[3px] w-2 h-2 rounded-full"
                  style={{ background: '#ef4444', boxShadow: '0 0 4px rgba(239,68,68,0.6)' }}
                />
              </div>
            )}
            {visibleItems.map((item) => (
              <TimelineItem
                key={item.id} item={item}
                viewStartMs={viewStartMs} scaleMs={scaleMs}
                scaleWidth={settings.scaleWidth} scaleMode={settings.scaleMode}
                isDragging={isDragging && (resizeDrag?.itemId === item.id || moveDrag?.itemId === item.id)}
                onResizeStart={handleResizeDown}
                onMoveStart={handleMoveDown}
              />
            ))}
          </TimelineGrid>
        </div>
      </div>
    </div>
  );
}
