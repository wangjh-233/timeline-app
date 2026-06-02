import { useState, useEffect, useCallback, useRef } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { X, Check } from 'lucide-react';

export default function TrackRenameDialog() {
  const dialog = useTimelineStore((s) => s.trackRenameDialog);
  const setDialog = useTimelineStore((s) => s.setTrackRenameDialog);
  const setTrackName = useTimelineStore((s) => s.setTrackName);
  const theme = useTimelineStore((s) => s.settings.theme);

  const [value, setValue] = useState('');
  const [glow, setGlow] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dialog.visible) {
      setValue(dialog.trackName);
      setGlow(false);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [dialog.visible, dialog.trackName]);

  const handleContainerClick = useCallback((e: React.MouseEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).className?.includes?.('backdrop')) {
      setGlow(true);
      setTimeout(() => setGlow(false), 2000);
    }
  }, []);

  const handleSave = useCallback(() => {
    const trimmed = value.trim();
    if (trimmed) {
      setTrackName(dialog.trackIndex, trimmed);
    }
    setDialog({ visible: false, trackIndex: 0, trackName: '' });
  }, [value, dialog.trackIndex, setTrackName, setDialog]);

  const handleCancel = useCallback(() => {
    setDialog({ visible: false, trackIndex: 0, trackName: '' });
  }, [setDialog]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') handleCancel();
  }, [handleSave, handleCancel]);

  if (!dialog.visible) return null;

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-[350] flex items-center justify-center" onClick={handleContainerClick}>
      <div className="tl-dialog-overlay absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleCancel} />
      <div
        ref={containerRef}
        className="tl-dialog-card relative w-[360px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95"
        onClick={handleContainerClick}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/90">重命名轨道</h3>
          <button className="text-gray-500 hover:text-gray-300 transition-colors" onClick={handleCancel}>
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          <input
            ref={inputRef}
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full h-10 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-green-400/60 transition-colors placeholder:text-gray-600"
            placeholder="输入轨道名称"
          />
        </div>

        <div className="flex justify-end gap-2.5 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02]">
          <button
            className="tl-dialog-cancel px-4 py-2 text-xs font-medium rounded-lg transition-all"
            style={isDark ? {
              color: '#d4d4d8',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
            } : {
              color: '#334155',
              background: 'transparent',
              border: '1px solid rgba(0,0,0,0.12)',
            }}
            onClick={handleCancel}
          >
            取消
          </button>
          <button
            className={`px-4 py-2 text-xs font-medium text-white rounded-lg transition-all ${glow ? 'tl-save-glow' : ''}`}
            style={{
              background: '#22c55e',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#16a34a'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#22c55e'; }}
            onClick={handleSave}
          >
            <Check size={14} className="inline mr-1" />
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
