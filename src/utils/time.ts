import { MAX_TIMELINE_TIME, EXTRA_SCALE_TICKS } from '@/types';

export function itemsOverlapOnTrack(
  a: { startTime: string; endTime: string; trackIndex: number },
  b: { startTime: string; endTime: string; trackIndex: number }
): boolean {
  if (a.trackIndex !== b.trackIndex) return false;
  const aStart = new Date(a.startTime).getTime();
  const aEnd = new Date(a.endTime).getTime();
  const bStart = new Date(b.startTime).getTime();
  const bEnd = new Date(b.endTime).getTime();
  return aStart < bEnd && aEnd > bStart;
}

export function formatTime(dateStr: string, scaleMode: string): string {
  const d = new Date(dateStr);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');

  if (scaleMode === '1d') {
    return `${year}-${month}-${day}`;
  }
  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

export function formatDuration(startStr: string, endStr: string): string {
  const start = new Date(startStr).getTime();
  const end = new Date(endStr).getTime();
  const diffMs = end - start;
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) return `${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h`;
  return `${minutes}m`;
}

export function calcTimeFromPosition(
  px: number,
  viewStartMs: number,
  scaleMs: number,
  scaleWidth: number
): number {
  return viewStartMs + (px / scaleWidth) * scaleMs;
}

export function calcPositionFromTime(
  timeMs: number,
  viewStartMs: number,
  scaleMs: number,
  scaleWidth: number
): number {
  return ((timeMs - viewStartMs) / scaleMs) * scaleWidth;
}

export function snapToMinutes(timeMs: number, minutes: number = 5): number {
  const msPerMin = 60000;
  return Math.round(timeMs / (msPerMin * minutes)) * (msPerMin * minutes);
}

export function getScaleMilliseconds(scaleMode: string): number {
  switch (scaleMode) {
    case '1h': return 60 * 60 * 1000;
    case '4h': return 4 * 60 * 60 * 1000;
    case '1d': return 24 * 60 * 60 * 1000;
    default: return 60 * 60 * 1000;
  }
}

export function getViewStartTime(items: { startTime: string; endTime: string }[], paddingHours: number = 2): Date {
  const nowMs = Date.now();
  if (items.length === 0) {
    const d = new Date(nowMs - paddingHours * 60 * 60 * 1000);
    d.setMinutes(0, 0, 0);
    return d;
  }
  let earliest = Infinity;
  for (const item of items) {
    const t = new Date(item.startTime).getTime();
    if (t < earliest) earliest = t;
  }
  const d = new Date(Math.min(earliest, nowMs));
  d.setHours(d.getHours() - paddingHours);
  d.setMinutes(0, 0, 0);
  return d;
}

export function getViewEndTime(
  items: { startTime: string; endTime: string }[],
  scaleMode: string,
  scaleWidth: number,
  viewportWidth: number,
  paddingHours: number = 2
): Date {
  let latest = -Infinity;
  for (const item of items) {
    const t = new Date(item.endTime).getTime();
    if (t > latest) latest = t;
  }

  const scaleMs = getScaleMilliseconds(scaleMode);
  const extraMs = EXTRA_SCALE_TICKS * scaleMs;
  let viewEndMs: number;

  if (items.length === 0) {
    const d = new Date();
    d.setHours(d.getHours() + 24);
    d.setMinutes(0, 0, 0);
    viewEndMs = d.getTime();
  } else {
    const paddedMs = latest + paddingHours * 60 * 60 * 1000;
    viewEndMs = paddedMs;
  }

  const fillViewportMs = (items.length === 0 ? new Date(Date.now() - 3600000).getTime() : items.length > 0 ? getViewStartTime(items).getTime() : Date.now()) +
    (viewportWidth / scaleWidth) * scaleMs;

  viewEndMs = Math.max(viewEndMs, fillViewportMs);
  viewEndMs = Math.max(viewEndMs, Date.now() + paddingHours * 60 * 60 * 1000);
  viewEndMs = viewEndMs + extraMs;
  viewEndMs = Math.min(viewEndMs, MAX_TIMELINE_TIME);

  return new Date(viewEndMs);
}

export function generateScaleTicks(viewStartMs: number, viewEndMs: number, scaleMs: number, scaleWidth: number) {
  const ticks: {
    ms: number;
    x: number;
    yearLabel: string;
    monthDayLabel: string;
    timeLabel: string;
  }[] = [];
  const startTick = Math.floor(viewStartMs / scaleMs) * scaleMs;

  for (let ms = startTick; ms <= viewEndMs; ms += scaleMs) {
    const x = ((ms - viewStartMs) / scaleMs) * scaleWidth;
    const d = new Date(ms);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    const yearLabel = `${d.getFullYear()}`;
    const monthDayLabel = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    let timeLabel: string;
    if (scaleMs <= 3600000) {
      timeLabel = `${hours}:${minutes}:${seconds}`;
    } else if (scaleMs <= 86400000) {
      timeLabel = `${hours}:${minutes}`;
    } else {
      timeLabel = `${hours}:${minutes}`;
    }

    ticks.push({ ms, x, yearLabel, monthDayLabel, timeLabel });
  }

  return ticks;
}

export function generateYearSegments(ticks: { ms: number; x: number }[]): { year: string; startX: number; endX: number }[] {
  if (ticks.length === 0) return [];
  const segments: { year: string; startX: number; endX: number }[] = [];
  let currentYear = '';
  let segmentStart = 0;

  for (let i = 0; i < ticks.length; i++) {
    const d = new Date(ticks[i].ms);
    const y = `${d.getFullYear()}`;
    if (y !== currentYear) {
      if (currentYear) {
        segments.push({ year: currentYear, startX: segmentStart, endX: ticks[i - 1].x });
      }
      currentYear = y;
      segmentStart = ticks[i].x;
    }
  }
  if (currentYear) {
    segments.push({ year: currentYear, startX: segmentStart, endX: ticks[ticks.length - 1].x });
  }
  return segments;
}

export function computeLabelStep(scaleWidth: number): number {
  const minPxPerLabel = 55;
  return Math.max(1, Math.round(minPxPerLabel / scaleWidth));
}

export function calculateViewRange(
  items: { startTime: string; endTime: string }[],
  scaleMode: string,
  scaleWidth: number,
  viewportWidth: number
): { viewStartMs: number; viewEndMs: number } {
  const viewStart = getViewStartTime(items);
  const viewEnd = getViewEndTime(items, scaleMode, scaleWidth, viewportWidth);
  return { viewStartMs: viewStart.getTime(), viewEndMs: viewEnd.getTime() };
}
