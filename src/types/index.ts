export interface TimelineItemData {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  color: string;
  trackIndex: number;
  description: string;
  reminderTime?: string;
  completed: boolean;
  hiddenOnTimeline: boolean;
}

export interface TimelineSettings {
  scaleMode: '1h' | '4h' | '1d';
  scaleWidth: number;
  visibleTrackCount: number;
  theme: 'dark' | 'light';
  trackNames: Record<number, string>;
  viewMode: 'timeline' | 'all' | 'completed' | 'uncompleted';
}

export interface NotificationData {
  id: string;
  itemId: string;
  itemName: string;
  remainingMs: number;
  createdAt: number;
}

export interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  itemId: string | null;
  extraData?: {
    mode?: 'blank' | 'track';
    trackIndex: number;
    startTime?: string;
    endTime?: string;
  };
}

export interface EditDialogState {
  visible: boolean;
  itemId: string | null;
}

export interface ImportDialogState {
  visible: boolean;
}

export interface DeleteConfirmState {
  visible: boolean;
  itemId: string | null;
}

export interface ExportData {
  version: string;
  exportedAt: string;
  timelineState: {
    scaleMode: string;
    scaleWidth: number;
  };
  items: TimelineItemData[];
}

export const PRESET_COLORS = [
  '#FF6B6B',
  '#51CF66',
  '#4DABF7',
  '#9775FA',
  '#FFB347',
  '#20C997',
  '#F06595',
  '#5C7CFA',
] as const;

export const SCALE_MINUTES: Record<string, number> = {
  '1h': 60,
  '4h': 240,
  '1d': 1440,
};

export const MIN_SCALE_WIDTH = 50;
export const MAX_SCALE_WIDTH = 500;
export const MAX_TRACK_COUNT = 32;
export const MAX_TIMELINE_TIME = new Date('2099-12-31T16:00:00.000Z').getTime();
export const EXTRA_SCALE_TICKS = 5;
