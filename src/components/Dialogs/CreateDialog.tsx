import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { X, AlertCircle } from 'lucide-react';
import ColorPicker from '@/components/common/ColorPicker';
import { itemsOverlapOnTrack } from '@/utils/time';
import { PRESET_COLORS } from '@/types';

export default function CreateDialog() {
  const createDialog = useTimelineStore((s) => s.createDialog);
  const setCreateDialog = useTimelineStore((s) => s.setCreateDialog);
  const items = useTimelineStore((s) => s.items);
  const addItem = useTimelineStore((s) => s.addItem);
  const trackNames = useTimelineStore((s) => s.settings.trackNames);
  const visibleTrackCount = useTimelineStore((s) => s.settings.visibleTrackCount);

  const maxTrack = useMemo(
    () => Math.max(-1, ...items.map((i) => i.trackIndex)),
    [items]
  );
  const trackCount = Math.max(visibleTrackCount, maxTrack + 1, 1);

  const now = new Date();
  now.setMinutes(0, 0, 0);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState(now.toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState(now.toTimeString().slice(0, 5));
  const endDefault = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  const [endDate, setEndDate] = useState(endDefault.toISOString().split('T')[0]);
  const [endTime, setEndTime] = useState(endDefault.toTimeString().slice(0, 5));
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>(PRESET_COLORS[3]);
  const [trackIndex, setTrackIndex] = useState(0);
  const [conflict, setConflict] = useState(false);

  useEffect(() => {
    if (createDialog.visible) {
      const n = new Date();
      n.setMinutes(0, 0, 0);
      setStartDate(n.toISOString().split('T')[0]);
      setStartTime(n.toTimeString().slice(0, 5));
      const e = new Date(n.getTime() + 2 * 60 * 60 * 1000);
      setEndDate(e.toISOString().split('T')[0]);
      setEndTime(e.toTimeString().slice(0, 5));
      setName('');
      setDescription('');
      setColor(PRESET_COLORS[3]);
      setTrackIndex(0);
      setConflict(false);
    }
  }, [createDialog.visible]);

  useEffect(() => {
    try {
      const start = new Date(`${startDate}T${startTime}:00`);
      const end = new Date(`${endDate}T${endTime}:00`);
      if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
        setConflict(false);
        return;
      }
      const hasConflict = items.some((item) =>
        itemsOverlapOnTrack(
          {
            startTime: start.toISOString(),
            endTime: end.toISOString(),
            trackIndex,
          },
          item
        )
      );
      setConflict(hasConflict);
    } catch {
      setConflict(false);
    }
  }, [startDate, startTime, endDate, endTime, trackIndex, items]);

  const handleSave = useCallback(() => {
    if (conflict) return;
    const start = new Date(`${startDate}T${startTime}:00`);
    const end = new Date(`${endDate}T${endTime}:00`);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return;
    addItem({
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim() || '新事项',
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      color,
      trackIndex,
      description,
      completed: false,
      hiddenOnTimeline: false,
    });
    setCreateDialog({ visible: false });
  }, [name, startDate, startTime, endDate, endTime, color, trackIndex, description, conflict, addItem, setCreateDialog]);

  if (!createDialog.visible) return null;

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center">
      <div className="tl-dialog-overlay absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setCreateDialog({ visible: false })} />
      <div className="tl-dialog-card relative w-[440px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/90">新建事项</h3>
          <button className="text-gray-500 hover:text-gray-300 transition-colors"
            onClick={() => setCreateDialog({ visible: false })}>
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">事项名称</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)}
              className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors placeholder:text-gray-600"
              placeholder="输入事项名称" />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">选择轨道</label>
            <select value={trackIndex} onChange={(e) => setTrackIndex(Number(e.target.value))}
              className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors appearance-none cursor-pointer"
              style={{ colorScheme: 'dark' }}>
              {Array.from({ length: trackCount }).map((_, i) => (
                <option key={i} value={i}>
                  {trackNames[i] || `轨道 ${i + 1}`}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">开始日期</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">开始时间</label>
              <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">结束日期</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors" />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">结束时间</label>
              <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors" />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">描述</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              className="w-full px-3 py-2 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors resize-none placeholder:text-gray-600"
              placeholder="输入事项描述" />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">颜色</label>
            <ColorPicker value={color} onChange={setColor} />
          </div>

          {conflict && (
            <div className="flex items-center gap-2 px-3 py-2.5 bg-red-500/10 border border-red-500/20 rounded-lg animate-in fade-in zoom-in-95">
              <AlertCircle size={14} className="text-red-400 shrink-0" />
              <span className="text-xs text-red-400">当前轨道时间段已被占用</span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2.5 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02]">
          <button className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg transition-all"
            onClick={() => setCreateDialog({ visible: false })}>
            取消
          </button>
          <button
            className={`px-4 py-2 text-xs font-medium text-white rounded-lg transition-all ${conflict ? 'bg-gray-600 cursor-not-allowed' : 'bg-violet-500 hover:bg-violet-400'}`}
            onClick={handleSave}
            disabled={conflict}>
            创建
          </button>
        </div>
      </div>
    </div>
  );
}
