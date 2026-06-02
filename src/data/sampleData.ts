import { TimelineItemData, PRESET_COLORS } from '@/types';

const now = new Date();
const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addHours(date: Date, hours: number): Date {
  const d = new Date(date);
  d.setHours(d.getHours() + hours);
  return d;
}

function addMinutes(date: Date, minutes: number): Date {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() + minutes);
  return d;
}

export const sampleItems: TimelineItemData[] = [
  {
    id: 'sample-1',
    name: '需求分析',
    startTime: addHours(startOfDay, 8).toISOString(),
    endTime: addHours(startOfDay, 11).toISOString(),
    color: PRESET_COLORS[0],
    trackIndex: 0,
    description: '分析项目需求，编写PRD文档',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-2',
    name: 'UI设计',
    startTime: addHours(startOfDay, 10).toISOString(),
    endTime: addHours(startOfDay, 14).toISOString(),
    color: PRESET_COLORS[1],
    trackIndex: 1,
    description: '完成界面视觉设计和高保真原型',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-3',
    name: '后端开发',
    startTime: addHours(startOfDay, 12).toISOString(),
    endTime: addHours(startOfDay, 18).toISOString(),
    color: PRESET_COLORS[2],
    trackIndex: 2,
    description: 'API接口开发与数据库设计',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-4',
    name: '前端开发',
    startTime: addHours(startOfDay, 14).toISOString(),
    endTime: addHours(startOfDay, 20).toISOString(),
    color: PRESET_COLORS[3],
    trackIndex: 3,
    description: 'React组件开发与状态管理',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-5',
    name: '测试',
    startTime: addDays(startOfDay, 1).toISOString(),
    endTime: addHours(addDays(startOfDay, 1), 8).toISOString(),
    color: PRESET_COLORS[5],
    trackIndex: 0,
    description: '单元测试与集成测试',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-6',
    name: '部署上线',
    startTime: addHours(addDays(startOfDay, 1), 6).toISOString(),
    endTime: addHours(addDays(startOfDay, 1), 12).toISOString(),
    color: PRESET_COLORS[7],
    trackIndex: 1,
    description: 'CI/CD配置与生产环境部署',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-7',
    name: '文档编写',
    startTime: addHours(addDays(startOfDay, 0), 16).toISOString(),
    endTime: addHours(addDays(startOfDay, 0), 18).toISOString(),
    color: PRESET_COLORS[4],
    trackIndex: 4,
    description: '编写用户手册和API文档',
    completed: false,
    hiddenOnTimeline: false,
  },
  {
    id: 'sample-8',
    name: '代码审查',
    startTime: addHours(addDays(startOfDay, 0), 15).toISOString(),
    endTime: addHours(addDays(startOfDay, 0), 17).toISOString(),
    color: PRESET_COLORS[6],
    trackIndex: 5,
    description: '团队代码Review与优化建议',
    completed: false,
    hiddenOnTimeline: false,
  },
];

export const sampleSettings = {
  scaleMode: '4h' as const,
  scaleWidth: 120,
  visibleTrackCount: 8,
  theme: 'dark' as const,
  trackNames: {} as Record<number, string>,
  viewMode: 'timeline' as const,
};
