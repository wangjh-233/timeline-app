interface TimelineGridProps {
  viewStartMs: number;
  viewEndMs: number;
  scaleMs: number;
  scaleWidth: number;
  trackCount: number;
  children: React.ReactNode;
  onContextMenu?: (e: React.MouseEvent) => void;
}

export default function TimelineGrid({
  viewStartMs, viewEndMs, scaleMs, scaleWidth, trackCount, children, onContextMenu,
}: TimelineGridProps) {
  const totalWidthRaw = ((viewEndMs - viewStartMs) / scaleMs) * scaleWidth;
  const totalWidth = isNaN(totalWidthRaw) ? 800 : totalWidthRaw;
  const safeTrackCount = isNaN(trackCount) || trackCount <= 0 ? 4 : trackCount;
  const subTicksPerScale = scaleMs >= 86400000 ? 24 : scaleMs >= 14400000 ? 4 : 6;
  const subScaleMs = scaleMs / subTicksPerScale;
  const totalSubTicks = Math.ceil((viewEndMs - viewStartMs) / subScaleMs);
  const subScaleWidth = scaleWidth / subTicksPerScale;

  return (
    <div className="tl-grid-container relative" onContextMenu={onContextMenu}>
      <div className="relative" style={{ width: totalWidth, height: safeTrackCount * 48 }}>
        {Array.from({ length: totalSubTicks + 1 }).map((_, i) => (
          <div key={i} className="tl-grid-vline absolute top-0 h-full w-px"
            style={{ left: i * subScaleWidth, background: i % subTicksPerScale === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.015)' }} />
        ))}
        {Array.from({ length: safeTrackCount + 1 }).map((_, i) => (
          <div key={`h-${i}`} className="tl-grid-hline absolute left-0 right-0 h-px"
            style={{ top: i * 48, background: 'rgba(255,255,255,0.04)' }} />
        ))}
        {children}
      </div>
    </div>
  );
}