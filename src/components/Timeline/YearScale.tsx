import { useMemo } from 'react';
import { generateScaleTicks, generateYearSegments, getScaleMilliseconds } from '@/utils/time';

interface YearScaleProps {
  viewStartMs: number;
  viewEndMs: number;
  scaleMode: string;
  scaleWidth: number;
}

export default function YearScale({ viewStartMs, viewEndMs, scaleMode, scaleWidth }: YearScaleProps) {
  const scaleMs = getScaleMilliseconds(scaleMode);
  const totalWidth = ((viewEndMs - viewStartMs) / scaleMs) * scaleWidth;

  const ticks = useMemo(
    () => generateScaleTicks(viewStartMs, viewEndMs, scaleMs, scaleWidth),
    [viewStartMs, viewEndMs, scaleMs, scaleWidth]
  );

  const yearSegments = useMemo(() => generateYearSegments(ticks), [ticks]);

  return (
    <div className="shrink-0" style={{ width: totalWidth, minWidth: '100%' }}>
      <div className="h-5 flex items-center relative tl-year-row">
        {yearSegments.map((seg, i) => {
          const segWidth = seg.endX - seg.startX;
          if (segWidth < 45) return null;
          return (
            <div
              key={i}
              className="absolute top-0 bottom-0 flex items-center justify-center border-r border-white/[0.06] tl-year-segment"
              style={{ left: seg.startX, width: segWidth }}
            >
              <span className="text-[11px] font-mono font-semibold text-gray-400 tracking-wide px-2 tl-year-label">
                {seg.year}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
