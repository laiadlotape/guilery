# Guilery

**A multi-stack GUI gallery** showcasing aesthetic, animated, and responsive user interfaces. The same set of interactive UI components is implemented across 5 different technology stacks, so you can compare frameworks side-by-side and pick the best fit for your project.

---

## What's Inside

Each stack ships a self-contained app with a **main gallery panel** that links to 10-14 fully interactive demos you can play with in your browser (or natively, for Rust).

| Stack | Language | Framework | Key Libraries | Run on |
|-------|----------|-----------|---------------|--------|
| [`react-ts/`](./react-ts/) | TypeScript | React 18 + Vite | React Flow, Recharts, Framer Motion, dnd-kit | `localhost:5173` |
| [`svelte-kit/`](./svelte-kit/) | TypeScript | SvelteKit 5 | Svelte Flow, D3.js, Svelte transitions/motion | `localhost:5173` |
| [`vue3-vite/`](./vue3-vite/) | TypeScript | Vue 3 + Vite | Vue Flow, Chart.js, VueUse | `localhost:5173` |
| [`python-dash/`](./python-dash/) | Python | Plotly Dash | Dash Cytoscape, Plotly, Dash Bootstrap | `localhost:8050` |
| [`rust-egui/`](./rust-egui/) | Rust | egui + eframe | egui_plot, egui_extras | Native window / WASM |

---

## Gallery Features

Every stack implements as many of these interactive examples as the framework supports:

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Node/Block Editor** | Draggable nodes with typed input/output/bidirectional ports and connections |
| 2 | **Flowchart Designer** | Create and edit flowcharts with shapes and arrows |
| 3 | **Charts & Graphs** | Line, bar, pie, scatter, area charts with real-time data |
| 4 | **Chat Interface** | Message bubbles, typing indicators, simulated bot responses |
| 5 | **Visual Animations** | Spring physics, morphing shapes, staggered lists, particles |
| 6 | **Drag & Drop** | Sortable lists, reorderable grids, cross-container transfer |
| 7 | **Canvas Drawing** | Freehand drawing with colors, brush sizes, shapes, undo, export |
| 8 | **Dashboard** | KPI cards, live-updating charts, activity feeds |
| 9 | **Kanban Board** | Columns with draggable cards, priority badges, add/edit/delete |
| 10 | **Timeline** | Vertical alternating timeline with animated entrance |
| 11 | **Tree View** | Expandable/collapsible hierarchical tree with CRUD operations |
| 12 | **Data Table** | Sortable, filterable, paginated tables with row selection |
| 13 | **Form Builder** | Drag field types to build forms, live preview, JSON export |
| 14 | **Theme Customizer** | Color pickers, preset themes, live preview, CSS variable export |

---

## Prerequisites

Install only what you need for the stacks you want to run:

| Dependency | Required for | Install |
|------------|-------------|---------|
| **Node.js 18+** | react-ts, svelte-kit, vue3-vite | [nodejs.org](https://nodejs.org/) or `nvm install 18` |
| **npm** | react-ts, svelte-kit, vue3-vite | Comes with Node.js |
| **Python 3.9+** | python-dash | [python.org](https://www.python.org/) or your system package manager |
| **pip** | python-dash | Comes with Python |
| **Rust toolchain** | rust-egui | `curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \| sh` |
| **cargo** | rust-egui | Comes with Rust |
| **trunk** *(optional)* | rust-egui WASM build | `cargo install trunk` |

---

## Quick Start

### Option 1: Run a single stack

```bash
# React + TypeScript
cd react-ts && npm install && npm run dev

# SvelteKit
cd svelte-kit && npm install && npm run dev

# Vue 3
cd vue3-vite && npm install && npm run dev

# Python Dash
cd python-dash && pip install -r requirements.txt && python app.py

# Rust egui (native)
cd rust-egui && cargo run --release
```

### Option 2: Run all web stacks at once

```bash
# Install all JS stacks in parallel
for dir in react-ts svelte-kit vue3-vite; do
  (cd "$dir" && npm install) &
done
wait

# Then start them on different ports:
(cd react-ts   && npm run dev -- --port 5171) &
(cd svelte-kit && npm run dev -- --port 5172) &
(cd vue3-vite  && npm run dev -- --port 5173) &

# Python stack on its default port:
(cd python-dash && pip install -r requirements.txt && python app.py) &
```

---

## Project Structure

```
guilery/
├── README.md                 # This file
├── .gitignore                # Excludes node_modules, target/, __pycache__, etc.
│
├── react-ts/                 # React 18 + TypeScript + Vite
│   ├── README.md             #   Stack-specific docs
│   ├── package.json          #   Dependencies & scripts
│   ├── src/
│   │   ├── App.tsx           #   Gallery home + router
│   │   ├── components/       #   Shared UI components
│   │   └── examples/         #   14 interactive demo files
│   └── ...
│
├── svelte-kit/               # SvelteKit 5 + TypeScript
│   ├── README.md
│   ├── package.json
│   ├── src/routes/           #   File-based routing (13 pages)
│   └── ...
│
├── vue3-vite/                # Vue 3 + TypeScript + Vite
│   ├── README.md
│   ├── package.json
│   ├── src/views/            #   14 view components
│   └── ...
│
├── python-dash/              # Plotly Dash + Python
│   ├── README.md
│   ├── requirements.txt
│   ├── app.py                #   Main entry point
│   ├── pages/                #   13 page modules
│   └── assets/style.css      #   Global dark theme
│
└── rust-egui/                # egui + eframe (Rust)
    ├── README.md
    ├── Cargo.toml
    └── src/                  #   12 module files
```

---

## Building for Production

| Stack | Build Command | Output |
|-------|--------------|--------|
| react-ts | `npm run build` | `dist/` (static files) |
| svelte-kit | `npm run build` | `build/` (static files) |
| vue3-vite | `npm run build` | `dist/` (static files) |
| python-dash | N/A (run with gunicorn) | `gunicorn app:server` |
| rust-egui | `cargo build --release` | `target/release/gui-gallery` |
| rust-egui (WASM) | `trunk build --release` | `dist/` (static files) |

The three JS stacks produce static files that can be deployed to **Netlify, Vercel, GitHub Pages, Cloudflare Pages**, or any static file server.

---

## Contributing

1. Fork the repo
2. Pick a stack and add a new example or improve an existing one
3. Make sure it builds/runs cleanly
4. Open a PR

---

## License

MIT
