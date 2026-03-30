import dash
from dash import html, dcc, callback, Input, Output
import dash_bootstrap_components as dbc

dash.register_page(__name__, path="/animations", name="Animations")


def layout():
    return html.Div([
        html.Div([
            html.H2("Animations"),
            html.P("CSS animations integrated with Dash components", className="text-muted"),
        ], className="page-header"),

        # Shimmer text
        dbc.Row([
            dbc.Col([
                html.Div("Shimmer Effect", className="shimmer-text text-center mb-4"),
            ]),
        ]),

        # Spinners
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Ring Spinner", className="mb-3"),
                    html.Div(className="spinner-ring mx-auto"),
                ]), className="gallery-card text-center"),
            ], md=4, className="mb-4"),

            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Dot Spinner", className="mb-3"),
                    html.Div([
                        html.Span(), html.Span(), html.Span(),
                    ], className="spinner-dots justify-content-center"),
                ]), className="gallery-card text-center"),
            ], md=4, className="mb-4"),

            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Bootstrap Spinner", className="mb-3"),
                    dbc.Spinner(color="info", spinner_style={"width": "3rem", "height": "3rem"}),
                ]), className="gallery-card text-center"),
            ], md=4, className="mb-4"),
        ]),

        # Animated counters
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Animated Counters", className="mb-3"),
                    dbc.Row([
                        dbc.Col([
                            html.Div(id="counter-1", className="counter-value", children="0"),
                            html.P("Users", className="text-muted"),
                        ], className="text-center"),
                        dbc.Col([
                            html.Div(id="counter-2", className="counter-value", children="0"),
                            html.P("Revenue ($)", className="text-muted"),
                        ], className="text-center"),
                        dbc.Col([
                            html.Div(id="counter-3", className="counter-value", children="0"),
                            html.P("Orders", className="text-muted"),
                        ], className="text-center"),
                    ]),
                    dcc.Interval(id="counter-interval", interval=100, n_intervals=0, max_intervals=50),
                ]), className="gallery-card"),
            ], className="mb-4"),
        ]),

        # Progress bars
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Animated Progress Bars", className="mb-3"),
                    html.Div(id="progress-container", children=[
                        html.P("Project Alpha", className="mb-1"),
                        dbc.Progress(value=0, id="progress-1", className="mb-3 animated-progress",
                                     color="info", style={"height": "20px"}),
                        html.P("Project Beta", className="mb-1"),
                        dbc.Progress(value=0, id="progress-2", className="mb-3 animated-progress",
                                     color="success", style={"height": "20px"}),
                        html.P("Project Gamma", className="mb-1"),
                        dbc.Progress(value=0, id="progress-3", className="mb-3 animated-progress",
                                     color="warning", style={"height": "20px"}),
                    ]),
                    dbc.Button("Animate Progress", id="animate-progress-btn", color="primary", size="sm"),
                    dcc.Interval(id="progress-interval", interval=80, n_intervals=0, disabled=True, max_intervals=50),
                    dcc.Store(id="progress-running", data=False),
                ]), className="gallery-card"),
            ], className="mb-4"),
        ]),

        # Pulsing / breathing elements
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Pulse Animation", className="mb-3"),
                    html.Div(
                        html.I(className="fa-solid fa-heart", style={"fontSize": "3rem", "color": "#e74c3c"}),
                        className="pulse-element text-center",
                    ),
                ]), className="gallery-card text-center"),
            ], md=4, className="mb-4"),

            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Breathe Animation", className="mb-3"),
                    html.Div(
                        style={
                            "width": "80px", "height": "80px", "borderRadius": "50%",
                            "background": "linear-gradient(135deg, #667eea, #764ba2)",
                            "margin": "0 auto",
                        },
                        className="breathe-element",
                    ),
                ]), className="gallery-card text-center"),
            ], md=4, className="mb-4"),

            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Bounce Animation", className="mb-3"),
                    html.Div(
                        html.I(className="fa-solid fa-basketball", style={"fontSize": "3rem", "color": "#f39c12"}),
                        style={"animation": "bounce 2s infinite"},
                        className="text-center",
                    ),
                ]), className="gallery-card text-center"),
            ], md=4, className="mb-4"),
        ]),

        # SVG Path Animation
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("SVG Path Animation", className="mb-3"),
                    html.Div(
                        html.Div(
                            id="svg-animation-container",
                            children=html.Img(src="", style={"display": "none"}),
                        ),
                    ),
                    # Inline SVG via dangerously_allow_html is not available, so we use a workaround
                    dcc.Graph(
                        id="svg-path-graph",
                        figure={
                            "data": [{
                                "type": "scatter",
                                "x": [0, 1, 2, 3, 4, 5, 6],
                                "y": [0, 3, 1, 4, 2, 5, 3],
                                "mode": "lines",
                                "line": {"color": "#667eea", "width": 3, "shape": "spline"},
                                "fill": "none",
                            }],
                            "layout": {
                                "template": "plotly_dark",
                                "paper_bgcolor": "rgba(0,0,0,0)",
                                "plot_bgcolor": "rgba(0,0,0,0)",
                                "height": 200,
                                "margin": {"l": 30, "r": 30, "t": 10, "b": 30},
                                "xaxis": {"showgrid": False},
                                "yaxis": {"showgrid": False},
                            },
                        },
                        config={"displayModeBar": False},
                    ),
                ]), className="gallery-card"),
            ], className="mb-4"),
        ]),

        # Transition demo
        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("State Transition Demo", className="mb-3"),
                    html.Div(
                        id="transition-box",
                        style={
                            "width": "100px", "height": "100px",
                            "background": "linear-gradient(135deg, #667eea, #764ba2)",
                            "borderRadius": "12px", "margin": "0 auto",
                            "transition": "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
                        },
                    ),
                    dbc.Button("Toggle State", id="transition-btn", color="primary", size="sm", className="mt-3"),
                    dcc.Store(id="transition-state", data=False),
                ]), className="gallery-card text-center"),
            ], md=6, className="mb-4"),

            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H5("Loading States", className="mb-3"),
                    dbc.Button("Load Data", id="loading-btn", color="info", size="sm"),
                    dcc.Loading(
                        id="loading-output",
                        type="circle",
                        children=html.Div(id="loading-result", className="mt-3"),
                    ),
                ]), className="gallery-card text-center"),
            ], md=6, className="mb-4"),
        ]),
    ])


