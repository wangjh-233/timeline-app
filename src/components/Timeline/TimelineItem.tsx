import { memo, useCallback, useRef } from 'react';
import { TimelineItemData } from '@/types';
import { calcPositionFromTime, formatDuration, formatTime } from '@/utils/time';
import { useTimelineStore } from '@/store/timelineStore';

function withAlpha(color: string, alphaHex: string): string {
  const a = parseInt(alphaHex, 16) / 255;
  if (color.startsWith('rgba') || color.startsWith('rgb')) {
    const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) return `rgba(${m[1]}, ${m[2]}, ${m[3]}, ${a.toFixed(2)})`;
  }
  if (color.startsWith('#')) {
    return color + alphaHex;
  }
  return color;
}

interface TimelineItemProps {
  item: TimelineItemData;
  viewStartMs: number;
  scaleMs: number;
  scaleWidth: number;
  scaleMode: string;
  isDragging: boolean;
  onResizeStart: (e: React.PointerEvent, itemId: string, edge: 'left' | 'right') => void;
  onMoveStart: (e: React.PointerEvent, itemId: string) => void;
}

const TimelineItem = memo(function TimelineItem({
  item,
  viewStartMs,
  scaleMs,
  scaleWidth,
  scaleMode,
  isDragging,
  onResizeStart,
  onMoveStart,
}: TimelineItemProps) {
  const setContextMenu = useTimelineStore((s) => s.setContextMenu);
  const itemRef = useRef<HTMLDivElement>(null);

  const startMs = new Date(item.startTime).getTime();
  const endMs = new Date(item.endTime).getTime();
  const left = calcPositionFromTime(startMs, viewStartMs, scaleMs, scaleWidth);
  const width = calcPositionFromTime(endMs, viewStartMs, scaleMs, scaleWidth) - left;
  const top = item.trackIndex * 48 + 5;

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        itemId: item.id,
      });
    },
    [item.id, setContextMenu]
  );

  const handleResizeLeft = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      onResizeStart(e, item.id, 'left');
    },
    [item.id, onResizeStart]
  );

  const handleResizeRight = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      onResizeStart(e, item.id, 'right');
    },
    [item.id, onResizeStart]
  );

  const handleMoveStart = useCallback(
    (e: React.PointerEvent) => {
      onMoveStart(e, item.id);
    },
    [item.id, onMoveStart]
  );

  if (width < 20) return null;

  return (
    <div
      ref={itemRef}
      data-item-id={item.id}
      data-start={item.startTime}
      data-end={item.endTime}
      data-track={item.trackIndex}
      className="tl-item-card absolute group cursor-pointer select-none"
      style={{
        left,
        top,
        width,
        height: 38,
        zIndex: isDragging ? 50 : 10,
        opacity: isDragging ? 0.85 : 1,
        transition: isDragging ? 'none' : 'box-shadow 0.15s ease',
      }}
      onContextMenu={handleContextMenu}
      onPointerDown={handleMoveStart}
    >
      <div
        className="tl-item-bg absolute inset-0 rounded-md border"
        style={{
          background: `linear-gradient(135deg, ${withAlpha(item.color, '22')} 0%, ${withAlpha(item.color, '15')} 100%)`,
          borderColor: `${withAlpha(item.color, '40')}`,
          boxShadow: isDragging
            ? `0 4px 20px ${withAlpha(item.color, '30')}`
            : `0 1px 3px rgba(0,0,0,0.3)`,
        }}
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-md"
          style={{ background: item.color }}
        />
        <div className="absolute inset-0 flex items-center px-2.5 pl-[6px] gap-1.5 min-w-0">
          <span className="text-xs font-medium text-white/90 truncate leading-none">
            {item.name}
          </span>
        </div>
      </div>

      <div
        className="absolute left-0 top-0 bottom-0 w-[8px] cursor-col-resize z-10 opacity-0 group-hover:opacity-100 transition-opacity rounded-l-md"
        style={{ background: `${withAlpha(item.color, '40')}`, backdropFilter: 'blur(2px)' }}
        onPointerDown={handleResizeLeft}
      />

      <div
        className="absolute right-0 top-0 bottom-0 w-[8px] cursor-col-resize z-10 opacity-0 group-hover:opacity-100 transition-opacity rounded-r-md"
        style={{ background: `${withAlpha(item.color, '40')}`, backdropFilter: 'blur(2px)' }}
        onPointerDown={handleResizeRight}
      />

      <div
        className="absolute inset-0 rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
        style={{
          boxShadow: `0 0 0 1px ${withAlpha(item.color, '60')} inset`,
        }}
      />

      {width > 100 && (
        <div className="absolute -bottom-5 left-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
          <span className="text-[10px] font-mono text-gray-500">
            {formatTime(item.startTime, scaleMode)}
          </span>
          <span className="text-[10px] text-gray-600">—</span>
          <span className="text-[10px] font-mono text-gray-500">
            {formatTime(item.endTime, scaleMode)}
          </span>
          <span className="text-[10px] text-gray-600 ml-1">
            ({formatDuration(item.startTime, item.endTime)})
          </span>
        </div>
      )}
    </div>
  );
});

export default TimelineItem;
