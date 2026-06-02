## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端应用层"
        A["App Shell（单页应用）"]
        B["时间线模块"]
        C["工具栏模块"]
        D["右键菜单模块"]
        E["通知提醒模块"]
        F["编辑弹窗模块"]
        G["导入导出模块"]
    end
    
    subgraph "状态管理层"
        H["React Context + useReducer"]
        I["TimelineState"]
        J["UIState"]
    end
    
    subgraph "数据持久层"
        K["LocalStorage"]
    end
    
    A --> B
    A --> C
    A --> D
    A --> E
    A --> F
    A --> G
    B --> H
    C --> H
    D --> H
    E --> H
    F --> H
    G --> H
    H --> I
    H --> J
    H --> K
```

## 2. 技术栈说明

- **前端框架**：React 18 + TypeScript
- **构建工具**：Vite 5
- **样式方案**：Tailwind CSS v4
- **图标库**：Lucide React
- **状态管理**：React Context + useReducer
- **拖拽实现**：原生 Pointer Events（高性能、无额外依赖）
- **数据持久化**：LocalStorage
- **测试框架**：Vitest + React Testing Library
- **部署方式**：静态文件打包，支持 Docker Nginx 部署或直接静态托管

## 3. 项目结构

```
src/
├── components/
│   ├── Timeline/
│   │   ├── TimelineView.tsx        # 时间线主编排区
│   │   ├── TimelineItem.tsx        # 事项卡片（含拖拽逻辑）
│   │   ├── TimeScale.tsx           # 时间刻度头部
│   │   ├── TrackPanel.tsx          # 轨道面板
│   │   └── TimelineGrid.tsx        # 背景网格参考线
│   ├── Toolbar/
│   │   ├── Toolbar.tsx             # 顶部工具栏
│   │   ├── ScaleToggle.tsx         # 刻度切换按钮组
│   │   └── ScaleWidthSlider.tsx    # 刻度宽度滑块
│   ├── ContextMenu/
│   │   └── ContextMenu.tsx         # 右键菜单
│   ├── Notification/
│   │   └── Notification.tsx        # 提醒通知
│   ├── Dialogs/
│   │   ├── EditDialog.tsx          # 编辑弹窗
│   │   ├── ImportDialog.tsx        # 导入对话框
│   │   └── DeleteConfirm.tsx       # 删除确认
│   └── common/
│       ├── Button.tsx
│       ├── Modal.tsx
│       └── ColorPicker.tsx
├── hooks/
│   ├── useTimeline.ts              # 时间线核心逻辑
│   ├── useDragResize.ts            # 拖拽调整时间跨度
│   ├── useDragMove.ts              # 拖拽移动事项
│   ├── useReminder.ts              # 提醒系统
│   └── useLocalStorage.ts          # 本地存储
├── context/
│   └── TimelineContext.tsx         # 全局状态
├── types/
│   └── index.ts                    # 类型定义
├── utils/
│   ├── time.ts                     # 时间计算工具
│   ├── export.ts                   # 导入导出工具
│   └── validation.ts               # 数据验证
├── data/
│   └── sampleData.ts               # 示例数据
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心类型定义

```typescript
interface TimelineItem {
  id: string;
  name: string;
  startTime: Date;
  endTime: Date;
  duration: number;          // 毫秒
  color: string;
  trackIndex: number;
  description: string;
  reminderTime?: Date;
}

interface TimelineState {
  items: TimelineItem[];
  scaleMode: '1h' | '4h' | '1d';  // 刻度模式
  scaleWidth: number;              // 每刻度像素宽度（50-500px）
  currentTime: Date;               // 当前视图中心时间
}

interface UIState {
  contextMenu: {
    visible: boolean;
    position: { x: number; y: number };
    targetItemId: string | null;
  };
  editDialog: {
    visible: boolean;
    itemId: string | null;
  };
  notifications: NotificationData[];
}

interface ExportData {
  version: string;
  exportedAt: string;
  timelineState: {
    scaleMode: string;
    scaleWidth: number;
  };
  items: Array<{
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    color: string;
    trackIndex: number;
    description: string;
    reminderTime?: string;
  }>;
}
```

## 5. 数据模型

### 5.1 LocalStorage 存储结构

| Key | Value | 说明 |
|-----|-------|------|
| `timeline_items` | `TimelineItem[]` JSON | 所有时间线事项 |
| `timeline_settings` | `{ scaleMode, scaleWidth }` JSON | 时间线设置 |
| `notification_state` | `{ dismissed: string[] }` JSON | 已关闭的通知ID |
| `timeline_sample_loaded` | `boolean` | 是否已加载示例数据 |

### 5.2 数据流

```mermaid
flowchart LR
    A["用户操作"] --> B["dispatch action"]
    B --> C["useReducer 更新 state"]
    C --> D["useEffect 自动同步"]
    D --> E["LocalStorage"]
    C --> F["React 组件重渲染"]
    F --> G["时间线视图更新"]
```

## 6. 性能优化策略

- 事项卡片使用 `React.memo` 避免不必要的重渲染
- 拖拽过程使用 `transform` 样式替代 `left/top`，利用 GPU 加速
- 时间刻度参考线使用 CSS background 渐变实现，避免大量 DOM 节点
- 虚拟化滚动：仅渲染可视区域内的事项（超过50个时启用）
- 节流拖拽事件处理，将 pointermove 限制在 60fps
