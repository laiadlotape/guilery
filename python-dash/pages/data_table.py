import dash
from dash import html, dcc, callback, Input, Output, State, dash_table
import dash_bootstrap_components as dbc
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

dash.register_page(__name__, path="/data-table", name="Data Table")


def generate_sample_data(n=120):
    rng = np.random.default_rng(42)

    first_names = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda",
                   "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
                   "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Lisa", "Daniel", "Nancy",
                   "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra"]
    last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
                  "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson",
                  "Thomas", "Taylor", "Moore", "Jackson", "Martin"]
    departments = ["Engineering", "Marketing", "Sales", "HR", "Finance", "Operations", "Design", "Product"]
    roles = ["Junior Developer", "Senior Developer", "Manager", "Analyst", "Lead", "Director",
             "Coordinator", "Specialist", "Architect", "Intern"]

    data = []
    for i in range(n):
        first = rng.choice(first_names)
        last = rng.choice(last_names)
        dept = rng.choice(departments)
        role = rng.choice(roles)
        salary = int(rng.normal(75000, 25000))
        salary = max(35000, min(salary, 180000))
        hire_date = datetime(2018, 1, 1) + timedelta(days=int(rng.integers(0, 2200)))

        data.append({
            "ID": i + 1,
            "Name": f"{first} {last}",
            "Email": f"{first.lower()}.{last.lower()}@company.com",
            "Role": role,
            "Department": dept,
            "Salary": salary,
            "Hire Date": hire_date.strftime("%Y-%m-%d"),
        })
    return pd.DataFrame(data)


df = generate_sample_data()

DEPT_COLORS = {
    "Engineering": "#667eea",
    "Marketing": "#f093fb",
    "Sales": "#43e97b",
    "HR": "#fa709a",
    "Finance": "#f6d365",
    "Operations": "#4facfe",
    "Design": "#a18cd1",
    "Product": "#84fab0",
}


def layout():
    return html.Div([
        html.Div([
            html.H2("Data Table"),
            html.P("Full-featured DataTable with sorting, filtering, and conditional formatting",
                   className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            dbc.Col([
                dbc.Button([html.I(className="fa-solid fa-file-csv me-2"), "Export to CSV"],
                          id="export-csv-btn", color="success", size="sm", className="me-2"),
                html.Span(id="row-count",
                         style={"color": "#a0a0b0", "fontSize": "0.9rem", "lineHeight": "32px"}),
            ], className="mb-3 d-flex align-items-center"),
        ]),

        dash_table.DataTable(
            id="main-data-table",
            columns=[
                {"name": "ID", "id": "ID", "type": "numeric"},
                {"name": "Name", "id": "Name", "type": "text"},
                {"name": "Email", "id": "Email", "type": "text"},
                {"name": "Role", "id": "Role", "type": "text"},
                {"name": "Department", "id": "Department", "type": "text"},
                {"name": "Salary", "id": "Salary", "type": "numeric",
                 "format": dash_table.FormatTemplate.money(0)},
                {"name": "Hire Date", "id": "Hire Date", "type": "text"},
            ],
            data=df.to_dict("records"),
            page_size=15,
            page_action="native",
            sort_action="native",
            sort_mode="multi",
            filter_action="native",
            row_selectable="multi",
            selected_rows=[],
            style_table={"overflowX": "auto"},
            style_header={
                "backgroundColor": "#0f3460",
                "color": "#e0e0e0",
                "fontWeight": "bold",
                "border": "1px solid rgba(255,255,255,0.1)",
                "textAlign": "left",
            },
            style_cell={
                "backgroundColor": "#16213e",
                "color": "#e0e0e0",
                "border": "1px solid rgba(255,255,255,0.06)",
                "textAlign": "left",
                "padding": "10px 12px",
                "fontSize": "0.9rem",
                "minWidth": "100px",
            },
            style_filter={
                "backgroundColor": "#1a1a2e",
                "color": "#e0e0e0",
                "border": "1px solid rgba(255,255,255,0.1)",
            },
            style_data_conditional=[
                # Highlight high salary
                {
                    "if": {
                        "filter_query": "{Salary} > 120000",
                        "column_id": "Salary",
                    },
                    "backgroundColor": "rgba(46, 204, 113, 0.2)",
                    "color": "#2ecc71",
                    "fontWeight": "bold",
                },
                # Highlight low salary
                {
                    "if": {
                        "filter_query": "{Salary} < 45000",
                        "column_id": "Salary",
                    },
                    "backgroundColor": "rgba(231, 76, 60, 0.2)",
                    "color": "#e74c3c",
                },
                # Department colors
                *[
                    {
                        "if": {
                            "filter_query": f'{{Department}} = "{dept}"',
                            "column_id": "Department",
                        },
                        "color": color,
                        "fontWeight": "600",
                    }
                    for dept, color in DEPT_COLORS.items()
                ],
                # Selected row highlight
                {
                    "if": {"state": "selected"},
                    "backgroundColor": "rgba(102, 126, 234, 0.2)",
                    "border": "1px solid #667eea",
                },
                # Hover
                {
                    "if": {"state": "active"},
                    "backgroundColor": "rgba(102, 126, 234, 0.1)",
                    "border": "1px solid rgba(102, 126, 234, 0.3)",
                },
            ],
        ),

        dcc.Download(id="download-csv"),

        dbc.Row([
            dbc.Col([
                html.Div(id="selected-rows-info", className="mt-3",
                         style={"color": "#a0a0b0", "fontSize": "0.9rem"}),
            ]),
        ]),
    ])


@callback(
    Output("download-csv", "data"),
    Input("export-csv-btn", "n_clicks"),
    State("main-data-table", "derived_virtual_data"),
    prevent_initial_call=True,
)
def export_csv(n, rows):
    if rows is None:
        rows = df.to_dict("records")
    export_df = pd.DataFrame(rows)
    return dcc.send_data_frame(export_df.to_csv, "data_export.csv", index=False)


@callback(
    Output("row-count", "children"),
    Input("main-data-table", "derived_virtual_data"),
)
def update_row_count(rows):
    n = len(rows) if rows else len(df)
    return f"Showing {n} of {len(df)} rows"


@callback(
    Output("selected-rows-info", "children"),
    Input("main-data-table", "selected_rows"),
    State("main-data-table", "derived_virtual_data"),
)
def show_selected(selected_rows, rows):
    if not selected_rows:
        return "No rows selected"
    data = rows or df.to_dict("records")
    selected = [data[i] for i in selected_rows if i < len(data)]
    names = [r["Name"] for r in selected]
    return f"Selected {len(selected)} row(s): {', '.join(names)}"
