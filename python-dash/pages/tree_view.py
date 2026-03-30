import dash
from dash import html, dcc, callback, Input, Output, State, ALL
import dash_bootstrap_components as dbc
import json

dash.register_page(__name__, path="/tree-view", name="Tree View")

FILE_SYSTEM = {
    "name": "root",
    "type": "folder",
    "children": [
        {
            "name": "src",
            "type": "folder",
            "children": [
                {
                    "name": "components",
                    "type": "folder",
                    "children": [
                        {"name": "Header.tsx", "type": "file"},
                        {"name": "Footer.tsx", "type": "file"},
                        {"name": "Sidebar.tsx", "type": "file"},
                        {"name": "Button.tsx", "type": "file"},
                    ],
                },
                {
                    "name": "pages",
                    "type": "folder",
                    "children": [
                        {"name": "Home.tsx", "type": "file"},
                        {"name": "About.tsx", "type": "file"},
                        {"name": "Contact.tsx", "type": "file"},
                    ],
                },
                {
                    "name": "utils",
                    "type": "folder",
                    "children": [
                        {"name": "api.ts", "type": "file"},
                        {"name": "helpers.ts", "type": "file"},
                        {"name": "constants.ts", "type": "file"},
                    ],
                },
                {"name": "App.tsx", "type": "file"},
                {"name": "index.tsx", "type": "file"},
                {"name": "styles.css", "type": "file"},
            ],
        },
        {
            "name": "public",
            "type": "folder",
            "children": [
                {"name": "index.html", "type": "file"},
                {"name": "favicon.ico", "type": "file"},
                {
                    "name": "images",
                    "type": "folder",
                    "children": [
                        {"name": "logo.png", "type": "file"},
                        {"name": "banner.jpg", "type": "file"},
                    ],
                },
            ],
        },
        {
            "name": "tests",
            "type": "folder",
            "children": [
                {"name": "App.test.tsx", "type": "file"},
                {"name": "utils.test.ts", "type": "file"},
                {
                    "name": "__snapshots__",
                    "type": "folder",
                    "children": [
                        {"name": "App.test.tsx.snap", "type": "file"},
                    ],
                },
            ],
        },
        {
            "name": "config",
            "type": "folder",
            "children": [
                {"name": "webpack.config.js", "type": "file"},
                {"name": "jest.config.js", "type": "file"},
                {"name": "tsconfig.json", "type": "file"},
            ],
        },
        {"name": "package.json", "type": "file"},
        {"name": "README.md", "type": "file"},
        {"name": ".gitignore", "type": "file"},
        {"name": "Dockerfile", "type": "file"},
    ],
}

FILE_ICONS = {
    ".tsx": "fa-brands fa-react",
    ".ts": "fa-brands fa-js",
    ".js": "fa-brands fa-js",
    ".css": "fa-brands fa-css3-alt",
    ".html": "fa-brands fa-html5",
    ".json": "fa-solid fa-gear",
    ".md": "fa-solid fa-book",
    ".png": "fa-solid fa-image",
    ".jpg": "fa-solid fa-image",
    ".ico": "fa-solid fa-image",
    ".snap": "fa-solid fa-camera",
    "Dockerfile": "fa-brands fa-docker",
    ".gitignore": "fa-brands fa-git-alt",
}


def get_icon(name):
    if name in FILE_ICONS:
        return FILE_ICONS[name]
    for ext, icon in FILE_ICONS.items():
        if name.endswith(ext):
            return icon
    return "fa-solid fa-file"


def build_tree(node, path=""):
    current_path = f"{path}/{node['name']}" if path else node["name"]

    if node["type"] == "folder":
        children_elements = []
        # Sort: folders first, then files
        children = sorted(node.get("children", []), key=lambda x: (0 if x["type"] == "folder" else 1, x["name"]))
        for child in children:
            children_elements.append(build_tree(child, current_path))

        return html.Details([
            html.Summary([
                html.I(className="fa-solid fa-folder me-2", style={"color": "#f6d365"}),
                html.Span(node["name"]),
            ], style={"padding": "6px 8px", "borderRadius": "4px", "cursor": "pointer"}),
            html.Div(children_elements, style={"marginLeft": "16px"}),
        ], open=path == "")  # Root starts open
    else:
        icon = get_icon(node["name"])
        return html.Div([
            html.I(className=f"{icon} me-2", style={"color": "#a0a0b0", "width": "16px", "textAlign": "center"}),
            html.Span(node["name"]),
        ], className="tree-item", id={"type": "tree-file", "path": current_path},
            n_clicks=0, style={"padding": "4px 8px 4px 28px", "cursor": "pointer", "borderRadius": "4px"})


def layout():
    return html.Div([
        html.Div([
            html.H2("Tree View"),
            html.P("Expandable hierarchical file system tree", className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Selected Path", className="mb-2"),
                    html.Div(
                        id="selected-path-display",
                        children="Click a file to see its path",
                        style={
                            "color": "#a0a0b0", "fontSize": "0.9rem",
                            "padding": "8px 12px", "backgroundColor": "#0d1117",
                            "borderRadius": "6px", "fontFamily": "monospace",
                            "wordBreak": "break-all",
                        },
                    ),
                    html.Hr(),
                    html.H6("File Info", className="mb-2"),
                    html.Div(
                        id="file-info-display",
                        children="Select a file for details",
                        style={"color": "#a0a0b0", "fontSize": "0.85rem"},
                    ),
                ]), className="gallery-card"),
            ], md=4),

            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6([html.I(className="fa-solid fa-folder-tree me-2"), "Project Structure"], className="mb-3"),
                    html.Div(build_tree(FILE_SYSTEM), className="tree-view"),
                ]), className="gallery-card"),
            ], md=8),
        ]),
    ])


@callback(
    Output("selected-path-display", "children"),
    Output("file-info-display", "children"),
    Input({"type": "tree-file", "path": ALL}, "n_clicks"),
    prevent_initial_call=True,
)
def select_file(n_clicks):
    ctx = dash.callback_context
    if not ctx.triggered or not any(n for n in n_clicks if n):
        return "Click a file to see its path", "Select a file for details"

    prop_id = json.loads(ctx.triggered[0]["prop_id"].rsplit(".", 1)[0])
    path = prop_id["path"]
    filename = path.split("/")[-1]

    ext = ""
    if "." in filename:
        ext = "." + filename.rsplit(".", 1)[1]

    ext_info = {
        ".tsx": "TypeScript React Component",
        ".ts": "TypeScript Module",
        ".js": "JavaScript File",
        ".css": "Stylesheet",
        ".html": "HTML Document",
        ".json": "JSON Configuration",
        ".md": "Markdown Document",
        ".png": "PNG Image",
        ".jpg": "JPEG Image",
        ".ico": "Icon File",
        ".snap": "Jest Snapshot",
    }

    file_type = ext_info.get(ext, "File")
    if filename == "Dockerfile":
        file_type = "Docker Configuration"
    elif filename == ".gitignore":
        file_type = "Git Ignore Rules"

    info = html.Div([
        html.P([html.Strong("Name: "), filename]),
        html.P([html.Strong("Type: "), file_type]),
        html.P([html.Strong("Extension: "), ext or "None"]),
        html.P([html.Strong("Depth: "), str(path.count("/"))]),
    ])

    return path, info
