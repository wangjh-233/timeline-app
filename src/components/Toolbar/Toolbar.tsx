import { useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { MIN_SCALE_WIDTH, MAX_SCALE_WIDTH } from '@/types';
import { downloadJSON, generateExportData } from '@/utils/export';
import { Download, Upload, Plus, Clock, Sun, Moon, List, Columns } from 'lucide-react';

const SCALE_OPTIONS = [
  { value: '1h', label: '1小时' },
  { value: '4h', label: '4小时' },
  { value: '1d', label: '1天' },
] as const;

const VIEW_OPTIONS = [
  { value: 'timeline' as const, label: '时间线', icon: Columns },
  { value: 'all' as const, label: 'ALL', icon: List },
  { value: 'uncompleted' as const, label: '未完成', icon: List },
  { value: 'completed' as const, label: '完成', icon: List },
];

export default function Toolbar() {
  const settings = useTimelineStore((s) => s.settings);
  const setSettings = useTimelineStore((s) => s.setSettings);
  const items = useTimelineStore((s) => s.items);
  const setImportDialog = useTimelineStore((s) => s.setImportDialog);
  const setCreateDialog = useTimelineStore((s) => s.setCreateDialog);

  const handleExport = useCallback(() => {
    const data = generateExportData(items, settings);
    downloadJSON(data);
  }, [items, settings]);

  const handleAddItem = useCallback(() => {
    setCreateDialog({ visible: true });
  }, [setCreateDialog]);

  const isDark = settings.theme === 'dark';

  return (
    <div className="h-14 shrink-0 border-b border-white/[0.06] flex items-center px-5 gap-3 bg-[#0a0a10]/80 backdrop-blur-xl tl-toolbar">
      <div className="flex items-center gap-1 mr-2">
        <Clock size={18} className="text-violet-400 tl-logo-icon" />
        <span className="text-sm font-semibold text-white/80 tracking-tight tl-logo-text">TimeLine</span>
      </div>

      <div className="flex items-center rounded-lg p-0.5 border tl-view-group"
        style={{
          background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
          borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)',
        }}>
        {VIEW_OPTIONS.map((opt) => {
          const active = settings.viewMode === opt.value;
          return (
            <button
              key={opt.value}
              className="px-2.5 py-1 text-[11px] font-medium rounded-md transition-all flex items-center gap-1"
              style={{
                background: active
                  ? isDark ? 'rgba(139,92,246,0.2)' : 'rgba(102,204,255,0.2)'
                  : 'transparent',
                color: active
                  ? isDark ? '#c4b5fd' : '#3399cc'
                  : isDark ? '#6b7280' : '#64748b',
                boxShadow: active ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
              onMouseEnter={(e) => {
                if (!active) e.currentTarget.style.color = isDark ? '#d1d5db' : '#334155';
              }}
              onMouseLeave={(e) => {
                if (!active) e.currentTarget.style.color = isDark ? '#6b7280' : '#64748b';
              }}
              onClick={() => setSettings({ viewMode: opt.value })}
            >
              <opt.icon size={12} />
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="w-px h-5 bg-white/[0.06] mx-1 tl-divider" />

      <button
        className="flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-all tl-theme-btn"
        style={{
          background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(102,204,255,0.12)',
          color: isDark ? '#9ca3af' : '#3399cc',
          border: isDark ? '1px solid rgba(255,255,255,0.05)' : '1px solid rgba(102,204,255,0.2)',
        }}
        onClick={() => setSettings({ theme: isDark ? 'light' : 'dark' })}
        title={isDark ? '切换到亮色主题' : '切换到暗色主题'}
      >
        {isDark ? <Sun size={12} /> : <Moon size={12} />}
        {isDark ? '亮色' : '暗色'}
      </button>

      <div className="w-px h-5 bg-white/[0.06] mx-1 tl-divider" />

      {settings.viewMode === 'timeline' && (
        <>
          <div className="flex items-center bg-white/[0.04] rounded-lg p-0.5 border border-white/[0.05] tl-scale-group">
            {SCALE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={`tl-scale-btn px-3 py-1.5 text-[11px] font-medium rounded-md transition-all ${
                  settings.scaleMode === opt.value
                    ? 'tl-scale-btn-active bg-violet-500/20 text-violet-300 shadow-sm'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
                onClick={() => setSettings({ scaleMode: opt.value })}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-white/[0.06] mx-1 tl-divider" />

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider w-8">宽度</span>
            <input
              type="range"
              min={MIN_SCALE_WIDTH}
              max={MAX_SCALE_WIDTH}
              step={10}
              value={settings.scaleWidth}
              onChange={(e) => setSettings({ scaleWidth: Number(e.target.value) })}
              className="w-24 h-1.5 bg-white/[0.06] rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
                [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-violet-400
                [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer
                hover:[&::-webkit-slider-thumb]:bg-violet-300 tl-slider"
            />
            <span className="text-[11px] font-mono text-gray-500 w-9">{settings.scaleWidth}px</span>
          </div>
        </>
      )}

      <div className="flex-1" />

      <button
        className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-lg transition-all tl-btn"
        onClick={handleAddItem}
      >
        <Plus size={13} />
        添加
      </button>

      <button
        className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-lg transition-all tl-btn"
        onClick={() => setImportDialog(true)}
      >
        <Upload size={13} />
        导入
      </button>

      <button
        className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.06] rounded-lg transition-all tl-btn"
        onClick={handleExport}
      >
        <Download size={13} />
        导出
      </button>
    </div>
  );
}