@callback(
    Output("counter-1", "children"),
    Output("counter-2", "children"),
    Output("counter-3", "children"),
    Input("counter-interval", "n_intervals"),
)
def update_counters(n):
    target1, target2, target3 = 1247, 58340, 892
    frac = min(n / 50, 1.0)
    return (
        f"{int(target1 * frac):,}",
        f"{int(target2 * frac):,}",
        f"{int(target3 * frac):,}",
    )


@callback(
    Output("progress-interval", "disabled"),
    Output("progress-interval", "n_intervals"),
    Input("animate-progress-btn", "n_clicks"),
    prevent_initial_call=True,
)
def start_progress(n):
    return False, 0


@callback(
    Output("progress-1", "value"),
    Output("progress-1", "label"),
    Output("progress-2", "value"),
    Output("progress-2", "label"),
    Output("progress-3", "value"),
    Output("progress-3", "label"),
    Input("progress-interval", "n_intervals"),
)
def update_progress(n):
    t1 = min(int(n * 1.8), 90)
    t2 = min(int(n * 1.4), 70)
    t3 = min(int(n * 1.0), 50)
    return t1, f"{t1}%", t2, f"{t2}%", t3, f"{t3}%"


@callback(
    Output("transition-box", "style"),
    Output("transition-state", "data"),
    Input("transition-btn", "n_clicks"),
    State("transition-state", "data"),
    prevent_initial_call=True,
)
def toggle_transition(n, current):
    new_state = not current
    if new_state:
        style = {
            "width": "200px", "height": "60px",
            "background": "linear-gradient(135deg, #f093fb, #f5576c)",
            "borderRadius": "30px", "margin": "0 auto",
            "transition": "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
            "boxShadow": "0 0 30px rgba(245, 87, 108, 0.5)",
        }
    else:
        style = {
            "width": "100px", "height": "100px",
            "background": "linear-gradient(135deg, #667eea, #764ba2)",
            "borderRadius": "12px", "margin": "0 auto",
            "transition": "all 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        }
    return style, new_state


@callback(
    Output("loading-result", "children"),
    Input("loading-btn", "n_clicks"),
    prevent_initial_call=True,
)
def simulate_loading(n):
    import time
    time.sleep(2)
    return dbc.Alert("Data loaded successfully!", color="success")
