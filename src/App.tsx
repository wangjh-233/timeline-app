import { useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { sampleItems, sampleSettings } from '@/data/sampleData';
import TimelineView from '@/components/Timeline/TimelineView';
import ListView from '@/components/ListView';
import Toolbar from '@/components/Toolbar/Toolbar';
import ContextMenu from '@/components/ContextMenu/ContextMenu';
import Notification from '@/components/Notification/Notification';
import EditDialog from '@/components/Dialogs/EditDialog';
import ImportDialog from '@/components/Dialogs/ImportDialog';
import DeleteConfirm from '@/components/Dialogs/DeleteConfirm';
import ColorPickerDialog from '@/components/Dialogs/ColorPickerDialog';
import TrackRenameDialog from '@/components/Dialogs/TrackRenameDialog';
import CreateDialog from '@/components/Dialogs/CreateDialog';
import { useReminderTimer } from '@/hooks/useReminder';
import { Clock, PlusCircle } from 'lucide-react';

export default function App() {
  const items = useTimelineStore((s) => s.items);
  const viewMode = useTimelineStore((s) => s.settings.viewMode);
  const sampleLoaded = useTimelineStore((s) => s.sampleLoaded);
  const setSampleLoaded = useTimelineStore((s) => s.setSampleLoaded);
  const setItems = useTimelineStore((s) => s.setItems);
  const setSettings = useTimelineStore((s) => s.setSettings);
  const theme = useTimelineStore((s) => s.settings.theme);

  useReminderTimer();

  const handleLoadSample = useCallback(() => {
    setItems(sampleItems);
    setSettings(sampleSettings);
    setSampleLoaded(true);
  }, [setItems, setSettings, setSampleLoaded]);

  return (
    <div className="h-full flex flex-col bg-[#0a0a10] text-white/90 tl-root" data-theme={theme}>
      <Toolbar />
      {items.length === 0 ? (
        <div className="tl-empty-state flex-1 flex items-center justify-center">
          <div className="tl-empty-content text-center space-y-5">
            <div className="tl-empty-icon w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mx-auto">
              <Clock size={28} className="tl-empty-icon-icon text-violet-400" />
            </div>
            <div>
              <h2 className="tl-empty-title text-lg font-semibold text-white/80 mb-1">开始创建时间线</h2>
              <p className="tl-empty-desc text-sm text-gray-500 max-w-md">
                拖拽区域右键添加事项，或加载示例数据快速体验
              </p>
            </div>
            <button
              className="tl-empty-btn inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-violet-500 hover:bg-violet-400 rounded-xl transition-all shadow-lg shadow-violet-500/20"
              onClick={handleLoadSample}
            >
              <PlusCircle size={16} />
              加载示例数据
            </button>
          </div>
        </div>
      ) : viewMode === 'timeline' ? (
        <TimelineView />
      ) : (
        <ListView />
      )}
      <ContextMenu />
      <EditDialog />
      <ImportDialog />
      <DeleteConfirm />
      <ColorPickerDialog />
      <TrackRenameDialog />
      <CreateDialog />
      <Notification />
    </div>
  );
}
