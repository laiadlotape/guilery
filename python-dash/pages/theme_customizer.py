import dash
from dash import html, dcc, callback, Input, Output, State
import dash_bootstrap_components as dbc
import dash_daq as daq

dash.register_page(__name__, path="/theme-customizer", name="Theme Customizer")

PRESETS = {
    "Ocean": {"primary": "#667eea", "secondary": "#764ba2", "bg": "#1a1a2e", "text": "#e0e0e0",
              "radius": 12, "font": "Segoe UI"},
    "Sunset": {"primary": "#fa709a", "secondary": "#fee140", "bg": "#2d1b2e", "text": "#f0e0e0",
               "radius": 8, "font": "Georgia"},
    "Forest": {"primary": "#43e97b", "secondary": "#38f9d7", "bg": "#1a2e1a", "text": "#d0e0d0",
               "radius": 16, "font": "Verdana"},
    "Midnight": {"primary": "#4facfe", "secondary": "#00f2fe", "bg": "#0a0a1a", "text": "#c0c0e0",
                 "radius": 4, "font": "Courier New"},
    "Warm": {"primary": "#f6d365", "secondary": "#fda085", "bg": "#2e2418", "text": "#e8dcc8",
             "radius": 20, "font": "Palatino"},
}

FONT_OPTIONS = [
    {"label": "Segoe UI", "value": "Segoe UI"},
    {"label": "Georgia", "value": "Georgia"},
    {"label": "Verdana", "value": "Verdana"},
    {"label": "Courier New", "value": "Courier New"},
    {"label": "Palatino", "value": "Palatino"},
    {"label": "Arial", "value": "Arial"},
    {"label": "Trebuchet MS", "value": "Trebuchet MS"},
    {"label": "Tahoma", "value": "Tahoma"},
]


def layout():
    return html.Div([
        html.Div([
            html.H2("Theme Customizer"),
            html.P("Customize theme colors, fonts, and see generated CSS", className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            # Controls
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Preset Themes", className="mb-3"),
                    html.Div([
                        dbc.Button(
                            name,
                            id={"type": "preset-btn", "name": name},
                            color="outline-light",
                            size="sm",
                            className="me-2 mb-2",
                        )
                        for name in PRESETS
                    ], className="mb-3"),

                    html.Hr(),

                    html.H6("Primary Color", className="mb-2"),
                    daq.ColorPicker(
                        id="primary-color",
                        value=dict(hex="#667eea"),
                        size=200,
                    ),

                    html.H6("Secondary Color", className="mt-3 mb-2"),
                    daq.ColorPicker(
                        id="secondary-color",
                        value=dict(hex="#764ba2"),
                        size=200,
                    ),

                    html.H6("Background Color", className="mt-3 mb-2"),
                    dbc.Input(id="bg-color", type="color", value="#1a1a2e",
                              style={"width": "100%", "height": "40px"}),

                    html.H6("Text Color", className="mt-3 mb-2"),
                    dbc.Input(id="text-color", type="color", value="#e0e0e0",
                              style={"width": "100%", "height": "40px"}),

                    html.H6("Border Radius", className="mt-3 mb-2"),
                    dcc.Slider(id="border-radius", min=0, max=30, step=2, value=12,
                               marks={0: "0", 10: "10", 20: "20", 30: "30"}),

                    html.H6("Font Family", className="mt-3 mb-2"),
                    dcc.Dropdown(
                        id="font-family",
                        options=FONT_OPTIONS,
                        value="Segoe UI",
                        clearable=False,
                        style={"color": "#000"},
                    ),
                ]), className="gallery-card"),
            ], md=4),

            # Preview
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Preview", className="mb-3"),
                    html.Div(id="theme-preview"),
                ]), className="gallery-card mb-4"),

                dbc.Card(dbc.CardBody([
                    html.H6("Generated CSS", className="mb-3"),
                    html.Pre(id="generated-css", style={
                        "backgroundColor": "#0d1117",
                        "padding": "16px",
                        "borderRadius": "8px",
                        "fontSize": "0.85rem",
                        "color": "#a0a0b0",
                        "maxHeight": "300px",
                        "overflow": "auto",
                        "whiteSpace": "pre-wrap",
                    }),
                ]), className="gallery-card"),
            ], md=8),
        ]),

        # Hidden stores for preset values
        dcc.Store(id="preset-store", data=None),
    ])


@callback(
    Output("preset-store", "data"),
    [Input({"type": "preset-btn", "name": name}, "n_clicks") for name in PRESETS],
    prevent_initial_call=True,
)
def apply_preset(*clicks):
    ctx = dash.callback_context
    if not ctx.triggered or not any(c for c in clicks if c):
        return dash.no_update
    import json
    prop_id = json.loads(ctx.triggered[0]["prop_id"].rsplit(".", 1)[0])
    preset_name = prop_id["name"]
    return PRESETS[preset_name]


@callback(
    Output("primary-color", "value"),
    Output("secondary-color", "value"),
    Output("bg-color", "value"),
    Output("text-color", "value"),
    Output("border-radius", "value"),
    Output("font-family", "value"),
    Input("preset-store", "data"),
    prevent_initial_call=True,
)
def update_controls_from_preset(preset):
    if not preset:
        return dash.no_update, dash.no_update, dash.no_update, dash.no_update, dash.no_update, dash.no_update
    return (
        dict(hex=preset["primary"]),
        dict(hex=preset["secondary"]),
        preset["bg"],
        preset["text"],
        preset["radius"],
        preset["font"],
    )


