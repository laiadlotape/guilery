# Vue 3 GUI Gallery

An interactive showcase of UI components and patterns built with Vue 3, TypeScript, and Vite. Features 13 fully implemented demo views covering a wide range of frontend patterns.

## Prerequisites

- Node.js 18+
- npm 9+

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Tech Stack

- **Vue 3** (Composition API + `<script setup>`)
- **TypeScript**
- **Vite** (build tool)
- **Vue Router** (client-side routing)
- **Vue Flow** (node editor)
- **Chart.js + vue-chartjs** (data visualization)
- **VueUse** (composable utilities)

## Features

| Demo | Description |
|------|-------------|
| **Node Editor** | Interactive node graph with custom types, drag/connect/delete using Vue Flow |
| **Charts** | Line, Bar, Pie, Doughnut, Radar, Scatter charts with Chart.js |
| **Chat Interface** | Message bubbles, typing indicator, simulated bot responses |
| **Animations** | Vue transition system showcase: CSS, keyframes, JS hooks, flip cards |
| **Drag & Drop** | Native HTML5 drag and drop, sortable lists, multi-container |
| **Canvas Drawing** | Brush, eraser, shapes, color picker, undo, PNG download |
| **Kanban Board** | Draggable task cards with columns, priorities, CRUD |
| **Timeline** | Alternating vertical timeline with categories and animations |
| **Tree View** | Recursive file tree with expand/collapse, rename, add/delete |
| **Data Table** | Sort, search, paginate, select across 60 rows of data |
| **Dashboard** | Live-updating stats, charts, activity feed |
| **Form Builder** | Drag fields from palette, edit properties, live preview, JSON output |
| **Theme Editor** | Color pickers, font selector, radius slider, presets, CSS export |

## Project Structure

```
src/
  main.ts           - App entry point
  App.vue           - Root component with router-view transitions
  router.ts         - Route definitions (lazy-loaded views)
  style.css         - Global dark theme with CSS custom properties
  components/
    GalleryCard.vue  - Reusable gallery card component
  views/
    HomeView.vue     - Gallery grid landing page
    ...13 demo views
```
