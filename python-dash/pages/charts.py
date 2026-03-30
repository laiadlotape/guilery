import dash
from dash import html, dcc, callback, Input, Output
import dash_bootstrap_components as dbc
import plotly.graph_objects as go
import plotly.express as px
import numpy as np
import pandas as pd

dash.register_page(__name__, path="/charts", name="Charts")


def generate_data(seed=42):
    rng = np.random.default_rng(seed)
    x = np.arange(1, 13)
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    return {
        "months": months,
        "x": x,
        "line_a": rng.integers(20, 100, 12).tolist(),
        "line_b": rng.integers(30, 90, 12).tolist(),
        "line_c": rng.integers(10, 70, 12).tolist(),
        "bar_prod": rng.integers(50, 200, 6).tolist(),
        "bar_serv": rng.integers(30, 150, 6).tolist(),
        "bar_cats": ["Electronics", "Clothing", "Food", "Books", "Sports", "Home"],
        "pie_vals": rng.integers(10, 50, 5).tolist(),
        "pie_labels": ["Chrome", "Firefox", "Safari", "Edge", "Other"],
        "scatter_x": rng.normal(50, 15, 60).tolist(),
        "scatter_y": rng.normal(50, 15, 60).tolist(),
        "scatter_size": rng.integers(5, 30, 60).tolist(),
        "scatter_color": rng.normal(0, 1, 60).tolist(),
        "area_a": np.cumsum(rng.integers(1, 10, 12)).tolist(),
        "area_b": np.cumsum(rng.integers(1, 8, 12)).tolist(),
        "heat": rng.integers(0, 100, (7, 12)).tolist(),
    }


template = "plotly_dark"
bg_color = "rgba(0,0,0,0)"


def make_line_chart(d):
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=d["months"], y=d["line_a"], name="Product A", mode="lines+markers"))
    fig.add_trace(go.Scatter(x=d["months"], y=d["line_b"], name="Product B", mode="lines+markers"))
    fig.add_trace(go.Scatter(x=d["months"], y=d["line_c"], name="Product C", mode="lines+markers"))
    fig.update_layout(template=template, paper_bgcolor=bg_color, plot_bgcolor=bg_color,
                      title="Monthly Sales Trends", xaxis_title="Month", yaxis_title="Sales")
    return fig


def make_bar_chart(d, stacked=False):
    fig = go.Figure()
    fig.add_trace(go.Bar(x=d["bar_cats"], y=d["bar_prod"], name="Products"))
    fig.add_trace(go.Bar(x=d["bar_cats"], y=d["bar_serv"], name="Services"))
    barmode = "stack" if stacked else "group"
    fig.update_layout(template=template, paper_bgcolor=bg_color, plot_bgcolor=bg_color,
                      title=f"Revenue by Category ({'Stacked' if stacked else 'Grouped'})",
                      barmode=barmode)
    return fig


def make_pie_chart(d):
    fig = go.Figure(go.Pie(labels=d["pie_labels"], values=d["pie_vals"], hole=0.4))
    fig.update_layout(template=template, paper_bgcolor=bg_color, title="Browser Market Share")
    return fig


def make_scatter_chart(d):
    fig = go.Figure(go.Scatter(
        x=d["scatter_x"], y=d["scatter_y"], mode="markers",
        marker=dict(size=d["scatter_size"], color=d["scatter_color"],
                    colorscale="Viridis", showscale=True),
    ))
    fig.update_layout(template=template, paper_bgcolor=bg_color, plot_bgcolor=bg_color,
                      title="Scatter Plot with Size and Color", xaxis_title="X", yaxis_title="Y")
    return fig


def make_area_chart(d):
    fig = go.Figure()
    fig.add_trace(go.Scatter(x=d["months"], y=d["area_a"], fill="tozeroy", name="Region A"))
    fig.add_trace(go.Scatter(x=d["months"], y=d["area_b"], fill="tozeroy", name="Region B"))
    fig.update_layout(template=template, paper_bgcolor=bg_color, plot_bgcolor=bg_color,
                      title="Cumulative Growth by Region")
    return fig


def make_heatmap(d):
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
              "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    fig = go.Figure(go.Heatmap(z=d["heat"], x=months, y=days, colorscale="Plasma"))
    fig.update_layout(template=template, paper_bgcolor=bg_color, plot_bgcolor=bg_color,
                      title="Activity Heatmap")
    return fig


def layout():
    return html.Div([
        html.Div([
            html.H2("Charts"),
            html.P("Interactive Plotly charts with data randomization", className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            dbc.Col([
                dbc.Button([html.I(className="fa-solid fa-shuffle me-2"), "Randomize Data"],
                           id="randomize-btn", color="primary", className="me-2"),
                dbc.Checklist(
                    id="bar-stack-toggle",
                    options=[{"label": " Stacked Bars", "value": "stacked"}],
                    value=[], inline=True, className="d-inline-block ms-3",
                    switch=True,
                ),
            ], className="mb-3"),
        ]),

        dcc.Store(id="chart-seed", data=42),

        dbc.Tabs([
            dbc.Tab(dcc.Graph(id="line-chart"), label="Line Chart", tab_id="line"),
            dbc.Tab(dcc.Graph(id="bar-chart"), label="Bar Chart", tab_id="bar"),
            dbc.Tab(dcc.Graph(id="pie-chart"), label="Pie Chart", tab_id="pie"),
            dbc.Tab(dcc.Graph(id="scatter-chart"), label="Scatter Plot", tab_id="scatter"),
            dbc.Tab(dcc.Graph(id="area-chart"), label="Area Chart", tab_id="area"),
            dbc.Tab(dcc.Graph(id="heatmap-chart"), label="Heatmap", tab_id="heat"),
        ], active_tab="line"),
    ])


@callback(
    Output("chart-seed", "data"),
    Input("randomize-btn", "n_clicks"),
    prevent_initial_call=True,
)
def randomize(n):
    return np.random.randint(0, 100000)


@callback(
    Output("line-chart", "figure"),
    Output("bar-chart", "figure"),
    Output("pie-chart", "figure"),
    Output("scatter-chart", "figure"),
    Output("area-chart", "figure"),
    Output("heatmap-chart", "figure"),
    Input("chart-seed", "data"),
    Input("bar-stack-toggle", "value"),
)
def update_charts(seed, stack_val):
    d = generate_data(seed)
    stacked = "stacked" in (stack_val or [])
    return (
        make_line_chart(d),
        make_bar_chart(d, stacked),
        make_pie_chart(d),
        make_scatter_chart(d),
        make_area_chart(d),
        make_heatmap(d),
    )