@callback(
    Output("theme-preview", "children"),
    Output("generated-css", "children"),
    Input("primary-color", "value"),
    Input("secondary-color", "value"),
    Input("bg-color", "value"),
    Input("text-color", "value"),
    Input("border-radius", "value"),
    Input("font-family", "value"),
)
def update_preview(primary, secondary, bg, text, radius, font):
    primary_hex = primary.get("hex", "#667eea") if isinstance(primary, dict) else "#667eea"
    secondary_hex = secondary.get("hex", "#764ba2") if isinstance(secondary, dict) else "#764ba2"

    preview_style = {
        "backgroundColor": bg,
        "color": text,
        "fontFamily": font,
        "padding": "24px",
        "borderRadius": f"{radius}px",
        "border": "1px solid rgba(255,255,255,0.1)",
    }

    preview = html.Div([
        html.H4("Sample Heading", style={"color": text, "fontFamily": font}),
        html.P("This is a preview paragraph showing how the theme looks with your selected colors and font.",
               style={"color": text, "opacity": 0.8, "fontFamily": font}),

        html.Div([
            html.Button("Primary Button", style={
                "backgroundColor": primary_hex, "color": "#fff", "border": "none",
                "padding": "8px 20px", "borderRadius": f"{radius}px", "marginRight": "10px",
                "fontFamily": font, "cursor": "pointer",
            }),
            html.Button("Secondary Button", style={
                "backgroundColor": secondary_hex, "color": "#fff", "border": "none",
                "padding": "8px 20px", "borderRadius": f"{radius}px", "marginRight": "10px",
                "fontFamily": font, "cursor": "pointer",
            }),
            html.Button("Outline Button", style={
                "backgroundColor": "transparent", "color": primary_hex,
                "border": f"2px solid {primary_hex}",
                "padding": "8px 20px", "borderRadius": f"{radius}px",
                "fontFamily": font, "cursor": "pointer",
            }),
        ], className="mb-3"),

        html.Div([
            html.Div(style={
                "width": "100%", "height": "8px", "borderRadius": f"{radius}px",
                "background": f"linear-gradient(90deg, {primary_hex}, {secondary_hex})",
            }),
        ], className="mb-3"),

        html.Div([
            html.Div([
                html.Strong("Card Title", style={"color": text}),
                html.P("Card content with the selected theme.", style={"color": text, "opacity": 0.7, "fontSize": "0.9rem"}),
            ], style={
                "backgroundColor": f"{primary_hex}20",
                "padding": "16px", "borderRadius": f"{radius}px",
                "border": f"1px solid {primary_hex}40",
                "flex": "1", "marginRight": "10px",
            }),
            html.Div([
                html.Strong("Another Card", style={"color": text}),
                html.P("More themed content here.", style={"color": text, "opacity": 0.7, "fontSize": "0.9rem"}),
            ], style={
                "backgroundColor": f"{secondary_hex}20",
                "padding": "16px", "borderRadius": f"{radius}px",
                "border": f"1px solid {secondary_hex}40",
                "flex": "1",
            }),
        ], style={"display": "flex"}),

        html.Div([
            html.Span("Tag 1", style={
                "backgroundColor": primary_hex, "color": "#fff", "padding": "4px 12px",
                "borderRadius": f"{radius}px", "fontSize": "0.8rem", "marginRight": "6px",
            }),
            html.Span("Tag 2", style={
                "backgroundColor": secondary_hex, "color": "#fff", "padding": "4px 12px",
                "borderRadius": f"{radius}px", "fontSize": "0.8rem", "marginRight": "6px",
            }),
            html.Span("Tag 3", style={
                "backgroundColor": "transparent", "color": primary_hex,
                "padding": "4px 12px", "borderRadius": f"{radius}px",
                "fontSize": "0.8rem", "border": f"1px solid {primary_hex}",
            }),
        ], className="mt-3"),
    ], style=preview_style)

    css = f""":root {{
    --primary: {primary_hex};
    --secondary: {secondary_hex};
    --bg-color: {bg};
    --text-color: {text};
    --border-radius: {radius}px;
    --font-family: '{font}', sans-serif;
}}

body {{
    background-color: var(--bg-color);
    color: var(--text-color);
    font-family: var(--font-family);
}}

.btn-primary {{
    background-color: var(--primary);
    border-color: var(--primary);
    border-radius: var(--border-radius);
}}

.btn-secondary {{
    background-color: var(--secondary);
    border-color: var(--secondary);
    border-radius: var(--border-radius);
}}

.card {{
    background: linear-gradient(145deg,
        color-mix(in srgb, var(--bg-color) 80%, var(--primary)),
        var(--bg-color));
    border: 1px solid color-mix(in srgb, var(--primary) 20%, transparent);
    border-radius: var(--border-radius);
}}

a {{
    color: var(--primary);
}}

a:hover {{
    color: var(--secondary);
}}"""

    return preview, css
