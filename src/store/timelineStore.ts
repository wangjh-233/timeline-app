import { create } from 'zustand';
import { TimelineItemData, TimelineSettings, NotificationData } from '@/types';

interface TimelineStore {
  items: TimelineItemData[];
  settings: TimelineSettings;
  notifications: NotificationData[];
  contextMenu: { visible: boolean; x: number; y: number; itemId: string | null; extraData?: { mode?: 'blank' | 'track'; trackIndex: number; startTime?: string; endTime?: string } };
  editDialog: { visible: boolean; itemId: string | null };
  importDialog: { visible: boolean };
  deleteConfirm: { visible: boolean; itemId: string | null };
  colorPickerDialog: { visible: boolean; itemId: string | null };
  trackRenameDialog: { visible: boolean; trackIndex: number; trackName: string };
  createDialog: { visible: boolean };
  sampleLoaded: boolean;

  setItems: (items: TimelineItemData[]) => void;
  addItem: (item: TimelineItemData) => void;
  updateItem: (id: string, updates: Partial<TimelineItemData>) => void;
  removeItem: (id: string) => void;
  moveItem: (id: string, newStartTime: string, newEndTime: string, newTrackIndex: number) => void;
  setSettings: (settings: Partial<TimelineSettings>) => void;
  setContextMenu: (state: { visible: boolean; x: number; y: number; itemId: string | null; extraData?: { mode?: 'blank' | 'track'; trackIndex: number; startTime?: string; endTime?: string } }) => void;
  setEditDialog: (state: { visible: boolean; itemId: string | null }) => void;
  setImportDialog: (visible: boolean) => void;
  setDeleteConfirm: (state: { visible: boolean; itemId: string | null }) => void;
  setColorPickerDialog: (state: { visible: boolean; itemId: string | null }) => void;
  setTrackRenameDialog: (state: { visible: boolean; trackIndex: number; trackName: string }) => void;
  setCreateDialog: (state: { visible: boolean }) => void;
  addNotification: (notification: NotificationData) => void;
  dismissNotification: (id: string) => void;
  setSampleLoaded: (loaded: boolean) => void;
  duplicateItem: (id: string) => void;
  setAllItemsColor: (color: string) => void;
  setTrackName: (trackIndex: number, name: string) => void;
  removeTrack: (trackIndex: number) => void;
}

const STORAGE_KEY_ITEMS = 'timeline_items';
const STORAGE_KEY_SETTINGS = 'timeline_settings';
const STORAGE_KEY_SAMPLE = 'timeline_sample_loaded';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return fallback;
}

function saveToStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* ignore */ }
}

export const useTimelineStore = create<TimelineStore>((set, get) => ({
  items: (() => {
    const raw = loadFromStorage<Partial<TimelineItemData>[]>(STORAGE_KEY_ITEMS, []);
    return raw.map((item) => ({
      ...item,
      completed: item.completed ?? false,
      hiddenOnTimeline: item.hiddenOnTimeline ?? false,
    })) as TimelineItemData[];
  })(),
  settings: (() => {
    const saved = loadFromStorage<Partial<TimelineSettings>>(STORAGE_KEY_SETTINGS, {});
    return {
      scaleMode: '4h' as const,
      scaleWidth: 120,
      visibleTrackCount: 4,
      theme: 'dark' as const,
      trackNames: {} as Record<number, string>,
      viewMode: 'timeline' as const,
      ...saved,
    };
  })(),
  notifications: [],
  contextMenu: { visible: false, x: 0, y: 0, itemId: null },
  editDialog: { visible: false, itemId: null },
  importDialog: { visible: false },
  deleteConfirm: { visible: false, itemId: null },
  colorPickerDialog: { visible: false, itemId: null },
  trackRenameDialog: { visible: false, trackIndex: 0, trackName: '' },
  createDialog: { visible: false },
  sampleLoaded: loadFromStorage<boolean>(STORAGE_KEY_SAMPLE, false),

  setItems: (items) => {
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },

  setAllItemsColor: (color) => {
    const items = get().items.map((item) => ({ ...item, color }));
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },

  setTrackName: (trackIndex, name) => {
    const settings = { ...get().settings, trackNames: { ...get().settings.trackNames, [trackIndex]: name } };
    set({ settings });
    saveToStorage(STORAGE_KEY_SETTINGS, settings);
  },

  removeTrack: (trackIndex) => {
    const state = get();
    const items = state.items.filter((item) => item.trackIndex !== trackIndex).map((item) => ({
      ...item,
      trackIndex: item.trackIndex > trackIndex ? item.trackIndex - 1 : item.trackIndex,
    }));
    const visibleCount = Math.max(1, state.settings.visibleTrackCount - 1);
    const oldNames = state.settings.trackNames;
    const trackNames: Record<number, string> = {};
    for (const [k, v] of Object.entries(oldNames)) {
      const idx = Number(k);
      if (idx === trackIndex) continue;
      trackNames[idx > trackIndex ? idx - 1 : idx] = v;
    }
    const settings = { ...state.settings, visibleTrackCount: visibleCount, trackNames };
    set({ items, settings });
    saveToStorage(STORAGE_KEY_ITEMS, items);
    saveToStorage(STORAGE_KEY_SETTINGS, settings);
  },

  addItem: (item) => {
    const items = [...get().items, item];
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },

  updateItem: (id, updates) => {
    const items = get().items.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },

  removeItem: (id) => {
    const items = get().items.filter((item) => item.id !== id);
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },

  moveItem: (id, newStartTime, newEndTime, newTrackIndex) => {
    const items = get().items.map((item) =>
      item.id === id
        ? { ...item, startTime: newStartTime, endTime: newEndTime, trackIndex: newTrackIndex }
        : item
    );
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },

  setSettings: (updates) => {
    const settings = { ...get().settings, ...updates };
    set({ settings });
    saveToStorage(STORAGE_KEY_SETTINGS, settings);
  },

  setContextMenu: (contextMenu) => set({ contextMenu }),
  setEditDialog: (editDialog) => set({ editDialog }),
  setImportDialog: (visible) => set({ importDialog: { visible } }),
  setDeleteConfirm: (deleteConfirm) => set({ deleteConfirm }),
  setColorPickerDialog: (colorPickerDialog: { visible: boolean; itemId: string | null }) => set({ colorPickerDialog }),
  setTrackRenameDialog: (trackRenameDialog: { visible: boolean; trackIndex: number; trackName: string }) => set({ trackRenameDialog }),
  setCreateDialog: (createDialog: { visible: boolean }) => set({ createDialog }),

  addNotification: (notification) => {
    set((state) => ({
      notifications: [...state.notifications.filter((n) => n.itemId !== notification.itemId), notification],
    }));
  },

  dismissNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  setSampleLoaded: (loaded) => {
    set({ sampleLoaded: loaded });
    saveToStorage(STORAGE_KEY_SAMPLE, loaded);
  },

  duplicateItem: (id) => {
    const original = get().items.find((item) => item.id === id);
    if (!original) return;
    const newItem: TimelineItemData = {
      ...original,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: `${original.name} (副本)`,
    };
    const items = [...get().items, newItem];
    set({ items });
    saveToStorage(STORAGE_KEY_ITEMS, items);
  },
}));
