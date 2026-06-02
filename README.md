# TimeLine — Visual Timeline Manager

A modern, cross-platform visual timeline management application built with React, TypeScript, and Electron. Organize tasks, events, and schedules across multiple tracks with an intuitive drag-and-drop interface.

> 📖 [中文文档](./README_zh.md) | [切换到中文版本](./README_zh.md)

---

## Features

- **Multi-track Timeline** — Visualize items across up to 32 parallel tracks
- **Drag & Drop** — Move and resize items directly on the timeline with 5-minute precision
- **Dark / Light Theme** — Switch between elegant dark and light color schemes, with a custom light accent (#66CCFF)
- **List Views** — Tabular ALL / Completed / Uncompleted views with pagination (20 per page)
- **Right-click Context Menu** — Edit, delete, duplicate, change color, toggle completion status, hide from timeline
- **Now Indicator** — Real-time red vertical line showing the current time position
- **Track Management** — Rename tracks, delete empty tracks, set default colors per track
- **Reminders** — Set reminder notifications for upcoming items
- **Import / Export** — JSON-based data portability
- **Keyboard & Wheel** — Ctrl+Wheel to zoom, smooth scrolling
- **Electron Desktop App** — Packaged as a portable Windows executable

## Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 18 + TypeScript |
| Styling | Tailwind CSS 3 |
| State Management | Zustand |
| Icons | Lucide React |
| Build Tool | Vite 6 |
| Desktop | Electron 33 + electron-builder |
| Linting | ESLint 9 |

## Project Structure

```
timeline-app/
├── electron/
│   ├── main.cjs          # Electron main process
│   └── preload.cjs       # Context bridge
├── public/
│   └── icon.png          # Application icon
├── src/
│   ├── components/
│   │   ├── Timeline/     # TimelineView, TimeScale, TrackPanel, Grid, Items
│   │   ├── Dialogs/      # EditDialog, CreateDialog, TrackRenameDialog, etc.
│   │   ├── ContextMenu/  # Right-click context menu
│   │   ├── Toolbar/      # Top toolbar with tabs and controls
│   │   ├── Notification/ # Reminder notifications
│   │   └── ListView.tsx  # Table-based list views
│   ├── store/
│   │   └── timelineStore.ts  # Zustand store
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Time calculations, export utils
│   ├── types/            # TypeScript type definitions
│   ├── data/             # Sample data
│   ├── App.tsx           # Root component
│   ├── index.css         # Global styles + theme overrides
│   └── main.tsx          # Entry point
├── scripts/
│   └── gen-icon.cjs      # Icon generation script
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## Quick Start

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9

### Web Development

```bash
# Clone the repository
git clone <repo-url>
cd timeline-app

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Electron Desktop

```bash
# Run in Electron with hot-reload (requires dev server running)
npm run dev          # Terminal 1: start Vite
npm run electron:dev # Terminal 2: start Electron

# Build standalone Windows executable
npm run electron:dist
# Output: release/TimeLine.exe (~72 MB portable)
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | TypeScript check + Vite production build |
| `npm run preview` | Preview production build locally |
| `npm run electron:dev` | Build and launch Electron in dev mode |
| `npm run electron:build` | Build and launch Electron (production mode) |
| `npm run electron:pack` | Build and package Electron (unpacked) |
| `npm run electron:dist` | Build and package portable Windows executable |

## Usage Guide

### Creating Items
- **Toolbar "添加" button** — Opens a full creation dialog with track selector and conflict detection
- **Right-click on empty grid** → "添加事项" — Creates at clicked position
- **Import JSON** — Batch import via toolbar button

### Editing Items
- **Right-click item** → "编辑事项" — Full edit dialog
- **List view** — Click the ✏️ pencil icon on any row

### Drag Operations
- **Move**: Drag the item body (drag handle area on the left)
- **Resize**: Drag the left or right edge of an item
- **Pan**: Click and drag empty space on the timeline

### Track Operations
- **Add track**: Click "+ 新建轨道" at the bottom of the track panel
- **Rename track**: Right-click track → "重命名轨道", or double-click the track label
- **Delete track**: Right-click empty track → "删除轨道" (disabled for non-empty tracks)
- **Default color**: Right-click track → select a preset color to apply to all items on that track

### Completion & Visibility
- Right-click item → "标记完成" / "标记未完成"
- Right-click item → "取消展示" to hide from timeline without deleting
- Completed items list view: toggle visibility with 👁 / 👁‍🗨 buttons

## Contribution

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License

---

> 📖 [中文文档](./README_zh.md) | [Switch to Chinese Version](./README_zh.md)
