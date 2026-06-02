import { useMemo } from 'react';
import { generateScaleTicks, computeLabelStep } from '@/utils/time';
import { getScaleMilliseconds } from '@/utils/time';

interface TimeScaleProps {
  viewStartMs: number;
  viewEndMs: number;
  scaleMode: string;
  scaleWidth: number;
}

export default function TimeScale({ viewStartMs, viewEndMs, scaleMode, scaleWidth }: TimeScaleProps) {
  const scaleMs = getScaleMilliseconds(scaleMode);
  const totalWidth = ((viewEndMs - viewStartMs) / scaleMs) * scaleWidth;

  const ticks = useMemo(
    () => generateScaleTicks(viewStartMs, viewEndMs, scaleMs, scaleWidth),
    [viewStartMs, viewEndMs, scaleMs, scaleWidth]
  );

  const labelStep = useMemo(() => computeLabelStep(scaleWidth), [scaleWidth]);

  const visibleTicks = useMemo(
    () => ticks.filter((_, i) => i % labelStep === 0),
    [ticks, labelStep]
  );

  return (
    <div className="shrink-0" style={{ width: totalWidth, minWidth: '100%' }}>
      <div className="h-5 flex items-center relative border-b border-white/[0.04] tl-md-row">
        {visibleTicks.map((tick, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 flex items-center"
            style={{ left: tick.x }}
          >
            <span className="text-xs font-mono text-gray-500 whitespace-nowrap pl-[3px] tl-md-label">
              {tick.monthDayLabel}
            </span>
            {i < visibleTicks.length - 1 && (
              <div className="absolute top-0 bottom-0 w-px bg-white/[0.04] tl-md-tick" style={{ left: -1 }} />
            )}
          </div>
        ))}
      </div>

      <div className="h-5 flex items-end relative">
        {visibleTicks.map((tick, i) => (
          <div
            key={i}
            className="absolute bottom-0 flex flex-col items-start"
            style={{ left: tick.x }}
          >
            <span className="text-xs font-mono text-gray-400 whitespace-nowrap mb-0.5 pl-[3px] tl-time-label">
              {tick.timeLabel}
            </span>
            <div className="w-px h-2 bg-white/[0.1] tl-time-tick" />
          </div>
        ))}
      </div>
    </div>
  );
}
