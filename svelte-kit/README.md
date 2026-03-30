# SvelteKit GUI Gallery

Interactive gallery of GUI features built with SvelteKit 5, showcasing Svelte's animation system, reactivity with runes, and component model.

## Tech Stack

- **Svelte 5** with runes ($state, $derived, $effect)
- **SvelteKit** for file-based routing
- **@xyflow/svelte** for node/flow editors
- **D3.js** for data visualization
- **Svelte transitions** (fly, fade, slide, scale, blur, draw)
- **TypeScript**

## Prerequisites

- Node.js 18+

## Quick Start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # Production build
npm run preview    # Preview production build
```

## Gallery Features

| Example | Description |
|---------|-------------|
| Node Editor | Flow-based editor with typed I/O ports |
| Charts | D3.js line, bar, pie, scatter charts |
| Chat | Chat interface with typing indicator |
| Animations | Svelte transitions, spring physics |
| Drag & Drop | Sortable lists with flip animations |
| Canvas | Freehand drawing with colors, undo |
| Kanban | 3-column board with draggable cards |
| Timeline | Alternating vertical timeline |
| Tree View | Expandable file-system tree |
| Data Table | Sortable, filterable, paginated table |
| Dashboard | Stat cards, charts, live updates |
| Theme Customizer | Color pickers, presets, live preview |

## Deployment

```bash
npm run build
# Deploy build/ to any static host (Netlify, Vercel, GitHub Pages)
```
