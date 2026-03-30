# GUI Gallery - Rust egui

An interactive showcase of egui features built with Rust. Includes 10 demos: node editor, charts, chat, animations, drawing canvas, kanban board, tree view, data table, dashboard, and theme customizer.

## Prerequisites

- Rust toolchain (1.70+): https://rustup.rs
- For WASM: `cargo install trunk` and `rustup target add wasm32-unknown-unknown`

## Build & Run (Native)

```bash
cargo run --release
```

## Build & Run (WASM)

```bash
trunk serve
```

Then open http://127.0.0.1:8080 in your browser.

For WASM you will also need an `index.html` in the project root:

```html
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>GUI Gallery</title></head>
<body><canvas id="canvas"></canvas></body>
</html>
```

## Features

| Demo | Description |
|---|---|
| **Node Editor** | Drag nodes, connect ports with bezier curves, right-click to add nodes |
| **Charts** | Line, bar, scatter, and area charts with egui_plot |
| **Chat** | Chat UI with simulated echo-bot responses |
| **Animations** | Spinning wheel, bouncing ball, pulsing circle, morphing shape, spring physics |
| **Canvas** | Freehand drawing, shapes, color picker, undo |
| **Kanban Board** | Task cards with priorities, move between columns |
| **Tree View** | Expandable file-system tree, rename, add, delete via context menu |
| **Data Table** | 55 rows, sortable columns, search/filter, pagination |
| **Dashboard** | KPI cards, live trend chart, category bars, activity log |
| **Theme Customizer** | Color pickers, font/rounding/spacing sliders, 5 preset themes |

## Architecture

- `main.rs` - Entry point, sets up eframe with dark theme
- `app.rs` - Gallery grid view and routing to individual demos
- Each demo is a separate module with its own state struct and `show()` method

## Dependencies

- **eframe/egui** - Immediate-mode GUI framework
- **egui_extras** - Table widget
- **egui_plot** - Plotting widgets
- **rand** - Random data generation
- **chrono** - Timestamps
- **serde/serde_json** - Serialization support
