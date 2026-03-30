import dash
from dash import html, dcc, callback, Input, Output, State
import dash_bootstrap_components as dbc

dash.register_page(__name__, path="/timeline", name="Timeline")

CATEGORY_COLORS = {
    "Work": "#667eea",
    "Personal": "#43e97b",
    "Education": "#f093fb",
    "Health": "#fa709a",
    "Travel": "#4facfe",
}

INITIAL_EVENTS = [
    {"date": "2024-01-15", "title": "Project Kickoff", "desc": "Started the new web platform project with the team.", "category": "Work"},
    {"date": "2024-02-20", "title": "Python Course", "desc": "Completed advanced Python certification.", "category": "Education"},
    {"date": "2024-03-10", "title": "Marathon Training", "desc": "Began training for the spring marathon.", "category": "Health"},
    {"date": "2024-04-05", "title": "Conference Talk", "desc": "Presented at PyCon on async patterns.", "category": "Work"},
    {"date": "2024-05-18", "title": "Japan Trip", "desc": "Two-week trip to Tokyo and Kyoto.", "category": "Travel"},
    {"date": "2024-06-22", "title": "Birthday Party", "desc": "Celebrated 30th birthday with friends and family.", "category": "Personal"},
    {"date": "2024-07-30", "title": "Product Launch", "desc": "Successfully launched v2.0 of the platform.", "category": "Work"},
    {"date": "2024-08-15", "title": "ML Workshop", "desc": "Attended a 3-day machine learning workshop.", "category": "Education"},
]


def render_timeline_item(event, idx):
    color = CATEGORY_COLORS.get(event["category"], "#888")
    return html.Div([
        html.Div(style={"backgroundColor": color}, className="timeline-dot"),
        html.Div([
            html.Div(event["date"], className="timeline-date"),
            html.Div([
                html.Span(event["title"], className="timeline-title me-2"),
                dbc.Badge(event["category"], style={"backgroundColor": color}, className="ms-1"),
            ]),
            html.Div(event["desc"], className="timeline-desc"),
        ], className="timeline-content"),
    ], className="timeline-item", style={"animationDelay": f"{idx * 0.1}s"})


def layout():
    return html.Div([
        html.Div([
            html.H2("Timeline"),
            html.P("Vertical event timeline with color-coded categories", className="text-muted"),
        ], className="page-header"),

        dcc.Store(id="timeline-store", data=INITIAL_EVENTS),

        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Add Event", className="mb-3"),
                    dbc.Label("Date"),
                    dbc.Input(id="event-date", type="date", className="mb-2 bg-dark text-white border-secondary"),
                    dbc.Label("Title"),
                    dbc.Input(id="event-title", placeholder="Event title",
                              className="mb-2 bg-dark text-white border-secondary"),
                    dbc.Label("Description"),
                    dbc.Textarea(id="event-desc", placeholder="Event description",
                                 className="mb-2 bg-dark text-white border-secondary"),
                    dbc.Label("Category"),
                    dcc.Dropdown(
                        id="event-category",
                        options=[{"label": c, "value": c} for c in CATEGORY_COLORS],
                        value="Work",
                        clearable=False,
                        style={"color": "#000"},
                        className="mb-3",
                    ),
                    dbc.Button([html.I(className="fa-solid fa-plus me-2"), "Add Event"],
                              id="add-event-btn", color="primary", className="w-100"),
                ]), className="gallery-card"),

                html.Div(className="mt-3"),
                html.H6("Legend", className="mt-3"),
                html.Div([
                    html.Div([
                        html.Span(style={
                            "display": "inline-block", "width": "12px", "height": "12px",
                            "borderRadius": "50%", "backgroundColor": color, "marginRight": "8px",
                        }),
                        html.Span(cat, style={"fontSize": "0.85rem"}),
                    ], className="mb-1")
                    for cat, color in CATEGORY_COLORS.items()
                ]),
            ], md=3),

            dbc.Col([
                html.Div(id="timeline-display", className="timeline"),
            ], md=9),
        ]),
    ])


@callback(
    Output("timeline-store", "data"),
    Input("add-event-btn", "n_clicks"),
    State("event-date", "value"),
    State("event-title", "value"),
    State("event-desc", "value"),
    State("event-category", "value"),
    State("timeline-store", "data"),
    prevent_initial_call=True,
)
def add_event(n, date, title, desc, category, events):
    if not title or not title.strip() or not date:
        return events
    events.append({
        "date": date,
        "title": title.strip(),
        "desc": (desc or "").strip() or "No description",
        "category": category,
    })
    events.sort(key=lambda e: e["date"])
    return events


@callback(
    Output("timeline-display", "children"),
    Input("timeline-store", "data"),
)
def render_timeline(events):
    return [render_timeline_item(e, i) for i, e in enumerate(events)]
