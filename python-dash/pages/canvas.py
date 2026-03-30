import dash
from dash import html, dcc, callback, Input, Output, State
import dash_bootstrap_components as dbc
import plotly.graph_objects as go

dash.register_page(__name__, path="/canvas", name="Canvas")


def blank_figure():
    fig = go.Figure()
    fig.update_layout(
        template="plotly_dark",
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="#0d1117",
        xaxis=dict(range=[0, 100], showgrid=True, gridcolor="rgba(255,255,255,0.05)",
                   zeroline=False, dtick=10),
        yaxis=dict(range=[0, 100], showgrid=True, gridcolor="rgba(255,255,255,0.05)",
                   zeroline=False, scaleanchor="x", dtick=10),
        height=550,
        margin=dict(l=40, r=20, t=20, b=40),
        dragmode="drawrect",
    )
    return fig


def layout():
    return html.Div([
        html.Div([
            html.H2("Canvas"),
            html.P("Drawing canvas using Plotly shapes", className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            dbc.Col([
                html.Div([
                    html.H6("Drawing Tools", className="mb-3"),
                    dbc.RadioItems(
                        id="draw-tool",
                        options=[
                            {"label": " Rectangle", "value": "drawrect"},
                            {"label": " Circle", "value": "drawcircle"},
                            {"label": " Line", "value": "drawline"},
                            {"label": " Freeform", "value": "drawclosedpath"},
                        ],
                        value="drawrect",
                        className="mb-3",
                    ),
                    html.Hr(),
                    html.H6("Line Color", className="mb-2"),
                    dbc.Input(id="line-color", type="color", value="#667eea",
                              style={"width": "100%", "height": "40px"}),
                    html.H6("Fill Color", className="mt-3 mb-2"),
                    dbc.Input(id="fill-color", type="color", value="#764ba2",
                              style={"width": "100%", "height": "40px"}),
                    html.H6("Fill Opacity", className="mt-3 mb-2"),
                    dcc.Slider(id="fill-opacity", min=0, max=1, step=0.1, value=0.3,
                               marks={0: "0", 0.5: "0.5", 1: "1"}),
                    html.H6("Line Width", className="mt-3 mb-2"),
                    dcc.Slider(id="line-width", min=1, max=8, step=1, value=2,
                               marks={1: "1", 4: "4", 8: "8"}),
                    html.Hr(),
                    dbc.Button([html.I(className="fa-solid fa-eraser me-2"), "Clear Canvas"],
                              id="clear-canvas-btn", color="danger", size="sm", className="w-100 mb-3"),
                    html.Hr(),
                    html.H6("Click Coordinates", className="mb-2"),
                    html.Div(id="coord-display", children="Click on the canvas",
                             style={"color": "#a0a0b0", "fontSize": "0.9rem"}),
                ], className="canvas-toolbar"),
            ], md=3),

            dbc.Col([
                dcc.Graph(
                    id="canvas-graph",
                    figure=blank_figure(),
                    config={
                        "modeBarButtonsToAdd": [
                            "drawline", "drawcircle", "drawrect", "drawclosedpath", "eraseshape",
                        ],
                        "displayModeBar": True,
                    },
                ),
            ], md=9),
        ]),
    ])


@callback(
    Output("canvas-graph", "figure"),
    Input("draw-tool", "value"),
    Input("line-color", "value"),
    Input("fill-color", "value"),
    Input("fill-opacity", "value"),
    Input("line-width", "value"),
    Input("clear-canvas-btn", "n_clicks"),
    State("canvas-graph", "figure"),
)
def update_canvas(tool, line_color, fill_color, opacity, line_width, clear_n, current_fig):
    ctx = dash.callback_context
    triggered = ctx.triggered[0]["prop_id"] if ctx.triggered else ""

    if "clear-canvas-btn" in triggered:
        fig = blank_figure()
    else:
        fig = go.Figure(current_fig)

    fig.update_layout(
        dragmode=tool,
        newshape=dict(
            line=dict(color=line_color, width=line_width),
            fillcolor=fill_color,
            opacity=opacity,
        ),
    )
    return fig


@callback(
    Output("coord-display", "children"),
    Input("canvas-graph", "clickData"),
    prevent_initial_call=True,
)
def show_coords(click_data):
    if not click_data or not click_data.get("points"):
        return "Click on the canvas"
    pt = click_data["points"][0]
    x = pt.get("x", "N/A")
    y = pt.get("y", "N/A")
    return html.Div([
        html.P(f"X: {x:.1f}" if isinstance(x, (int, float)) else f"X: {x}"),
        html.P(f"Y: {y:.1f}" if isinstance(y, (int, float)) else f"Y: {y}"),
    ])
