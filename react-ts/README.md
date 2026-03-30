# React GUI Gallery

An interactive showcase of 14 GUI features built with React, TypeScript, Vite, and modern libraries. Each example is fully functional and demonstrates a different UI pattern.

## Prerequisites

- **Node.js** 18+ (recommended: 20+)
- **npm** 9+ (comes with Node.js)

## Getting Started

### Install dependencies

```bash
npm install
```

### Run development server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for production

```bash
npm run build
```

### Preview production build

```bash
npm run preview
```

## Technology Stack

| Technology | Purpose |
|---|---|
| [React 18](https://react.dev) | UI library |
| [TypeScript](https://typescriptlang.org) | Type safety |
| [Vite](https://vitejs.dev) | Build tool and dev server |
| [React Router 6](https://reactrouter.com) | Client-side routing |
| [@xyflow/react](https://reactflow.dev) | Node editor and flowchart |
| [Recharts](https://recharts.org) | Charts and data visualization |
| [Framer Motion](https://www.framer.com/motion/) | Animations and transitions |
| [@dnd-kit](https://dndkit.com) | Drag and drop interactions |

## Features

### 1. Node Editor
Interactive node-based editor with four custom node types (Input, Output, Process, Bidirectional), connections, mini-map, and sidebar to add nodes.

### 2. Flowchart Designer
Design flowcharts using custom shapes (rectangle, diamond, circle, parallelogram) with editable labels, multiple edge types, and JSON export.

### 3. Charts & Graphs
Five chart types (Line, Bar, Pie, Area, Scatter) with interactive tooltips, animated transitions, and a button to randomize data.

### 4. Chat Interface
Chat UI with typing indicators, emoji picker, timestamps, auto-scroll, and simulated bot responses.

### 5. Animations
Eight Framer Motion demos including bouncing ball, morphing shapes, staggered lists, drag reorder, scroll fade-in, animated counter, pulsing circle, and SVG path drawing.

### 6. Drag & Drop
Sortable vertical list and sortable grid using @dnd-kit with drag overlays and smooth reorder animations.

### 7. Canvas Drawing
HTML5 Canvas freehand drawing with color picker, brush size slider, eraser, undo, clear, and PNG download.

### 8. Dashboard
Live-updating dashboard with stat cards, sparkline charts, revenue line chart, donut chart, and activity feed (data updates every 2 seconds).

### 9. Kanban Board
Three-column board (To Do, In Progress, Done) with draggable cards, priority labels, inline editing, and add/delete functionality.

### 10. Timeline
Vertical timeline with alternating left/right events, scroll-triggered animations, color-coded categories, and an add event form.

### 11. Tree View
Hierarchical file explorer with expand/collapse animations, inline rename, add child, and delete operations.

### 12. Data Table
Paginated table with 60 rows, column sorting, search/filter, row selection with checkboxes, and alternating row colors.

### 13. Form Builder
Drag-and-drop form builder with a palette of 7 field types, editable field properties, live preview, and JSON output on submit.

### 14. Theme Customizer
Color pickers, font selector, border radius slider, 5 preset themes, live preview panel, and CSS variable export.

## Project Structure

```
react-ts/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.tsx          # Entry point
│   ├── App.tsx           # Router and gallery layout
│   ├── App.css           # Global dark theme styles
│   ├── components/
│   │   └── GalleryCard.tsx
│   └── examples/
│       ├── NodeEditor.tsx
│       ├── FlowchartDesigner.tsx
│       ├── Charts.tsx
│       ├── ChatInterface.tsx
│       ├── Animations.tsx
│       ├── DragAndDrop.tsx
│       ├── CanvasDrawing.tsx
│       ├── Dashboard.tsx
│       ├── KanbanBoard.tsx
│       ├── Timeline.tsx
│       ├── TreeView.tsx
│       ├── DataTable.tsx
│       ├── FormBuilder.tsx
│       └── ThemeCustomizer.tsx
```
