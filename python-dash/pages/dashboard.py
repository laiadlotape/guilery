import dash
from dash import html, dcc, callback, Input, Output
import dash_bootstrap_components as dbc
import plotly.graph_objects as go
import numpy as np
from datetime import datetime, timedelta

dash.register_page(__name__, path="/dashboard", name="Dashboard")

template = "plotly_dark"
bg_color = "rgba(0,0,0,0)"


def generate_kpi_data(seed):
    rng = np.random.default_rng(seed)
    return {
        "users": int(rng.integers(10000, 50000)),
        "revenue": int(rng.integers(100000, 500000)),
        "orders": int(rng.integers(500, 5000)),
        "growth": round(float(rng.uniform(2, 25)), 1),
    }


def generate_trend_data(seed):
    rng = np.random.default_rng(seed)
    days = 30
    dates = [(datetime.now() - timedelta(days=days - i)).strftime("%Y-%m-%d") for i in range(days)]
    values = np.cumsum(rng.integers(-5, 15, days)) + 100
    return dates, values.tolist()


def generate_pie_data(seed):
    rng = np.random.default_rng(seed)
    labels = ["Electronics", "Clothing", "Food", "Books", "Sports"]
    values = rng.integers(10, 60, len(labels)).tolist()
    return labels, values


def generate_activity(seed):
    rng = np.random.default_rng(seed)
    actions = ["Placed order", "Signed up", "Left review", "Updated profile",
               "Made payment", "Submitted ticket", "Downloaded report"]
    users = ["Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry"]
    items = []
    for i in range(8):
        minutes_ago = int(rng.integers(1, 120))
        items.append({
            "user": rng.choice(users),
            "action": rng.choice(actions),
            "time": f"{minutes_ago}m ago",
        })
    return items


def layout():
    return html.Div([
        html.Div([
            html.H2("Dashboard"),
            html.P("Live KPI dashboard with simulated data updates", className="text-muted"),
        ], className="page-header"),

        dcc.Store(id="dashboard-seed", data=42),
        dcc.Interval(id="dashboard-interval", interval=5000, n_intervals=0),

        # KPI Cards
        html.Div(id="kpi-cards"),

        dbc.Row([
            # Trend chart
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Revenue Trend (30 days)"),
                    dcc.Graph(id="trend-chart", config={"displayModeBar": False}),
                ]), className="gallery-card"),
            ], md=8, className="mb-4"),

            # Pie chart
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Category Distribution"),
                    dcc.Graph(id="pie-chart-dash", config={"displayModeBar": False}),
                ]), className="gallery-card"),
            ], md=4, className="mb-4"),
        ]),

        # Activity table
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Recent Activity"),
                    html.Div(id="activity-table"),
                ]), className="gallery-card"),
            ], className="mb-4"),
        ]),
    ])


@callback(
    Output("dashboard-seed", "data"),
    Input("dashboard-interval", "n_intervals"),
)
def update_seed(n):
    return n + 42


@callback(
    Output("kpi-cards", "children"),
    Output("trend-chart", "figure"),
    Output("pie-chart-dash", "figure"),
    Output("activity-table", "children"),
    Input("dashboard-seed", "data"),
)
def update_dashboard(seed):
    kpi = generate_kpi_data(seed)

    kpi_cards = dbc.Row([
        dbc.Col(html.Div([
            html.Div(html.I(className="fa-solid fa-users", style={"fontSize": "1.5rem", "color": "#667eea"})),
            html.Div(f"{kpi['users']:,}", className="kpi-value", style={"color": "#667eea"}),
            html.Div("Total Users", className="kpi-label"),
        ], className="kpi-card"), md=3, className="mb-4"),

        dbc.Col(html.Div([
            html.Div(html.I(className="fa-solid fa-dollar-sign", style={"fontSize": "1.5rem", "color": "#43e97b"})),
            html.Div(f"${kpi['revenue']:,}", className="kpi-value", style={"color": "#43e97b"}),
            html.Div("Revenue", className="kpi-label"),
        ], className="kpi-card"), md=3, className="mb-4"),

        dbc.Col(html.Div([
            html.Div(html.I(className="fa-solid fa-shopping-cart", style={"fontSize": "1.5rem", "color": "#f093fb"})),
            html.Div(f"{kpi['orders']:,}", className="kpi-value", style={"color": "#f093fb"}),
            html.Div("Orders", className="kpi-label"),
        ], className="kpi-card"), md=3, className="mb-4"),

        dbc.Col(html.Div([
            html.Div(html.I(className="fa-solid fa-arrow-trend-up", style={"fontSize": "1.5rem", "color": "#4facfe"})),
            html.Div(f"{kpi['growth']}%", className="kpi-value", style={"color": "#4facfe"}),
            html.Div("Growth", className="kpi-label"),
        ], className="kpi-card"), md=3, className="mb-4"),
    ], className="mb-2")

    # Trend chart
    dates, values = generate_trend_data(seed)
    trend_fig = go.Figure()
    trend_fig.add_trace(go.Scatter(
        x=dates, y=values, mode="lines+markers",
        line=dict(color="#667eea", width=2),
        fill="tozeroy", fillcolor="rgba(102, 126, 234, 0.1)",
    ))
    trend_fig.update_layout(
        template=template, paper_bgcolor=bg_color, plot_bgcolor=bg_color,
        height=300, margin=dict(l=40, r=20, t=20, b=40),
        xaxis=dict(showgrid=False), yaxis=dict(showgrid=True, gridcolor="rgba(255,255,255,0.05)"),
    )

    # Pie chart
    labels, values = generate_pie_data(seed)
    pie_fig = go.Figure(go.Pie(
        labels=labels, values=values, hole=0.5,
        marker=dict(colors=["#667eea", "#f093fb", "#43e97b", "#fa709a", "#f6d365"]),
    ))
    pie_fig.update_layout(
        template=template, paper_bgcolor=bg_color,
        height=300, margin=dict(l=20, r=20, t=20, b=20),
        legend=dict(font=dict(size=10)),
    )

    # Activity table
    activities = generate_activity(seed)
    activity_rows = [
        html.Tr([
            html.Td(html.Span([
                html.I(className="fa-solid fa-user-circle me-2", style={"color": "#667eea"}),
                a["user"],
            ]), style={"padding": "8px 12px"}),
            html.Td(a["action"], style={"padding": "8px 12px", "color": "#a0a0b0"}),
            html.Td(a["time"], style={"padding": "8px 12px", "color": "#666", "fontSize": "0.85rem"}),
        ])
        for a in activities
    ]
    activity = dbc.Table(
        [html.Tbody(activity_rows)],
        bordered=False, hover=True, responsive=True, className="mb-0",
        style={"color": "#e0e0e0"},
    )

    return kpi_cards, trend_fig, pie_fig, activity
