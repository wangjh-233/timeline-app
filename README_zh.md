# TimeLine — 可视化时间线管理器

一个基于 React、TypeScript 和 Electron 构建的现代化跨平台可视化时间线管理应用。通过直观的拖拽界面，在多条轨道上组织任务、事件和日程安排。

> 📖 [English Version](./README.md) | [Switch to English](./README.md)

---

## 功能特性

- **多轨道时间线** — 最多 32 条并行轨道，可视化所有事项
- **拖拽操作** — 直接在时间线上移动和调整事项大小，精度 5 分钟
- **暗色/亮色主题** — 优雅的双主题切换，亮色主题强调色 #66CCFF
- **列表视图** — 全部 / 已完成 / 未完成三个标签页，每页 20 条分页显示
- **右键菜单** — 编辑、删除、复制、改色、标记完成、隐藏事项等
- **当前时间指示器** — 红色竖线实时显示当前位置，每秒更新
- **轨道管理** — 重命名轨道、删除空轨道、设置轨道默认颜色
- **提醒通知** — 为即将到期的事项设置提醒
- **导入/导出** — JSON 格式数据备份与迁移
- **键盘快捷键** — Ctrl+滚轮缩放、平滑滚动
- **Electron 桌面应用** — 打包为便携式 Windows 可执行文件

## 技术栈

| 层级 | 技术 |
|------|------|
| UI 框架 | React 18 + TypeScript |
| 样式 | Tailwind CSS 3 |
| 状态管理 | Zustand |
| 图标 | Lucide React |
| 构建工具 | Vite 6 |
| 桌面端 | Electron 33 + electron-builder |
| 代码检查 | ESLint 9 |

## 项目结构

```
timeline-app/
├── electron/
│   ├── main.cjs          # Electron 主进程
│   └── preload.cjs       # 上下文桥接
├── public/
│   └── icon.png          # 应用图标
├── src/
│   ├── components/
│   │   ├── Timeline/     # 时间线视图、刻度、轨道面板、网格、事项卡片
│   │   ├── Dialogs/      # 编辑、新建、轨道重命名等弹窗
│   │   ├── ContextMenu/  # 右键上下文菜单
│   │   ├── Toolbar/      # 顶部工具栏（标签页和控件）
│   │   ├── Notification/ # 提醒通知
│   │   └── ListView.tsx  # 表格列表视图
│   ├── store/
│   │   └── timelineStore.ts  # Zustand 状态管理
│   ├── hooks/            # 自定义 React Hooks
│   ├── utils/            # 时间计算、导出工具
│   ├── types/            # TypeScript 类型定义
│   ├── data/             # 示例数据
│   ├── App.tsx           # 根组件
│   ├── index.css         # 全局样式 + 主题覆盖
│   └── main.tsx          # 入口文件
├── scripts/
│   └── gen-icon.cjs      # 图标生成脚本
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9

### Web 开发

```bash
# 克隆仓库
git clone <repo-url>
cd timeline-app

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

浏览器打开 [http://localhost:5173](http://localhost:5173)。

### Electron 桌面端

```bash
# 开发模式运行（需先启动 Vite）
npm run dev          # 终端 1：启动 Vite
npm run electron:dev # 终端 2：启动 Electron

# 构建独立 Windows 可执行文件
npm run electron:dist
# 输出: release/TimeLine.exe (~72 MB 便携版)
```

## 可用脚本

| 脚本 | 描述 |
|------|------|
| `npm run dev` | 启动 Vite 开发服务器 |
| `npm run build` | TypeScript 检查 + Vite 生产构建 |
| `npm run preview` | 本地预览生产构建 |
| `npm run electron:dev` | 构建并在开发模式启动 Electron |
| `npm run electron:build` | 构建并启动 Electron（生产模式） |
| `npm run electron:pack` | 构建并打包 Electron（解包版本） |
| `npm run electron:dist` | 构建并打包便携式 Windows 可执行文件 |

## 使用指南

### 创建事项
- **工具栏"添加"按钮** — 打开完整创建弹窗，含轨道选择和冲突检测
- **空白区域右键** → "添加事项" — 在点击位置创建
- **导入 JSON** — 通过工具栏按钮批量导入

### 编辑事项
- **右键事项** → "编辑事项" — 完整编辑弹窗
- **列表视图** — 点击任意行的 ✏️ 铅笔图标

### 拖拽操作
- **移动**：拖拽事项主体（左侧拖拽手柄区域）
- **调整大小**：拖拽事项左边缘或右边缘
- **平移**：在时间线空白区域按住并拖动

### 轨道操作
- **添加轨道**：点击轨道面板底部"+ 新建轨道"
- **重命名轨道**：右键轨道 → "重命名轨道"，或双击轨道标签
- **删除轨道**：右键空轨道 → "删除轨道"（非空轨道禁用）
- **默认颜色**：右键轨道 → 选择预设颜色应用到该轨道所有事项

### 完成状态与可见性
- 右键事项 → "标记完成" / "标记未完成"
- 右键事项 → "取消展示" 可在不删除的情况下从时间线隐藏
- 已完成列表视图：点击 👁 / 👁‍🗨 切换时间线可见性

## 参与贡献

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m '添加功能'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 发起 Pull Request

## 开源协议

MIT License

---

> 📖 [English Version](./README.md) | [Switch to English](./README.md)
