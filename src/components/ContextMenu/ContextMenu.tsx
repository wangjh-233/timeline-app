import { useEffect, useRef, useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { PRESET_COLORS, MAX_TRACK_COUNT } from '@/types';
import { Pencil, Palette, Trash2, Copy, Bell, ChevronDown, Plus, PaintBucket, Edit3, CheckCircle2, EyeOff, Eye } from 'lucide-react';

export default function ContextMenu() {
  const contextMenu = useTimelineStore((s) => s.contextMenu);
  const setContextMenu = useTimelineStore((s) => s.setContextMenu);
  const setEditDialog = useTimelineStore((s) => s.setEditDialog);
  const setDeleteConfirm = useTimelineStore((s) => s.setDeleteConfirm);
  const updateItem = useTimelineStore((s) => s.updateItem);
  const duplicateItem = useTimelineStore((s) => s.duplicateItem);
  const addItem = useTimelineStore((s) => s.addItem);
  const items = useTimelineStore((s) => s.items);
  const setColorPickerDialog = useTimelineStore((s) => s.setColorPickerDialog);
  const setAllItemsColor = useTimelineStore((s) => s.setAllItemsColor);
  const setTrackRenameDialog = useTimelineStore((s) => s.setTrackRenameDialog);
  const removeTrack = useTimelineStore((s) => s.removeTrack);
  const trackNames = useTimelineStore((s) => s.settings.trackNames);
  const menuRef = useRef<HTMLDivElement>(null);

  const targetItem = items.find((i) => i.id === contextMenu.itemId);
  const isTrack = contextMenu.extraData?.mode === 'track';
  const isBlank = !contextMenu.itemId && !isTrack;
  const trackIndex = contextMenu.extraData?.trackIndex ?? 0;
  const trackHasItems = items.some((i) => i.trackIndex === trackIndex);

  useEffect(() => {
    if (!contextMenu.visible) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [contextMenu.visible, setContextMenu]);

  useEffect(() => {
    if (!contextMenu.visible) return;
    const handler = () => setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
    window.addEventListener('scroll', handler, true);
    return () => window.removeEventListener('scroll', handler, true);
  }, [contextMenu.visible, setContextMenu]);

  const close = useCallback(() => {
    setContextMenu({ visible: false, x: 0, y: 0, itemId: null });
  }, [setContextMenu]);

  const handleEdit = useCallback(() => {
    if (contextMenu.itemId) setEditDialog({ visible: true, itemId: contextMenu.itemId });
    close();
  }, [contextMenu.itemId, setEditDialog, close]);

  const handleDelete = useCallback(() => {
    if (contextMenu.itemId) setDeleteConfirm({ visible: true, itemId: contextMenu.itemId });
    close();
  }, [contextMenu.itemId, setDeleteConfirm, close]);

  const handleDuplicate = useCallback(() => {
    if (contextMenu.itemId) duplicateItem(contextMenu.itemId);
    close();
  }, [contextMenu.itemId, duplicateItem, close]);

  const handleColorChange = useCallback(
    (color: string) => {
      if (contextMenu.itemId) updateItem(contextMenu.itemId, { color });
      close();
    },
    [contextMenu.itemId, updateItem, close]
  );

  const handleAddItem = useCallback(() => {
    const extra = contextMenu.extraData;
    if (!extra || !extra.startTime || !extra.endTime) return;
    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: '新事项',
      startTime: extra.startTime,
      endTime: extra.endTime,
      color: '#9775FA',
      trackIndex: extra.trackIndex,
      description: '',
      completed: false,
      hiddenOnTimeline: false,
    };
    addItem(newItem);
    close();
  }, [contextMenu.extraData, addItem, close]);

  const handleRenameTrack = useCallback(() => {
    const name = trackNames[trackIndex] || `轨道 ${trackIndex + 1}`;
    close();
    setTimeout(() => setTrackRenameDialog({ visible: true, trackIndex, trackName: name }), 50);
  }, [trackIndex, trackNames, setTrackRenameDialog, close]);

  const handleDeleteTrack = useCallback(() => {
    if (trackHasItems) return;
    removeTrack(trackIndex);
    close();
  }, [trackIndex, trackHasItems, removeTrack, close]);

  const handleSetAllColor = useCallback(() => {
    if (!contextMenu.itemId || !targetItem) return;
    setAllItemsColor(targetItem.color);
    close();
  }, [contextMenu.itemId, targetItem, setAllItemsColor, close]);

  const handleToggleCompleted = useCallback(() => {
    if (!contextMenu.itemId || !targetItem) return;
    updateItem(contextMenu.itemId, { completed: !targetItem.completed });
    close();
  }, [contextMenu.itemId, targetItem, updateItem, close]);

  const handleToggleHidden = useCallback(() => {
    if (!contextMenu.itemId || !targetItem) return;
    updateItem(contextMenu.itemId, { hiddenOnTimeline: !targetItem.hiddenOnTimeline });
    close();
  }, [contextMenu.itemId, targetItem, updateItem, close]);

  if (!contextMenu.visible) return null;

  const menuH = isBlank ? 48 : 440;

  const menuStyle: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(contextMenu.x, window.innerWidth - 220),
    top: contextMenu.y + menuH > window.innerHeight ? Math.max(8, contextMenu.y - menuH) : contextMenu.y,
    zIndex: 1000,
  };

  if (isBlank) {
    return (
      <div ref={menuRef} className="tl-ctx-menu w-[160px] bg-[#1c1c2e] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/50 backdrop-blur-xl overflow-hidden py-1.5 animate-in fade-in zoom-in-95" style={menuStyle}>
        <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleAddItem}>
          <Plus size={14} className="text-gray-400" />
          添加事项
        </button>
      </div>
    );
  }

  if (isTrack) {
    const trackLabel = trackNames[trackIndex] || `轨道 ${trackIndex + 1}`;
    return (
      <div ref={menuRef} className="tl-ctx-menu w-[208px] bg-[#1c1c2e] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/50 backdrop-blur-xl overflow-hidden py-1.5 animate-in fade-in zoom-in-95" style={menuStyle}>
        <div className="tl-ctx-colors px-3.5 py-1.5 border-b border-white/[0.05]">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-medium text-gray-300">{trackLabel}</span>
            {trackHasItems && (
              <span className="text-[10px] text-gray-500">({items.filter((i) => i.trackIndex === trackIndex).length} 个)</span>
            )}
          </div>
          <div className="flex items-center gap-2 mb-1.5">
            <Palette size={10} className="text-gray-500" />
            <span className="text-[10px] text-gray-500 uppercase tracking-wider">事项默认颜色</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {PRESET_COLORS.map((color) => (
              <button key={color} className="tl-ctx-btn-color w-7 h-7 rounded-md border border-white/[0.1] hover:scale-110 hover:border-white/[0.3] transition-all"
                style={{ background: color }}
                onClick={() => {
                  items.filter((i) => i.trackIndex === trackIndex).forEach((item) => updateItem(item.id, { color }));
                  close();
                }}
                title={`设为 ${color}`}
              />
            ))}
            <button className="tl-ctx-btn-color w-7 h-7 rounded-md border border-white/[0.1] hover:scale-110 hover:border-white/[0.3] transition-all flex items-center justify-center"
              style={{ background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)', opacity: 0.8 }}
              onClick={() => {
                const firstItem = items.find((i) => i.trackIndex === trackIndex);
                if (firstItem) {
                  close();
                  setTimeout(() => setColorPickerDialog({ visible: true, itemId: firstItem.id }), 50);
                }
              }} title="自定义颜色">
              <ChevronDown size={10} className="text-white drop-shadow-sm" />
            </button>
          </div>
        </div>
        <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleRenameTrack}>
          <Edit3 size={14} className="text-gray-400" />
          重命名轨道
        </button>
        <div className="tl-ctx-divider my-1 border-t border-white/[0.05]" />
        <button
          className={`tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs transition-colors ${trackHasItems ? 'text-gray-600 cursor-not-allowed' : 'text-red-400 hover:bg-red-500/[0.08]'}`}
          onClick={handleDeleteTrack}
          disabled={trackHasItems}
          title={trackHasItems ? '轨道中有事项，无法删除' : '删除空轨道'}
        >
          <Trash2 size={14} className={trackHasItems ? 'text-gray-600' : 'text-red-400'} />
          删除轨道
        </button>
      </div>
    );
  }

  return (
    <div ref={menuRef} className="tl-ctx-menu w-[208px] bg-[#1c1c2e] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/50 backdrop-blur-xl overflow-hidden py-1.5 animate-in fade-in zoom-in-95" style={menuStyle}>
      <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleEdit}>
        <Pencil size={14} className="text-gray-400" />
        编辑事项
      </button>

      <div className="tl-ctx-divider my-1 border-t border-white/[0.05]" />
      <div className="tl-ctx-colors px-3.5 py-1">
        <div className="flex items-center gap-2 mb-1.5">
          <Palette size={12} className="text-gray-500" />
          <span className="text-[10px] text-gray-500 uppercase tracking-wider">更改颜色</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {PRESET_COLORS.map((color) => (
            <button key={color} className="w-7 h-7 rounded-md border border-white/[0.1] hover:scale-110 hover:border-white/[0.3] transition-all"
              style={{ background: color }} onClick={() => handleColorChange(color)} title={color} />
          ))}
          <button className="w-7 h-7 rounded-md border border-white/[0.1] hover:scale-110 hover:border-white/[0.3] transition-all flex items-center justify-center"
            style={{ background: 'conic-gradient(red, yellow, lime, cyan, blue, magenta, red)', opacity: 0.8 }}
            onClick={() => {
              if (contextMenu.itemId) {
                close();
                setTimeout(() => setColorPickerDialog({ visible: true, itemId: contextMenu.itemId }), 50);
              }
            }} title="自定义颜色">
            <ChevronDown size={10} className="text-white drop-shadow-sm" />
          </button>
        </div>
      </div>

      <div className="tl-ctx-divider my-1 border-t border-white/[0.05]" />

      <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleDuplicate}>
        <Copy size={14} className="text-gray-400" />
        复制事项
      </button>

      <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors"
        onClick={() => {
          if (targetItem) {
            const reminderTime = new Date(new Date(targetItem.endTime).getTime() - 30 * 60 * 1000).toISOString();
            updateItem(targetItem.id, { reminderTime });
          }
          close();
        }}>
        <Bell size={14} className="text-gray-400" />
        设置提醒
      </button>

      <div className="tl-ctx-divider my-1 border-t border-white/[0.05]" />

      <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleToggleCompleted}>
        <CheckCircle2 size={14} className={targetItem?.completed ? 'text-green-400' : 'text-gray-400'} />
        {targetItem?.completed ? '标记未完成' : '标记完成'}
      </button>

      <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleToggleHidden}>
        {targetItem?.hiddenOnTimeline ? (
          <Eye size={14} className="text-gray-400" />
        ) : (
          <EyeOff size={14} className="text-gray-400" />
        )}
        {targetItem?.hiddenOnTimeline ? '在时间线显示' : '取消展示'}
      </button>

      <div className="tl-ctx-divider my-1 border-t border-white/[0.05]" />

      <button className="tl-ctx-item w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-gray-300 hover:bg-white/[0.06] transition-colors" onClick={handleSetAllColor}>
        <PaintBucket size={14} className="text-gray-400" />
        全部统一颜色
      </button>

      <div className="tl-ctx-divider my-1 border-t border-white/[0.05]" />

      <button className="tl-ctx-item tl-ctx-delete w-full flex items-center gap-2.5 px-3.5 py-2 text-xs text-red-400 hover:bg-red-500/[0.08] transition-colors" onClick={handleDelete}>
        <Trash2 size={14} className="text-red-400" />
        删除事项
      </button>
    </div>
  );
}
