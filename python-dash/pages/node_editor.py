import dash
from dash import html, dcc, callback, Input, Output, State
import dash_bootstrap_components as dbc
import dash_cytoscape as cyto

dash.register_page(__name__, path="/node-editor", name="Node Editor")

cyto.load_extra_layouts()

initial_elements = [
    # Input nodes (green)
    {"data": {"id": "input1", "label": "Data Source", "type": "input"}, "position": {"x": 100, "y": 100}},
    {"data": {"id": "input2", "label": "API Input", "type": "input"}, "position": {"x": 100, "y": 250}},
    # Process nodes (blue)
    {"data": {"id": "proc1", "label": "Transform", "type": "process"}, "position": {"x": 300, "y": 100}},
    {"data": {"id": "proc2", "label": "Filter", "type": "process"}, "position": {"x": 300, "y": 250}},
    {"data": {"id": "proc3", "label": "Aggregate", "type": "process"}, "position": {"x": 500, "y": 175}},
    # Bidirectional nodes (purple)
    {"data": {"id": "bi1", "label": "Cache", "type": "bidirectional"}, "position": {"x": 300, "y": 400}},
    # Output nodes (red)
    {"data": {"id": "out1", "label": "Dashboard", "type": "output"}, "position": {"x": 700, "y": 100}},
    {"data": {"id": "out2", "label": "Export", "type": "output"}, "position": {"x": 700, "y": 250}},
    # Edges
    {"data": {"source": "input1", "target": "proc1", "etype": "solid"}},
    {"data": {"source": "input2", "target": "proc2", "etype": "solid"}},
    {"data": {"source": "proc1", "target": "proc3", "etype": "dashed"}},
    {"data": {"source": "proc2", "target": "proc3", "etype": "dashed"}},
    {"data": {"source": "proc3", "target": "out1", "etype": "solid"}},
    {"data": {"source": "proc3", "target": "out2", "etype": "dotted"}},
    {"data": {"source": "bi1", "target": "proc2", "etype": "dashed"}},
    {"data": {"source": "proc2", "target": "bi1", "etype": "dashed"}},
]

stylesheet = [
    {"selector": "node", "style": {
        "label": "data(label)", "text-valign": "center", "text-halign": "center",
        "font-size": "12px", "color": "#fff", "width": 60, "height": 60,
        "border-width": 2, "border-color": "#444",
    }},
    {"selector": "[type='input']", "style": {
        "background-color": "#2ecc71", "shape": "round-rectangle",
    }},
    {"selector": "[type='output']", "style": {
        "background-color": "#e74c3c", "shape": "round-rectangle",
    }},
    {"selector": "[type='process']", "style": {
        "background-color": "#3498db", "shape": "ellipse",
    }},
    {"selector": "[type='bidirectional']", "style": {
        "background-color": "#9b59b6", "shape": "diamond", "width": 70, "height": 70,
    }},
    {"selector": "edge", "style": {
        "curve-style": "bezier", "target-arrow-shape": "triangle",
        "target-arrow-color": "#888", "line-color": "#888", "width": 2,
    }},
    {"selector": "[etype='dashed']", "style": {"line-style": "dashed"}},
    {"selector": "[etype='dotted']", "style": {"line-style": "dotted"}},
    {"selector": ":selected", "style": {
        "border-width": 3, "border-color": "#f1c40f",
    }},
]

node_counter = {"value": 9}


def layout():
    return html.Div([
        html.Div([
            html.H2("Node Editor"),
            html.P("Interactive graph editor with Cytoscape", className="text-muted"),
        ], className="page-header"),

        dbc.Row([
            dbc.Col([
                dbc.Card(dbc.CardBody([
                    html.H6("Add Nodes", className="mb-3"),
                    dbc.Button([html.I(className="fa-solid fa-right-to-bracket me-2"), "Input Node"],
                              id="add-input-node", color="success", size="sm", className="mb-2 w-100"),
                    dbc.Button([html.I(className="fa-solid fa-cog me-2"), "Process Node"],
                              id="add-process-node", color="primary", size="sm", className="mb-2 w-100"),
                    dbc.Button([html.I(className="fa-solid fa-right-from-bracket me-2"), "Output Node"],
                              id="add-output-node", color="danger", size="sm", className="mb-2 w-100"),
                    dbc.Button([html.I(className="fa-solid fa-arrows-left-right me-2"), "Bidirectional"],
                              id="add-bi-node", color="info", size="sm", className="mb-2 w-100"),
                    html.Hr(),
                    html.H6("Layout", className="mb-2"),
                    dcc.Dropdown(
                        id="layout-selector",
                        options=[
                            {"label": "Breadthfirst", "value": "breadthfirst"},
                            {"label": "Circle", "value": "circle"},
                            {"label": "Grid", "value": "grid"},
                            {"label": "Cose", "value": "cose"},
                            {"label": "Random", "value": "random"},
                            {"label": "Concentric", "value": "concentric"},
                        ],
                        value="cose",
                        clearable=False,
                        style={"color": "#000"},
                    ),
                    html.Hr(),
                    html.H6("Node Info", className="mb-2"),
                    html.Div(id="node-info", children="Click a node to see info",
                             style={"color": "#a0a0b0", "fontSize": "0.9rem"}),
                ]), className="gallery-card"),
            ], md=3),

            dbc.Col([
                cyto.Cytoscape(
                    id="cytoscape-graph",
                    elements=initial_elements,
                    stylesheet=stylesheet,
                    layout={"name": "cose"},
                    style={"width": "100%", "height": "600px", "backgroundColor": "#0d1117",
                           "borderRadius": "12px", "border": "1px solid rgba(255,255,255,0.08)"},
                    boxSelectionEnabled=True,
                ),
            ], md=9),
        ]),
    ])


@callback(
    Output("node-info", "children"),
    Input("cytoscape-graph", "tapNodeData"),
    prevent_initial_call=True,
)
def show_node_info(data):
    if not data:
        return "Click a node to see info"
    return html.Div([
        html.P([html.Strong("ID: "), data.get("id", "")]),
        html.P([html.Strong("Label: "), data.get("label", "")]),
        html.P([html.Strong("Type: "), data.get("type", "")]),
    ])


@callback(
    Output("cytoscape-graph", "elements"),
    Input("add-input-node", "n_clicks"),
    Input("add-process-node", "n_clicks"),
    Input("add-output-node", "n_clicks"),
    Input("add-bi-node", "n_clicks"),
    State("cytoscape-graph", "elements"),
    prevent_initial_call=True,
)
def add_node(n_input, n_proc, n_out, n_bi, elements):
    ctx = dash.callback_context
    if not ctx.triggered:
        return elements

    btn_id = ctx.triggered[0]["prop_id"].split(".")[0]
    node_counter["value"] += 1
    nid = f"node_{node_counter['value']}"

    import random
    x = random.randint(100, 700)
    y = random.randint(100, 500)

    type_map = {
        "add-input-node": ("input", "Input"),
        "add-process-node": ("process", "Process"),
        "add-output-node": ("output", "Output"),
        "add-bi-node": ("bidirectional", "BiDir"),
    }

    ntype, prefix = type_map.get(btn_id, ("process", "Node"))
    new_node = {
        "data": {"id": nid, "label": f"{prefix} {node_counter['value']}", "type": ntype},
        "position": {"x": x, "y": y},
    }
    return elements + [new_node]


@callback(
    Output("cytoscape-graph", "layout"),
    Input("layout-selector", "value"),
)
def update_layout(layout_name):
    return {"name": layout_name, "animate": True}
