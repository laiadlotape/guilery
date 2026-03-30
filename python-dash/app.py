import dash
from dash import html, dcc
import dash_bootstrap_components as dbc

app = dash.Dash(
    __name__,
    use_pages=True,
    external_stylesheets=[dbc.themes.CYBORG, dbc.icons.FONT_AWESOME],
    suppress_callback_exceptions=True,
    meta_tags=[{"name": "viewport", "content": "width=device-width, initial-scale=1"}],
)

server = app.server

nav_items = [
    {"name": "Home", "href": "/", "icon": "fa-solid fa-house"},
    {"name": "Node Editor", "href": "/node-editor", "icon": "fa-solid fa-diagram-project"},
    {"name": "Charts", "href": "/charts", "icon": "fa-solid fa-chart-line"},
    {"name": "Chat", "href": "/chat", "icon": "fa-solid fa-comments"},
    {"name": "Animations", "href": "/animations", "icon": "fa-solid fa-wand-magic-sparkles"},
    {"name": "Canvas", "href": "/canvas", "icon": "fa-solid fa-paintbrush"},
    {"name": "Kanban", "href": "/kanban", "icon": "fa-solid fa-columns"},
    {"name": "Timeline", "href": "/timeline", "icon": "fa-solid fa-timeline"},
    {"name": "Tree View", "href": "/tree-view", "icon": "fa-solid fa-folder-tree"},
    {"name": "Data Table", "href": "/data-table", "icon": "fa-solid fa-table"},
    {"name": "Dashboard", "href": "/dashboard", "icon": "fa-solid fa-gauge-high"},
    {"name": "Theme", "href": "/theme-customizer", "icon": "fa-solid fa-palette"},
]

navbar = dbc.Navbar(
    dbc.Container(
        [
            dbc.NavbarBrand(
                [html.I(className="fa-solid fa-cube me-2"), "Dash Gallery"],
                href="/",
                className="fw-bold",
            ),
            dbc.NavbarToggler(id="navbar-toggler"),
            dbc.Collapse(
                dbc.Nav(
                    [
                        dbc.NavItem(
                            dbc.NavLink(
                                [html.I(className=f"{item['icon']} me-1"), item["name"]],
                                href=item["href"],
                                className="nav-link-custom",
                            )
                        )
                        for item in nav_items
                    ],
                    navbar=True,
                    className="ms-auto",
                ),
                id="navbar-collapse",
                navbar=True,
            ),
        ],
        fluid=True,
    ),
    color="dark",
    dark=True,
    sticky="top",
    className="mb-4 navbar-custom",
)

app.layout = html.Div(
    [
        dcc.Location(id="url", refresh=False),
        navbar,
        dbc.Container(dash.page_container, fluid=True, className="pb-4"),
    ]
)


@app.callback(
    dash.Output("navbar-collapse", "is_open"),
    [dash.Input("navbar-toggler", "n_clicks")],
    [dash.State("navbar-collapse", "is_open")],
)
def toggle_navbar(n, is_open):
    if n:
        return not is_open
    return is_open


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=8050)
