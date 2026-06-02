import { useMemo, forwardRef, useState, useCallback, useRef, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { useTimelineStore } from '@/store/timelineStore';
import { MAX_TRACK_COUNT } from '@/types';

interface TrackPanelProps {
  items: { trackIndex: number; color: string }[];
  trackCount: number;
  onAddTrack: () => void;
}

const TrackPanel = forwardRef<HTMLDivElement, TrackPanelProps>(function TrackPanel(
  { items, trackCount, onAddTrack },
  ref
) {
  const trackNames = useTimelineStore((s) => s.settings.trackNames);
  const setTrackName = useTimelineStore((s) => s.setTrackName);
  const setContextMenu = useTimelineStore((s) => s.setContextMenu);
  const [editingTrack, setEditingTrack] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const tracks = useMemo(() => {
    if (!items || trackCount <= 0) return [];
    const map = new Map<number, string>();
    for (const item of items) {
      if (!map.has(item.trackIndex)) {
        map.set(item.trackIndex, item.color);
      }
    }
    const result: { index: number; color?: string; occupied: boolean }[] = [];
    for (let i = 0; i < trackCount; i++) {
      result.push({ index: i, color: map.get(i), occupied: map.has(i) });
    }
    return result;
  }, [items, trackCount]);

  useEffect(() => {
    if (editingTrack !== null && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTrack]);

  const startEditing = useCallback((trackIndex: number) => {
    setEditingTrack(trackIndex);
    setEditValue(trackNames[trackIndex] || `轨道 ${trackIndex + 1}`);
  }, [trackNames]);

  const commitEdit = useCallback(() => {
    if (editingTrack !== null) {
      const trimmed = editValue.trim();
      if (trimmed) {
        setTrackName(editingTrack, trimmed);
      }
      setEditingTrack(null);
    }
  }, [editingTrack, editValue, setTrackName]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') setEditingTrack(null);
  }, [commitEdit]);

  return (
    <div className="tl-track-panel w-[220px] shrink-0 border-r border-white/[0.06] bg-[#0a0a10] flex flex-col">
      <div className="tl-track-header h-[60px] shrink-0 border-b border-white/[0.06] flex items-center px-4">
        <span className="tl-track-header-text text-[11px] font-medium text-gray-500 uppercase tracking-wider">轨道</span>
      </div>
      <div ref={ref} className="flex-1 overflow-hidden">
        {tracks.map((track) => (
          <div
            key={track.index}
            className="tl-track-row h-12 flex items-center px-4 border-b border-white/[0.03]"
            style={{
              background: track.index % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              setContextMenu({
                visible: true,
                x: e.clientX,
                y: e.clientY,
                itemId: null,
                extraData: { mode: 'track', trackIndex: track.index },
              });
            }}
          >
            {track.occupied && track.color ? (
              <span className="tl-track-dot inline-block w-2.5 h-2.5 rounded-full mr-2.5 shrink-0"
                style={{ backgroundColor: track.color }} />
            ) : (
              <span className="tl-track-dot-empty inline-block w-2.5 h-2.5 rounded-full mr-2.5 shrink-0 border border-white/[0.08]" />
            )}
            {editingTrack === track.index ? (
              <input
                ref={inputRef}
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={handleKeyDown}
                className="tl-track-label text-xs font-mono text-gray-300 bg-white/[0.06] border border-white/[0.1] rounded px-1 py-0.5 outline-none w-[120px]"
              />
            ) : (
              <span
                className="tl-track-label text-xs text-gray-500 font-mono cursor-pointer hover:text-gray-300 transition-colors"
                onDoubleClick={() => startEditing(track.index)}
                title="双击编辑轨道名称"
              >
                {trackNames[track.index] || `轨道 ${track.index + 1}`}
              </span>
            )}
          </div>
        ))}
      </div>
      <div className="tl-track-footer shrink-0 border-t border-white/[0.06] p-2">
        <button
          className="tl-track-btn w-full flex items-center justify-center gap-1.5 py-2 text-[11px] font-medium text-gray-500 hover:text-gray-300 bg-white/[0.02] hover:bg-white/[0.05] border border-white/[0.05] rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          onClick={onAddTrack}
          disabled={trackCount >= MAX_TRACK_COUNT}
        >
          <Plus size={12} />
          新建轨道
        </button>
      </div>
    </div>
  );
});

export default TrackPanel;
