import { useState, useMemo } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { TimelineItemData } from '@/types';
import { formatTime, formatDuration } from '@/utils/time';
import { CheckCircle2, Circle, Eye, EyeOff, Clock, Pencil, Trash2, X } from 'lucide-react';

const PAGE_SIZE = 20;

function formatTimeFull(dateStr: string): string {
  const d = new Date(dateStr);
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${y}:${mo}:${da} ${h}:${mi}:${s}`;
}

function formatRemaining(endStr: string): string {
  const diffMs = new Date(endStr).getTime() - Date.now();
  const totalHours = Math.max(0, Math.floor(diffMs / 3600000));
  const minutes = Math.max(0, Math.floor((diffMs % 3600000) / 60000));
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days < 1) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }
  return `剩余${days}天${hours}小时`;
}

export default function ListView() {
  const items = useTimelineStore((s) => s.items);
  const viewMode = useTimelineStore((s) => s.settings.viewMode);
  const setSettings = useTimelineStore((s) => s.setSettings);
  const updateItem = useTimelineStore((s) => s.updateItem);
  const removeItem = useTimelineStore((s) => s.removeItem);
  const setEditDialog = useTimelineStore((s) => s.setEditDialog);
  const trackNames = useTimelineStore((s) => s.settings.trackNames);
  const theme = useTimelineStore((s) => s.settings.theme);

  const [page, setPage] = useState(0);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const trackColors = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of items) {
      if (!map.has(item.trackIndex)) map.set(item.trackIndex, item.color);
    }
    return map;
  }, [items]);

  const filtered = useMemo(() => {
    let list = [...items];
    if (viewMode === 'completed') list = list.filter((i) => i.completed);
    if (viewMode === 'uncompleted') list = list.filter((i) => !i.completed);
    list.sort((a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime());
    return list;
  }, [items, viewMode]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const tabs: { key: typeof viewMode; label: string }[] = [
    { key: 'timeline', label: '时间线' },
    { key: 'all', label: 'ALL' },
    { key: 'uncompleted', label: '未完成' },
    { key: 'completed', label: '完成' },
  ];

  const isDark = theme === 'dark';

  return (
    <div className="flex-1 flex flex-col overflow-hidden tl-list-view" style={{ background: isDark ? '#0a0a10' : '#f8f9fb' }}>
      <div className="shrink-0 flex items-center border-b px-5 gap-1" style={{ borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', background: isDark ? '#0a0a10' : '#f0f2f5' }}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`px-4 py-3 text-xs font-medium transition-all border-b-2 -mb-[1px] ${viewMode === tab.key ? 'border-violet-400 text-violet-400' : 'border-transparent hover:text-gray-300'}`}
            style={{ color: viewMode === tab.key ? undefined : isDark ? '#94a3b8' : '#475569' }}
            onClick={() => { setSettings({ viewMode: tab.key }); setPage(0); }}
          >
            {tab.label}
          </button>
        ))}
        <div className="ml-auto text-[11px]" style={{ color: isDark ? '#64748b' : '#64748b' }}>
          {filtered.length} 条记录
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {paged.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <span style={{ color: isDark ? '#64748b' : '#94a3b8' }} className="text-sm">暂无记录</span>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'}` }}>
                <th className="text-left px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>事项名称</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>开始时间</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>结束时间</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>轨道</th>
                {viewMode === 'uncompleted' && <th className="text-left px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>剩余时间</th>}
                {(viewMode === 'all' || viewMode === 'completed') && <th className="text-center px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>状态</th>}
                {viewMode === 'completed' && <th className="text-center px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>时间线</th>}
                <th className="text-center px-4 py-2.5 text-[11px] font-medium uppercase tracking-wider" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>操作</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors"
                  style={{
                    borderBottom: `1px solid ${isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)'}`,
                    cursor: 'pointer',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = ''; }}
                  onClick={() => {
                    const el = document.querySelector(`[data-item-id="${item.id}"]`);
                    if (el) {
                      setSettings({ viewMode: 'timeline' });
                      setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
                    }
                  }}
                >
                  <td className="px-4 py-2.5">
                    <span className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: item.color }} />
                      <span style={{ color: isDark ? '#e2e8f0' : '#334155' }}>{item.name}</span>
                    </span>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-xs" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>{formatTimeFull(item.startTime)}</td>
                  <td className="px-4 py-2.5 font-mono text-xs" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>{formatTimeFull(item.endTime)}</td>
                  <td className="px-4 py-2.5 text-xs" style={{ color: isDark ? '#94a3b8' : '#475569' }}>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: trackColors.get(item.trackIndex) || '#666' }} />
                      {trackNames[item.trackIndex] || `轨道 ${item.trackIndex + 1}`}
                    </span>
                  </td>
                  {viewMode === 'uncompleted' && (
                    <td className="px-4 py-2.5 font-mono text-xs" style={{ color: new Date(item.endTime).getTime() < Date.now() ? '#ef4444' : isDark ? '#94a3b8' : '#475569' }}>
                      {formatRemaining(item.endTime)}
                    </td>
                  )}
                  {(viewMode === 'all' || viewMode === 'completed') && (
                    <td className="px-4 py-2.5 text-center">
                      {item.completed ? (
                        <CheckCircle2 size={16} className="inline text-green-400" />
                      ) : (
                        <Circle size={16} className="inline text-red-400" />
                      )}
                    </td>
                  )}
                  {viewMode === 'completed' && (
                    <td className="px-4 py-2.5 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          updateItem(item.id, { hiddenOnTimeline: !item.hiddenOnTimeline });
                        }}
                        className="p-1 rounded transition-colors"
                        style={{ color: item.hiddenOnTimeline ? '#94a3b8' : '#22c55e' }}
                        title={item.hiddenOnTimeline ? '在时间线显示' : '在时间线隐藏'}
                      >
                        {item.hiddenOnTimeline ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </td>
                  )}
                  <td className="px-4 py-2.5 text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-1">
                      <button
                        className="p-1 rounded transition-colors hover:bg-white/[0.08]"
                        style={{ color: isDark ? '#94a3b8' : '#64748b' }}
                        onClick={() => setEditDialog({ visible: true, itemId: item.id })}
                        title="编辑事项"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="p-1 rounded transition-colors hover:bg-red-500/10"
                        style={{ color: isDark ? '#94a3b8' : '#64748b' }}
                        onClick={() => setDeleteConfirmId(item.id)}
                        title="删除事项"
                      >
                        <Trash2 size={14} className="hover:text-red-400" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {totalPages > 1 && (
        <div className="shrink-0 flex items-center justify-center gap-2 py-3 border-t" style={{
          borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
          background: isDark ? '#0a0a10' : '#f0f2f5',
        }}>
          <button
            className="px-3 py-1 text-xs rounded-lg transition-all disabled:opacity-30"
            style={{
              color: isDark ? '#94a3b8' : '#475569',
              background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
            }}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            上一页
          </button>
          <span className="text-xs" style={{ color: isDark ? '#94a3b8' : '#475569' }}>
            {page + 1} / {totalPages}
          </span>
          <button
            className="px-3 py-1 text-xs rounded-lg transition-all disabled:opacity-30"
            style={{
              color: isDark ? '#94a3b8' : '#475569',
              background: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
            }}
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
          >
            下一页
          </button>
        </div>
      )}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDeleteConfirmId(null)} />
          <div className="relative w-[320px] bg-[#1c1c2e] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-5 py-4 border-b border-white/[0.06]">
              <h3 className="text-sm font-semibold text-white/90">确认删除</h3>
            </div>
            <div className="px-5 py-4">
              <p className="text-sm text-gray-400">确定要删除该事项吗？此操作不可撤销。</p>
            </div>
            <div className="flex justify-end gap-2.5 px-5 py-4 border-t border-white/[0.06] bg-white/[0.02]">
              <button
                className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] rounded-lg transition-all"
                onClick={() => setDeleteConfirmId(null)}
              >
                取消
              </button>
              <button
                className="px-4 py-2 text-xs font-medium text-white bg-red-500 hover:bg-red-400 rounded-lg transition-all"
                onClick={() => { removeItem(deleteConfirmId); setDeleteConfirmId(null); }}
              >
                删除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
