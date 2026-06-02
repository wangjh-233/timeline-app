import { useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { X, AlertTriangle } from 'lucide-react';

export default function DeleteConfirm() {
  const deleteConfirm = useTimelineStore((s) => s.deleteConfirm);
  const setDeleteConfirm = useTimelineStore((s) => s.setDeleteConfirm);
  const removeItem = useTimelineStore((s) => s.removeItem);
  const items = useTimelineStore((s) => s.items);

  const item = items.find((i) => i.id === deleteConfirm.itemId);

  const handleConfirm = useCallback(() => {
    if (deleteConfirm.itemId) {
      removeItem(deleteConfirm.itemId);
    }
    setDeleteConfirm({ visible: false, itemId: null });
  }, [deleteConfirm.itemId, removeItem, setDeleteConfirm]);

  if (!deleteConfirm.visible || !item) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center">
      <div className="tl-dialog-overlay absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => setDeleteConfirm({ visible: false, itemId: null })}
      />
      <div className="tl-dialog-card relative w-[380px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-500/[0.12] flex items-center justify-center">
              <AlertTriangle size={16} className="text-red-400" />
            </div>
            <h3 className="text-sm font-semibold text-white/90">确认删除</h3>
          </div>
          <button
            className="text-gray-500 hover:text-gray-300 transition-colors"
            onClick={() => setDeleteConfirm({ visible: false, itemId: null })}
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5">
          <p className="text-sm text-gray-400">
            确定要删除事项 <span className="text-white/80 font-medium">"{item.name}"</span> 吗？此操作不可撤销。
          </p>
        </div>

        <div className="flex justify-end gap-2.5 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02]">
          <button
            className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg transition-all"
            onClick={() => setDeleteConfirm({ visible: false, itemId: null })}
          >
            取消
          </button>
          <button
            className="px-4 py-2 text-xs font-medium text-white bg-red-500 hover:bg-red-400 rounded-lg transition-all"
            onClick={handleConfirm}
          >
            删除
          </button>
        </div>
      </div>
    </div>
  );
}
