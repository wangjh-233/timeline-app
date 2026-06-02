import { useCallback } from 'react';
import { useTimelineStore } from '@/store/timelineStore';
import { useReminder } from '@/hooks/useReminder';
import { X, Eye, Clock } from 'lucide-react';

export default function Notification() {
  const notifications = useTimelineStore((s) => s.notifications);
  const dismissNotification = useTimelineStore((s) => s.dismissNotification);
  const { snoozeItem, SNOOZE_DURATION, CLOSE_DURATION, VIEW_DURATION } = useReminder();

  const handleView = useCallback(
    (notification: { itemId: string; id: string }) => {
      dismissNotification(notification.id);
      snoozeItem(notification.itemId, VIEW_DURATION);
      const el = document.querySelector(`[data-item-id="${notification.itemId}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('tl-view-flash');
        setTimeout(() => {
          el.classList.remove('tl-view-flash');
        }, 2000);
      }
    },
    [dismissNotification, snoozeItem, VIEW_DURATION]
  );

  const handleSnooze = useCallback(
    (notification: { itemId: string; id: string }) => {
      dismissNotification(notification.id);
      snoozeItem(notification.itemId, SNOOZE_DURATION);
    },
    [dismissNotification, snoozeItem, SNOOZE_DURATION]
  );

  const handleClose = useCallback(
    (notification: { itemId: string; id: string }) => {
      dismissNotification(notification.id);
      snoozeItem(notification.itemId, CLOSE_DURATION);
    },
    [dismissNotification, snoozeItem, CLOSE_DURATION]
  );

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
      {notifications.map((notification) => {
        const remainingMin = Math.round(notification.remainingMs / 60000);
        return (
          <div
            key={notification.id}
            className="tl-notif-card w-[320px] bg-[#1c1c2e] border border-white/[0.08] rounded-xl shadow-2xl shadow-black/50 overflow-hidden animate-in slide-in-from-right-full"
          >
            <div className="h-1 bg-gradient-to-r from-violet-500 to-indigo-500" />
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-violet-400" />
                  <span className="text-xs font-medium text-gray-400">事项提醒</span>
                </div>
                <button
                  className="text-gray-500 hover:text-gray-300 transition-colors"
                  onClick={() => handleClose(notification)}
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-sm text-white/90 font-medium mb-1">{notification.itemName}</p>
              <p className="text-xs text-gray-500 mb-3">
                {remainingMin <= 0
                  ? '已到期'
                  : `剩余 ${remainingMin} 分钟`}
              </p>
              <div className="flex gap-2">
                <button
                  className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-white bg-white/[0.08] hover:bg-white/[0.12] rounded-lg transition-colors"
                  onClick={() => handleView(notification)}
                >
                  <Eye size={12} />
                  查看
                </button>
                <button
                  className="flex-1 py-1.5 text-xs font-medium text-gray-400 bg-white/[0.04] hover:bg-white/[0.06] rounded-lg transition-colors"
                  onClick={() => handleSnooze(notification)}
                >
                  稍后提醒
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
