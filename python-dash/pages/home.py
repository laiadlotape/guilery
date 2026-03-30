import dash
from dash import html
import dash_bootstrap_components as dbc

dash.register_page(__name__, path="/", name="Home", title="Dash Gallery")

cards_data = [
    {
        "title": "Node Editor",
        "icon": "fa-solid fa-diagram-project",
        "color": "#667eea",
        "description": "Interactive graph editor with multiple node types, edge styles, and layout options using Cytoscape.",
        "href": "/node-editor",
    },
    {
        "title": "Charts",
        "icon": "fa-solid fa-chart-line",
        "color": "#f093fb",
        "description": "Six Plotly chart types: line, bar, pie, scatter, area, and heatmap with data randomization.",
        "href": "/charts",
    },
    {
        "title": "Chat Interface",
        "icon": "fa-solid fa-comments",
        "color": "#4facfe",
        "description": "Messenger-style chat with bubble messages, timestamps, and simulated bot responses.",
        "href": "/chat",
    },
    {
        "title": "Animations",
        "icon": "fa-solid fa-wand-magic-sparkles",
        "color": "#43e97b",
        "description": "CSS animations: spinners, counters, progress bars, pulsing elements, and SVG path draws.",
        "href": "/animations",
    },
    {
        "title": "Canvas",
        "icon": "fa-solid fa-paintbrush",
        "color": "#fa709a",
        "description": "Drawing canvas using Plotly shapes. Draw rectangles, circles, and lines with color selection.",
        "href": "/canvas",
    },
    {
        "title": "Kanban Board",
        "icon": "fa-solid fa-columns",
        "color": "#a18cd1",
        "description": "Three-column task board with priority badges, add/move/delete cards functionality.",
        "href": "/kanban",
    },
    {
        "title": "Timeline",
        "icon": "fa-solid fa-timeline",
        "color": "#fbc2eb",
        "description": "Vertical event timeline with color-coded categories and animated entrance effects.",
        "href": "/timeline",
    },
    {
        "title": "Tree View",
        "icon": "fa-solid fa-folder-tree",
        "color": "#84fab0",
        "description": "Expandable hierarchical file system tree with path display on selection.",
        "href": "/tree-view",
    },
    {
        "title": "Data Table",
        "icon": "fa-solid fa-table",
        "color": "#ffecd2",
        "description": "Full-featured DataTable with sorting, filtering, pagination, and conditional formatting.",
        "href": "/data-table",
    },
    {
        "title": "Dashboard",
        "icon": "fa-solid fa-gauge-high",
        "color": "#a1c4fd",
        "description": "Live KPI dashboard with trend charts, category distribution, and activity feed.",
        "href": "/dashboard",
    },
    {
        "title": "Theme Customizer",
        "icon": "fa-solid fa-palette",
        "color": "#f6d365",
        "description": "Real-time theme editor with color pickers, font selectors, and generated CSS output.",
        "href": "/theme-customizer",
    },
]


def make_card(card):
    return dbc.Col(
        dbc.Card(
            dbc.CardBody(
                [
                    html.Span(
                        html.I(className=card["icon"]),
                        className="card-icon",
                        style={"color": card["color"]},
                    ),
                    html.H5(card["title"], className="card-title text-white"),
                    html.P(card["description"], className="card-text"),
                ]
            ),
            className="gallery-card",
            style={"textDecoration": "none"},
        ),
        xs=12,
        sm=6,
        md=4,
        lg=3,
        className="mb-4",
        style={"cursor": "pointer"},
    )


def layout():
    return html.Div(
        [
            html.Div(
                [
                    html.H2("Interactive GUI Gallery"),
                    html.P(
                        "Explore a collection of interactive components built with Dash",
                        className="text-muted",
                    ),
                ],
                className="page-header text-center",
            ),
            dbc.Row(
                [
                    dbc.Col(
                        dbc.Card(
                            dbc.CardBody(
                                html.A(
                                    [
                                        html.Span(
                                            html.I(className=card["icon"]),
                                            className="card-icon",
                                            style={"color": card["color"]},
                                        ),
                                        html.H5(
                                            card["title"],
                                            className="card-title text-white",
                                        ),
                                        html.P(
                                            card["description"], className="card-text"
                                        ),
                                    ],
                                    href=card["href"],
                                    style={
                                        "textDecoration": "none",
                                        "color": "inherit",
                                    },
                                )
                            ),
                            className="gallery-card",
                        ),
                        xs=12,
                        sm=6,
                        md=4,
                        lg=3,
                        className="mb-4",
                    )
                    for card in cards_data
                ]
            ),
        ]
    )
