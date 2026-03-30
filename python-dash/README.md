# Python Dash Interactive GUI Gallery

A comprehensive multi-page Dash application showcasing interactive GUI features including node editors, charts, chat interfaces, animations, canvas drawing, kanban boards, timelines, tree views, data tables, dashboards, and theme customization.

## Prerequisites

- Python 3.9+

## Installation

```bash
pip install -r requirements.txt
```

## Running

```bash
python app.py
```

The application serves on [http://localhost:8050](http://localhost:8050).

## Features

- **Gallery Home**: Responsive grid of clickable cards linking to each example
- **Node Editor**: Interactive graph editor with dash-cytoscape, multiple node types, layout selector
- **Charts**: Six Plotly chart types in tabs with randomize data button
- **Chat Interface**: Chat bubble UI with simulated bot responses and timestamps
- **Animations**: CSS animations, counters, progress bars, spinners, pulsing elements
- **Canvas**: Drawing tool using Plotly shapes for rectangles, circles, lines with color picker
- **Kanban Board**: Three-column task board with priority badges, add/move/delete cards
- **Timeline**: Vertical timeline with color-coded categories and add event form
- **Tree View**: Hierarchical expandable file-system tree with path display
- **Data Table**: Sortable, filterable, paginated table with 100+ rows and CSV export
- **Dashboard**: KPI cards, live-updating charts, activity table
- **Theme Customizer**: Color pickers, font/radius controls, preview panel, CSS output

## Deployment

### With Gunicorn

```bash
pip install gunicorn
gunicorn app:server -b 0.0.0.0:8050 --workers 4
```

### With Docker

```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8050
CMD ["gunicorn", "app:server", "-b", "0.0.0.0:8050", "--workers", "4"]
```

Build and run:

```bash
docker build -t dash-gallery .
docker run -p 8050:8050 dash-gallery
```

## Page Descriptions

| Page | Description |
|------|-------------|
| Home | Gallery grid with cards for every demo page |
| Node Editor | Cytoscape graph with input/output/process/bidirectional nodes and layout options |
| Charts | Line, bar, pie, scatter, area, and heatmap charts with data randomization |
| Chat | Messenger-style chat with bot auto-replies and timestamps |
| Animations | CSS spinners, counters, progress bars, pulsing elements, SVG path animations |
| Canvas | Plotly-based drawing canvas with shape tools and color selector |
| Kanban | Three-column board with draggable-style cards and priority badges |
| Timeline | Vertical event timeline with category color coding |
| Tree View | Expandable file system hierarchy with path tracking |
| Data Table | Full-featured DataTable with sorting, filtering, pagination, conditional formatting |
| Dashboard | KPI metrics with live-updating charts and activity feed |
| Theme Customizer | Real-time theme preview with color pickers, font selectors, CSS output |
