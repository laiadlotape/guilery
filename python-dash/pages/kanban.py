import dash
from dash import html, dcc, callback, Input, Output, State, ALL, MATCH
import dash_bootstrap_components as dbc
import json

dash.register_page(__name__, path="/kanban", name="Kanban Board")

INITIAL_CARDS = {
    "todo": [
        {"id": "c1", "title": "Design mockups", "desc": "Create wireframes for new features", "priority": "High"},
        {"id": "c2", "title": "Write tests", "desc": "Add unit tests for auth module", "priority": "Medium"},
        {"id": "c3", "title": "Update docs", "desc": "Document API endpoints", "priority": "Low"},
    ],
    "progress": [
        {"id": "c4", "title": "Backend API", "desc": "Implement REST endpoints", "priority": "High"},
        {"id": "c5", "title": "Database migration", "desc": "Migrate to PostgreSQL", "priority": "Medium"},
    ],
    "done": [
        {"id": "c6", "title": "Setup CI/CD", "desc": "Configure GitHub Actions", "priority": "Low"},
    ],
}

PRIORITY_COLORS = {"High": "danger", "Medium": "warning", "Low": "success"}
COLUMN_NAMES = {"todo": "To Do", "progress": "In Progress", "done": "Done"}
COLUMN_ICONS = {"todo": "fa-list", "progress": "fa-spinner", "done": "fa-check-circle"}

card_counter = {"value": 7}


def render_kanban_card(card, col):
    other_cols = [c for c in ["todo", "progress", "done"] if c != col]
    return html.Div([
        html.Div([
            html.Div([
                html.Strong(card["title"], style={"fontSize": "0.95rem"}),
                dbc.Badge(card["priority"], color=PRIORITY_COLORS[card["priority"]],
                          className="ms-2", style={"fontSize": "0.7rem"}),
            ], className="d-flex align-items-center mb-1"),
            html.P(card["desc"], style={"fontSize": "0.85rem", "color": "#a0a0b0", "marginBottom": "8px"}),
            html.Div([
                dcc.Dropdown(
                    id={"type": "move-card", "card": card["id"], "col": col},
                    options=[{"label": f"Move to {COLUMN_NAMES[c]}", "value": c} for c in other_cols],
                    placeholder="Move...",
                    style={"width": "150px", "fontSize": "0.8rem"},
                    className="d-inline-block",
                ),
                dbc.Button(
                    html.I(className="fa-solid fa-trash-can"),
                    id={"type": "delete-card", "card": card["id"], "col": col},
                    color="danger", size="sm", outline=True, className="ms-2",
                ),
            ], className="d-flex align-items-center"),
        ]),
    ], className="kanban-card")


def render_column(col_id, cards):
    return dbc.Col([
        html.Div([
            html.Div([
                html.I(className=f"fa-solid {COLUMN_ICONS[col_id]} me-2"),
                f"{COLUMN_NAMES[col_id]} ({len(cards)})",
            ], className="kanban-column-header"),
            html.Div([render_kanban_card(c, col_id) for c in cards], id=f"kanban-{col_id}-cards"),
        ], className="kanban-column"),
    ], md=4, className="mb-4")


def layout():
    return html.Div([
        html.Div([
            html.H2("Kanban Board"),
            html.P("Task management board with priorities", className="text-muted"),
        ], className="page-header"),

        dcc.Store(id="kanban-store", data=INITIAL_CARDS),

        dbc.Row([
            dbc.Col([
                dbc.Button([html.I(className="fa-solid fa-plus me-2"), "Add Card"],
                          id="open-add-modal", color="primary", className="mb-3"),
            ]),
        ]),

        html.Div(id="kanban-board"),

        dbc.Modal([
            dbc.ModalHeader("Add New Card"),
            dbc.ModalBody([
                dbc.Label("Title"),
                dbc.Input(id="new-card-title", placeholder="Card title", className="mb-3"),
                dbc.Label("Description"),
                dbc.Textarea(id="new-card-desc", placeholder="Card description", className="mb-3"),
                dbc.Label("Priority"),
                dcc.Dropdown(
                    id="new-card-priority",
                    options=[
                        {"label": "High", "value": "High"},
                        {"label": "Medium", "value": "Medium"},
                        {"label": "Low", "value": "Low"},
                    ],
                    value="Medium",
                    clearable=False,
                    style={"color": "#000"},
                    className="mb-3",
                ),
                dbc.Label("Column"),
                dcc.Dropdown(
                    id="new-card-column",
                    options=[{"label": COLUMN_NAMES[c], "value": c} for c in COLUMN_NAMES],
                    value="todo",
                    clearable=False,
                    style={"color": "#000"},
                ),
            ]),
            dbc.ModalFooter([
                dbc.Button("Add", id="add-card-btn", color="primary"),
                dbc.Button("Cancel", id="cancel-add-btn", color="secondary"),
            ]),
        ], id="add-card-modal", is_open=False),
    ])


@callback(
    Output("add-card-modal", "is_open"),
    Input("open-add-modal", "n_clicks"),
    Input("cancel-add-btn", "n_clicks"),
    Input("add-card-btn", "n_clicks"),
    State("add-card-modal", "is_open"),
    prevent_initial_call=True,
)
def toggle_modal(n_open, n_cancel, n_add, is_open):
    return not is_open


@callback(
    Output("kanban-store", "data", allow_duplicate=True),
    Input("add-card-btn", "n_clicks"),
    State("new-card-title", "value"),
    State("new-card-desc", "value"),
    State("new-card-priority", "value"),
    State("new-card-column", "value"),
    State("kanban-store", "data"),
    prevent_initial_call=True,
)
def add_card(n, title, desc, priority, column, data):
    if not title or not title.strip():
        return data
    card_counter["value"] += 1
    new_card = {
        "id": f"c{card_counter['value']}",
        "title": title.strip(),
        "desc": (desc or "").strip() or "No description",
        "priority": priority,
    }
    data[column].append(new_card)
    return data


@callback(
    Output("kanban-store", "data", allow_duplicate=True),
    Input({"type": "move-card", "card": ALL, "col": ALL}, "value"),
    State("kanban-store", "data"),
    prevent_initial_call=True,
)
def move_card(values, data):
    ctx = dash.callback_context
    if not ctx.triggered:
        return data

    for i, trig in enumerate(ctx.triggered):
        val = trig["value"]
        if val is None:
            continue
        prop_id = json.loads(trig["prop_id"].rsplit(".", 1)[0])
        card_id = prop_id["card"]
        from_col = prop_id["col"]
        to_col = val

        card = None
        for j, c in enumerate(data[from_col]):
            if c["id"] == card_id:
                card = data[from_col].pop(j)
                break
        if card:
            data[to_col].append(card)

    return data


@callback(
    Output("kanban-store", "data", allow_duplicate=True),
    Input({"type": "delete-card", "card": ALL, "col": ALL}, "n_clicks"),
    State("kanban-store", "data"),
    prevent_initial_call=True,
)
def delete_card(clicks, data):
    ctx = dash.callback_context
    if not ctx.triggered or not any(c for c in clicks if c):
        return data

    for trig in ctx.triggered:
        if not trig["value"]:
            continue
        prop_id = json.loads(trig["prop_id"].rsplit(".", 1)[0])
        card_id = prop_id["card"]
        col = prop_id["col"]
        data[col] = [c for c in data[col] if c["id"] != card_id]

    return data


@callback(
    Output("kanban-board", "children"),
    Input("kanban-store", "data"),
)
def render_board(data):
    return dbc.Row([render_column(col_id, data[col_id]) for col_id in ["todo", "progress", "done"]])
