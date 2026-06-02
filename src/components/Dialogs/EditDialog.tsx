import { useState, useEffect, useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { X } from 'lucide-react';
import ColorPicker from '@/components/common/ColorPicker';

export default function EditDialog() {
  const editDialog = useTimelineStore((s) => s.editDialog);
  const setEditDialog = useTimelineStore((s) => s.setEditDialog);
  const items = useTimelineStore((s) => s.items);
  const updateItem = useTimelineStore((s) => s.updateItem);

  const item = items.find((i) => i.id === editDialog.itemId);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState<string>('#9775FA');

  useEffect(() => {
    if (item) {
      setName(item.name);
      const start = new Date(item.startTime);
      const end = new Date(item.endTime);
      setStartDate(start.toISOString().split('T')[0]);
      setStartTime(start.toTimeString().slice(0, 5));
      setEndDate(end.toISOString().split('T')[0]);
      setEndTime(end.toTimeString().slice(0, 5));
      setDescription(item.description);
      setColor(item.color);
    }
  }, [item]);

  const handleSave = useCallback(() => {
    if (!item) return;
    const newStart = new Date(`${startDate}T${startTime}:00`).toISOString();
    const newEnd = new Date(`${endDate}T${endTime}:00`).toISOString();
    updateItem(item.id, {
      name,
      startTime: newStart,
      endTime: newEnd,
      description,
      color,
    });
    setEditDialog({ visible: false, itemId: null });
  }, [item, name, startDate, startTime, endDate, endTime, description, color, updateItem, setEditDialog]);

  if (!editDialog.visible || !item) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="tl-dialog-overlay absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setEditDialog({ visible: false, itemId: null })}
      />
      <div className="tl-dialog-card relative w-[440px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <h3 className="text-sm font-semibold text-white/90">编辑事项</h3>
          <button
            className="text-gray-500 hover:text-gray-300 transition-colors"
            onClick={() => setEditDialog({ visible: false, itemId: null })}
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
              事项名称
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors placeholder:text-gray-600"
              placeholder="输入事项名称"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                开始日期
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                开始时间
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                结束日期
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
                结束时间
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-9 px-3 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
              描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm text-white/90 bg-white/[0.04] border border-white/[0.08] rounded-lg outline-none focus:border-violet-400/50 transition-colors resize-none placeholder:text-gray-600"
              placeholder="输入事项描述"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-gray-500 mb-1.5 uppercase tracking-wider">
              颜色
            </label>
            <ColorPicker value={color} onChange={setColor} itemId={item.id} />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02]">
          <button
            className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg transition-all"
            onClick={() => setEditDialog({ visible: false, itemId: null })}
          >
            取消
          </button>
          <button
            className="px-4 py-2 text-xs font-medium text-white bg-violet-500 hover:bg-violet-400 rounded-lg transition-all"
            onClick={handleSave}
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}
